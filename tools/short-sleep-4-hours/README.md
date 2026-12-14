Deep Dive 3D Short "Only sleep 4 hours a night for a week" (2026-12-14). Copy shots.js + script.json into a fresh new_video.sh deep-dive project.
Reusable: bedroom() night set (moon window, bed, pillow, blanket, nightstand lamp that switches off) with a Human lying in bed (group.rotation.x = -90°, position (0, 0.6, 1.02); scale eyes 0.8 when lid = 1 so irises don't poke through), sleepChart() 2D 8-hour night with REM blocks + cut at 4 h, hormoneBars() 2D, donut() and chips() props, gold sugar dots in the x-ray body.
Gotcha: an InstancedMesh first rendered with count 0 caches a tiny bounding sphere and gets frustum-culled later; set frustumCulled = false.
Cloud render: 4 parallel 12 s segments ~3 min, concat + mux data/mix.wav.
