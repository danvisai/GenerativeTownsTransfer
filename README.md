# Generative Towns · Riverside

Open **[START.html](START.html)** for the package or double-click **[Riverside.html](Riverside.html)** for the standalone exhibit in current desktop Chrome or Edge. Unzip first. You can carry Riverside.html alone to another laptop. The editable multi-file version is in [demo/index.html](demo/index.html) and needs its surrounding folder. The exhibit needs WebGL 2 and no account or server. Use the full-screen button for a booth. The offline version was tested in Chrome on Windows. A real booth rehearsal is still needed.

**[Submission checklist and proposed PCS answers](SUBMISSION.md)** · [Walkthrough](submission/Walkthrough.mp4) · [Captions](submission/Walkthrough.srt) · [Source for review](submission/ACM-source/main.tex)

## A two-minute visitor turn

| Time | Action | Presenter prompt |
|---|---|---|
| 0–30 s | Open **Model lab**. Use **U · 26 m**. Scrub the views. | “Which building would you keep for a public market?” |
| 30–60 s | Choose **Try the one-wing challenge**. Lower the west wall from 26 to 13 m. | “Can we match 0.783 and leave the other wings alone?” |
| 60–90 s | Compare changes, switch Before to After and close the comparison. Choose **Gable**, wall **12 m**, rise **2 m**. | “What happened to the score when you changed the roof?” |
| 90–120 s | Switch to golden hour and orbit. Finish with **Reset town**. | “Both scored 0.786. What would make you choose one?” |

A backup is **L · 18 m**. Set the west wall to **9 m** and keep the roof flat for a score within the challenge tolerance. A real visitor may prefer a different roof. Encourage them to say why. The optional free editor supports all six parcels, grid painting, individual regions, and a town view. Export writes JSON, OBJ or PNG to local downloads. Skip exporting on a shared booth device if visitors should leave no files. Reset clears edits in the tab but cannot erase downloaded files.

## What the exhibit does

- **Recorded evidence.** Model lab presents synchronized views from the project’s own pipeline comparison recording. L uses 30–51 s, U uses 60–83 s. Each has 49 sampled frames. Values in `demo/lab.js` are copied from that recording. The captions within the original recording partially overlap the A2 area, so the replay crops its lower edge. This is a scrubber over captured camera positions, not fresh sampling.
- **Live interaction.** The new Three.js editor computes geometry deterministically. The simplified 9 × 9 plan uses 2 m cells, three strips, wall heights from 3–30 m and four roof forms. A viewer edits parameters, not neural latents. The reference footprint is a simplified counterpart to the recorded plan. The challenge transfers the recorded input height and scalar overlap, not the predicted geometry.
- **Why the target matters.** Input IoU is the intersection of the visitor’s mass and its starting extrusion divided by their union. It is computed analytically over eight linear roof triangles per occupied cell, including geometry above the cap. The challenge accepts ±0.020. Equal IoU can conceal different silhouettes. This is not a retrieval or accuracy benchmark. The editor checks nine height samples per cell against a snapshot taken when choosing a region. Window placement, trees and shadows do not count. Occupancy changes apply to the whole plan. There is no claim that generated edits always stay local.
- **Files.** Town JSON preserves footprint masks and roof parameters. It omits camera position and transient challenge state. Parcel OBJ is conceptual surface geometry in metres, Y up. It excludes facade decoration, may contain disconnected sections or T-junctions, and has not been certified as a watertight or fabrication-ready mesh. Scene PNG excludes the controls.
- **Interaction.** Click a building in Town or use the parcel arrows. Drag to orbit. Use the scroll wheel or + / − for zoom. With the viewport focused, use arrows to orbit. Tab reaches the named controls. Arrow keys operate selected sliders. Enter toggles footprint cells. Ctrl+Z / Ctrl+Y undo and redo. Each region selection establishes a new comparison baseline. Switch to All to compare to the initial selection. Escape closes dialogs, drawing or comparison.

## Optional connection to the original models

The source checkout and current weights were unavailable during this build. The exhibit is independent of the training environment. A small launcher uses the original repository’s documented town service. It does not download, run or package the private checkpoints on its own. The optional score handoff has been tested with manually entered values only. A live backend was unavailable.

