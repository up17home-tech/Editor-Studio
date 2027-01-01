import json, re, time, difflib, numpy as np, soundfile as sf, librosa, torch
torch.set_num_threads(4)
T0 = time.time(); d = json.load(open("in/lines.json")); lang = d.get("lang", "hi"); lines = d["lines"]
STYLE = "(confident, deep punchy voice, high energy advertisement style, fast pace)"
from voxcpm import VoxCPM
import stable_whisper
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cpu"); SR = m.tts_model.sample_rate
w = stable_whisper.load_model("small", device="cpu"); print("loaded", round(time.time() - T0), flush=True)
norm = lambda s: re.sub(r"[^\w\u0900-\u097f]", "", s.lower())
def one(i, text):
    best = None
    for a in range(3):
        torch.manual_seed(21 + 100 * a + i)
        y = m.generate(text=STYLE + text, reference_wav_path="in/ref.wav", cfg_value=2.0, inference_timesteps=10)
        y = np.asarray(y, dtype="float32"); y, _ = librosa.effects.trim(y, top_db=38, frame_length=1024, hop_length=256)
        dur = len(y) / SR; cps = len(norm(text)) / max(dur, .1)
        y16 = librosa.resample(np.pad(y, SR // 10), orig_sr=SR, target_sr=16000)
        heard = w.transcribe(y16, language=lang, fp16=False, verbose=None).text
        s = difflib.SequenceMatcher(None, norm(text), norm(heard)).ratio(); ok = s >= .6 and 6 < cps < 24
        print(f"line {i} try {a} {dur:.2f}s {cps:.1f}cps match {s:.2f} t={time.time()-T0:.0f} HEARD {heard}", flush=True)
        if best is None or s + (6 < cps < 24) > best[0]: best = (s + (6 < cps < 24), y, y16)
        if ok or time.time() - T0 > 900: break
    _, y, y16 = best; dur = len(y) / SR; toks = text.split()
    try:
        ws = [x for x in w.align(y16, text, language=lang, verbose=None).all_words() if x.word.strip()]
        assert len(ws) == len(toks), (len(ws), len(toks))
        t = [[max(0, x.start - .1), min(dur, x.end - .1)] for x in ws]
        assert all(t[k][0] <= t[k + 1][0] for k in range(len(t) - 1)) and t[-1][1] > dur * .6
    except Exception as e:  # even spread by word length
        print("align fallback", i, repr(e)[:150]); tot = sum(len(x) + 1 for x in toks); c = 0; t = []
        for x in toks: t.append([c / tot * dur, (c + len(x)) / tot * dur]); c += len(x) + 1
    t[0][0] = 0.0; t[-1][1] = dur
    y = y * (10 ** (-19 / 20) / max(1e-4, float(np.sqrt(np.mean(y ** 2))))); y = np.tanh(y / .9) * .9 if np.abs(y).max() > .9 else y
    sf.write(f"out/l{i}.wav", np.pad(y, (SR // 20, SR // 5)), SR)  # 0.05 s before, 0.2 s after
    return [{"t": x, "s": round(a + .05, 3), "e": round(max(a + .03, b) + .05, 3)} for x, (a, b) in zip(toks, t)]
out = [one(i, l) for i, l in enumerate(lines)]
json.dump(out, open("out/words.json", "w"), ensure_ascii=False); print("ALLDONE", round(time.time() - T0))
