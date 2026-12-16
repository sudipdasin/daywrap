# DayWrap Monk — 3D Character Build Specification

Status: active implementation track for PR #41. The current scene is a first procedural 3D blocking model, not the finished character.

## Source references inspected

The Box reference folder contains four 1280x720, 24 fps, 4-second MP4s and one 1024x1024 character image:
- `3D_monk_animation_requirements_0dd55db5.mp4`: seated monk, gentle breathing/meditation, calm closed-eye pose, subtle hand gesture and ambient leaves.
- `Animated_monk_expressing_various…_60c58007.mp4`: facial expression changes, eye opening/looking, smile and raised-hand gesture.
- `Animated_monk_performing_gentle_…_4f54248f.mp4`: seated meditation, breathing and restrained body/hand movement.
- `Animated_monk_speaking_welcoming…_37a25357.mp4`: welcoming open-palm gesture, speaking mouth shapes and friendly expression.
- `MONK.png_4684f8c8.jpg`: identity reference: shaved round head, round dark-rimmed glasses, large ears, gentle face, saffron cross-wrap robe, crossed-leg seated pose, hands resting in lap, woven meditation mat and warm watercolor palette.

## Identity lock

Preserve the reference character's recognizable silhouette and design: round childlike head, glasses, large ears, small nose and mouth, saffron robe with overlapping front panels, crossed legs and seated meditation posture. Do not replace it with a generic monk, realistic adult anatomy, a different costume, or a redesigned face. Amber Cream is the default presentation.

## Required model

A real 3D asset is required; a single textured plane, depth map, billboard, sprite sheet or video loop does not satisfy this requirement.

- Export format: GLB/glTF, with embedded textures and animation clips.
- Full seated body mesh with head, ears, nose, eyes, eyelids, mouth interior, lips, jaw, neck, torso, arms, hands/fingers, legs, robe and cushion/mat.
- Deformation-ready topology and a humanoid armature with spine, neck/head, shoulders, arms, elbows, wrists, fingers, hips, knees and ankles.
- Facial morph targets for blink, eye openness/gaze, brow movement, smile/frown, jaw open, lip pucker/stretch and phoneme/viseme shapes.
- Cloth secondary motion should be restrained and stable; preserve robe silhouette and avoid rubbery deformation.

## Animation clips and procedural layers

1. Idle breathing: slow chest/shoulder rise and fall, subtle body settle.
2. Meditation: relaxed closed eyes, calm posture, soft breathing.
3. Blink: natural irregular blinks and occasional longer relaxed blink.
4. Look and acknowledge: eye gaze first, then small head turn/nod.
5. Curious/thoughtful: subtle brow and head tilt.
6. Welcome: warm smile, eye contact, small open-palm hand gesture.
7. Encouragement/celebration: modest smile and a restrained positive gesture.
8. Speaking: jaw/lip/viseme animation synchronised to audio, with expression and small head/hand movement.
9. Rest/farewell: gentle return to neutral meditation.
10. Robe/finger secondary motion and ambient leaf motion.

Blend clips and procedural layers smoothly; no abrupt state cuts or random exaggerated movement.

## Lip-sync

Use audio-timed visemes (AA, EE, IH, OH, OU, MBP, FV, L, TD, SZ, WQ) plus jaw and cheek controls. The animation clock must be driven by the actual audio playback clock. Support pre-authored voice clips first; do not imply real-time phoneme recognition until implemented and tested.

## Halo and environment

The halo must be a continuous circular ring anchored to a head/skull attachment point and follow head movement without crossing the face. Match the website's neutral bright inner rim, stronger outer edge, warm soft aura, restrained shimmer and fine sparkles. Keep theme colour mapping consistent: Amber Cream default, Terracotta, Cobalt Glass and Sage Sanctuary. Animate leaves independently and keep effects subtle.

## Extension integration and performance

