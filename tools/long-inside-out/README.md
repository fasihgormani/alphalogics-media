# Long-form 16:9 Inside Out build (coffee video, Dec 4 2026)
Copy over a fresh `new_video.sh inside-out <name>` project (keep its fonts/): src/, tools/, index.html are already landscape (1920x1080).
script.json lines carry `"shot": [template, args...]`; src/shots.js turns each line into a shot (long lines split in two).
Templates: man, xr, stat, clock, warn, myth, truth, chap, cups, heart, stom, blood, gut, lock, curve, bars, liver, bed, plant, run, cal, sub.
Coffee-specific bits to swap: kit2.js chart() caffeine curve, cup prop, mol() molecules. Thumbnail: mk.py (Pillow).
Speed 0.95 with am_michael ≈ 2.7 words/s (1,660 words → 10:21). Render ≈ 10 min in cloud.
