# SDXL-Turbo portrait candidates on CPU (bf16). Job: {"prompt": str, "seeds": [int], "w": 512, "h": 640}
import json, sys, time, torch
from diffusers import AutoPipelineForText2Image
job = json.load(open(sys.argv[1])); out = sys.argv[2]
torch.set_num_threads(4)
pipe = AutoPipelineForText2Image.from_pretrained("stabilityai/sdxl-turbo", torch_dtype=torch.bfloat16, variant="fp16")
for s in job["seeds"]:
    t = time.time()
    img = pipe(prompt=job["prompt"], num_inference_steps=job.get("steps", 4), guidance_scale=0.0,
               width=job.get("w", 512), height=job.get("h", 640), generator=torch.Generator().manual_seed(s)).images[0]
    img.save(f"{out}/face_{s}.png"); print("seed", s, round(time.time() - t, 1), "s", flush=True)