- Bundle GLB, textures, audio and animation assets locally; no remote runtime dependency or telemetry.
- Pause rendering when popup is hidden; cap device pixel ratio and frame rate; reduce particles/shadows on low-power devices.
- Respect prefers-reduced-motion and provide a stable static fallback.
- Keep browsing data capture independent from the renderer.
- Do not include any browsing history, site names, user data or personal information in character assets or public demos.

## Acceptance gates

- Inspect actual rendered preview video before calling visual QA complete.
- Confirm the character is recognisably the same as MONK reference at front and three-quarter angles.
- Verify visible body articulation (not image warping), facial expressions, blink, hand gesture, robe response and speech lip-sync.
- Verify halo remains attached to the head through movement and does not overlap the face.
- Test all four themes, reduced motion, renderer failure fallback and popup close/reopen performance.
- Keep PR #41 unmerged until the user reviews and approves the rendered preview.

## Current limitation

The first 2.5D depth-mapped prototype has been replaced as the primary WebGL scene by a Three.js procedural volumetric model. This is genuine 3D geometry, but it is still a blocking model rather than a production sculpt or weighted skeletal character. It must not be described as satisfying the complete rig, facial blendshape, viseme, or cloth requirements.

## Implementation checkpoint — first true 3D scene

A first Three.js-based 3D blocking model has now been added:
- `extension/vendor/three.module.js`: locally bundled Three.js r170 (MIT licensed), with license at `extension/vendor/THREE-LICENSE.txt`.
- `extension/monk-model.js`: procedural volumetric scene with head, ears, nose, glasses, face/eye components, torso, robe panels, crossed seated legs, feet, arms/hands, head-attached halo and animated leaves; layered light and theme palette.
- `extension/monk-scene.js`: module bootstrap and theme integration.
- `extension/popup.html`: loads the scene as a local ES module.

This replaces the depth-deformed PNG as the active WebGL scene when WebGL is available. The original image remains a fallback.

### Honest current limits

This is a first procedural 3D blocking model, not yet the final production character. It uses grouped meshes and procedural transforms, not a weighted humanoid skin/skeletal rig or a sculpted GLB. Face controls are preliminary; full blendshape facial acting, phoneme-timed lip-sync, detailed hands/fingers, cloth simulation and faithful high-detail sculpting remain outstanding. No browser screenshot/video visual QA has yet been completed. Keep the PR draft and do not merge/deploy until rendered inspection and acceptance testing are complete.


## Implementation checkpoint — controls and local preview

- `extension/monk-model.js` now exposes emotion states (`calm`, `meditating`, `sleepy`, `happy`, `welcome`, `thoughtful`, `curious`), gesture triggering, direct mouth-level control, and `bindSpeech(audioElement, track)`.
- `bindSpeech` consumes an audio-clock-timed array of `{ time, open }` mouth-open samples. This is a reusable timed mouth-control hook, not automatic speech recognition or a complete phoneme/viseme solver.
- Eye blink scaling now uses the intended open-eye dimensions; emotion states can restore/open the eyes and meditation/sleepy states close them.
- Renderer teardown now disconnects its resize observer, removes the visibility listener and releases any bound speech listeners.
- `extension/monk-preview.html` is a standalone local preview harness with theme, expression, gesture and mouth controls. Serve the `extension` directory over localhost (ES modules do not load reliably from `file://`) and open this page to inspect the scene.
- Browser-rendered visual inspection is still pending. Do not mark the character approved until a real browser preview has been captured and checked at multiple themes and angles.


## Implementation checkpoint — articulation and inspection controls

- Replaced the single rigid arm group with separate left/right shoulder pivots, independently transformed upper/lower arm geometry and palm/finger groups. The welcome gesture now raises the right arm from its shoulder pivot and eases it back to rest; this is procedural articulation, not yet a weighted skeleton.
- Added `setGaze(x, y)` for pupil targeting and `setView(angle)` for controlled three-quarter inspection.
- Expanded the preview harness with view-angle and gaze sliders so front and three-quarter silhouettes can be compared without changing source code.
- Fixed the idle blink loop so meditation/sleepy expressions remain closed rather than being unintentionally opened by a random blink.
- A push-triggered workflow run was not present for the latest preview commit. Browser-rendered QA remains unverified; the preview still needs to be run locally in a browser.


