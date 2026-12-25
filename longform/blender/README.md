# Blender kit for long films (3D storybook garden)

Films made of 3D pictures rendered with Blender as a Python package (`bpy`, CPU). First used by
`episodes/2026-12-25-dividend-garden` (the whole film, not only the chapters: script.json `"full_film": true`).

- `kit.py`: materials, meshes, Thai 3D lettering (`text`, shaped with HarfBuzz).
- `garden.py`: trees, coins, ground, skies, the gardener, signs, fences, camera, render settings.
- `film.py`: the shot engine. An episode's `film/shots.py` registers shots with
  `@shot("<segment>", "<spoken phrase>", fps=12, push=(1, 1.05), src="ที่มา: …")`; each shot builds its scene and returns
  `anim(t)` (t = seconds in the segment, the voice clock; `c.at("phrase")` = when a phrase is spoken). A phrase that is
  not in the voice stops the command.
- An episode's `film/stagekit.py` holds its props and lettering styles, `film/thumb.py` its thumbnail scene.

Setup: Python 3.13, `pip install -r longform/blender/requirements.txt` (bpy is ~430 MB).

```
python longform/blender/film.py <ep> manifest                                  # film/plates.json (commit it; run again after any timing change)
python longform/blender/film.py <ep> check [--part 0/3] [--only id,id]         # is all 3D type inside the frame, not overlapping, not hidden?
python longform/blender/film.py <ep> stills op_giant:0.5,ch1:12.3 --out DIR    # quick pictures: shot:fraction or segment:seconds
python longform/blender/film.py <ep> render --part 0/6 --w 480 --spp 4 --out DIR   # every 6th picture, small: a motion draft
python longform/blender/film.py <ep> thumb                                     # film/thumb_bg.jpg
```

Full quality is 1600×900, 8 samples + denoiser: ~20 s a picture on 4 cores, so ~7,500 pictures only on GitHub: L2 sees
`film/plates.json`, renders the pictures on 16 machines (`render --part k/16`, ~3-4 h), then `film/index.html` plays them
(slow push-in, glow, captions, source line). `film/plates/` is never committed. `render_long.py` stops when the shot list
does not match the voice or a picture is missing.
Pictures are 12 a second ("on twos"); use fps=24 only for shots with a real camera move.
