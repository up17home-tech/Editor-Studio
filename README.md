# Video studio farm

Free, fast video rendering on GitHub Actions.

- **render**: push a branch `job/<id>` with `job.json` (`{"id","comp","props","parallel"}`), a Remotion `src/` and `public/`. Frames are split across up to 20 parallel runners, merged with audio, and pushed to `r/<id>`.
- **avatar** (optional): talking-head lip-sync on CPU (SadTalker, Apache-2.0) and portrait generation (SDXL-Turbo).

This repo holds only the engine. No keys or secrets live here. Job branches are deleted after each render.