## Implementation checkpoint — continuous mouth-shape interpolation

- Expanded the mouth API to `setMouthShape(open, wide, round)` so the mouth can vary in aperture, horizontal spread and rounded-vowel shape rather than only scaling vertically.
- `bindSpeech(audioElement, track)` now interpolates between adjacent audio-time samples instead of holding the previous mouth-open value. Each sample may provide `{ time, open, wide, round }`; missing width/round values default to neutral.
- The preview harness exposes independent Open, Wide and Round controls for direct inspection of these mouth shapes.
- This is a timed viseme-control foundation. It still requires a real phoneme/viseme track from a speech pipeline and facial geometry/morph targets for production-quality lip-sync; it does not infer phonemes from audio by itself.


## Implementation checkpoint — preview repair and frame-driven mouth interpolation

- Fixed a literal escaped newline in the standalone preview script that prevented the View and Gaze control handlers from parsing as JavaScript.
- Changed the timed mouth-shape track to be sampled from the audio playback clock on render frames, while retaining timeupdate/seek/play/pause/ended listeners for synchronization and cleanup. This avoids the coarse cadence of timeupdate events being the only source of mouth updates.
- Re-fetched the preview and model files from the branch to confirm the escaped newline is gone and the frame updater and cleanup hook are present.
- No GitHub Actions push workflow run was returned for the latest commit. A real browser render and visual inspection are still outstanding; no visual QA pass is claimed.


## Halo refinement checkpoint

- Replaced the separated low-opacity halo rings with one continuous broad additive bloom, a bright uninterrupted inner circumference, and a fine themed outer edge.
- Added ten small, restrained halo glints with independent phase/opacity/scale animation; all remain attached to the head halo and inherit its rotation.
- Theme changes now recolor the bloom, edge and halo light consistently while keeping the bright warm highlight neutral for contrast.
- The halo pulse remains subtle. This is a procedural WebGL implementation; visual appearance still requires browser screenshot inspection across all four themes.


## Facial expression and reduced-motion speech checkpoint

- Expanded the expression controller with distinct smile width/height, brow lift/tilt, eye openness and lower-lip visibility for happy/welcome, curious, thoughtful and resting expressions.
- Moved timed mouth-shape sampling outside the ambient-motion branch. Speech animation therefore remains active when the user has enabled reduced motion; only ambient body/halo/leaf/gesture motion is suppressed.
- This remains procedural expression geometry, not facial blendshapes or a production rig. Visual review is still required.

## Hand articulation and gesture checkpoint

- Replaced static finger tubes with four individually pivoted finger groups and a separately pivoted thumb on each hand.
- Added a wrist group so the raised hand can rotate independently of the forearm.
- Expanded the gesture API compatibly: `gesture()` still plays the welcome gesture; `gesture("wave")` plays a gentle wrist-led wave with restrained finger spread/curl.
- The local preview now has dedicated Welcome gesture and Gentle wave controls. Gesture motion eases in/out and the fingers return toward their resting pose.
- This is still procedural grouped-mesh articulation, not a weighted hand skeleton or production-quality finger rig. Browser-rendered visual QA remains outstanding.

## Self-test preview

Download the PR branch archive, extract it, then run a local static server from the extracted `extension` directory:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/monk-preview.html`. The preview includes four themes, meditation/welcome/curious/calm expressions, separate welcome and wave gestures, mouth open/wide/round controls, gaze and three-quarter view controls. It runs locally and does not send browsing data or telemetry. Use a browser with WebGL enabled. Stop the server with Ctrl+C.

The preview has not been visually approved by the project owner; inspect it before requesting merge. Keep PR #41 open and in draft.
