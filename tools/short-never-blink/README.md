Deep Dive 3D Short "never blink" (2026-12-11). Copy shots.js to src/ and eye.js to src/core/ of a fresh new_video.sh deep-dive project.
Reusable: makeEyeSet() macro eye kit: skin socket + brow, sclera with veins (red 0..1), iris/pupil, cornea dome with cyan glow,
shimmering tear film shader (wet, fresh band after a blink, dry spots 0..1), upper/lower lid shells with lashes (lid -0.3 wide .. 1 shut),
tear pool + rolling tear drops, oxygen particles, germs, cloudy cornea. Eye radius 1 at origin; macro cam at z 4-7.5, fov 30.
Cloud render: 4 parallel segments ~ a few minutes, concat + keep each segment's mix audio.