1. Use a trusted Linux checkout of [danvisai/SDFusion](https://github.com/danvisai/SDFusion) with its documented environment. Follow `REPRODUCING.md` for dependencies and permitted access. The town generator’s documented prerequisites include Dora and its codec, `vecset_v4_surf.pth`, and height-map program weights for the relevant arm. The public [older model card](https://huggingface.co/danvisimhadri/SDFUSION) describes distinct bundles. Keep credentials and model files out of this folder.
2. On that host, launch the configured service with `python tools/launch_models.py /path/to/SDFusion`, or check a running one with `python tools/launch_models.py --check`. It expects the upstream launcher and uses loopback port 8767. Use a local port forward for a remote host. The [original comparison](http://127.0.0.1:8767/arms) can be opened separately. An existing authorized [private Space](https://huggingface.co/spaces/danvisimhadri/GenerativeTowns) can also be used.
3. In the original comparison, generate the U (26 m) or L (18 m) example and verify that the typed program actually ran. In Riverside, select the same plan under Model lab, then **Research results → Use a new run**. Enter the typed program’s “vs input” number. The challenge explicitly labels an entered score and hides the archived thumbnail. This is a manual transfer. It cannot import a full predicted program, score arbitrary new footprints or verify the provenance of an entered value.
4. Keep the offline version available for the show. Confirm exact repository revision, model identity, output provenance and inference timing before making any live-generation claim. Do not share private checkpoints publicly.

## Project evidence reviewed

| Work | Relevance to this exhibit |
|---|---|
| 2025 thesis and September 2026 research outline | Earlier footprint conditioning and diffusion work motivate asking what the user can preserve. Their evaluations cover different tasks and stages. |
| October 2026 poster and three-page draft | The draft separates recovery, where a known target is available, from generation from footprint and height. Table 1 reports the 411 carve-needing subset. The live service discarding programs is a stated limitation. |
| [Project README](https://github.com/danvisai/SDFusion) | Describes height fields, conditioned diffusion, dense volumes, latent sets, detail composition, voxel placement, Sculptor and town generation. These are separate methods with different setup requirements. |
| [Public model card](https://huggingface.co/danvisimhadri/SDFUSION) | Reports a 48-example latent-set evaluation with a separate reliability issue. It cannot be pooled with the poster table. |
| Original October 2026 comparison recording | Provides the actual seven views and two challenge scores. The scored examples in this viewer are hand-drawn inputs with no ground truth. |

**Evidence checks still needed.** Review the linked current paper and full repository once accessible. Confirm the latest training split, list of experiments, actual weight IDs, and prior publication status. The September outline, digital poster, later poster paper and model card describe different milestones. The draft and digital poster give different data-split counts. Keep those counts and broad model-superiority claims out of the CHI proposal until reconciled with the frozen evaluation artifacts. A figure for recovery with access to the true building cannot be used as a prediction score.

## Reproducibility

- `tools/archive.py <path-to-pipeline_demos_side_by_side.mp4>` regenerates the replay frames from the original 2880 × 664, 25 fps recording using OpenCV. Frames are included, so the original video is unnecessary for the exhibit.
- The demo includes a cached Three.js r160 distribution with its MIT license in `demo/vendor`. All other rendering runs in the included JavaScript. No CDN is used.
- With Node, Playwright and Chrome available, create `tmp` and run `node tools/test.cjs`. It tests 2,016 region/roof/height cases, both challenges, score entry, before/after, undo/redo, drawing, export, JSON reload, reset and small-screen navigation offline. These are engineering checks, not a human study.
- `node tools/capture.cjs` records the still, walkthrough frames, timed SRT and transcript. Encode the frames using `ffmpeg -f concat -safe 0 -i tmp/movie/frames.txt -vf fps=25,format=yuv420p -c:v libx264 -crf 16 -preset veryfast -t 75 -movflags +faststart -an submission/Walkthrough.mp4`. The walkthrough is a scripted sequence of actual interface states, with a pointer marker, opening and closing title cards. It contains no speech or music.
- `node tools/proposal.cjs` rebuilds draft source, figures and print previews from the capture. It overwrites the draft, so save edits separately. The proposal preview uses a separate reading layout. Only the compiled, checked ACM source should supply the final proposal PDF. `python tools/package.py` regenerates the start page and distribution archives.
