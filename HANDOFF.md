# Continue Generative Towns on the second computer

Extract the archive next to the existing SDFusion checkout. Keep these as two separate folders so their README files and tools never overwrite each other.

    Projects/
      SDFusion/              existing research checkout, data and model setup
      Riverside-CHI-2027/    this exhibit and submission package

Open **START.html** for the project and captioned walkthrough. **Riverside.html** runs by itself in a WebGL 2 browser. Edit **demo/** for the multi-file source. **README.md** covers running, testing and rebuilding. **SUBMISSION.md** has the checklist and draft PCS responses. No user login, credentials, weights, training data, upstream checkout or local environment are included.

## Resume in Codex

Open the common parent folder on the second computer so both directories are available. Start a conversation there with the following request.

> Continue my Generative Towns CHI 2027 Interactive Demos project. Read Riverside-CHI-2027/HANDOFF.md and README.md, and the existing SDFusion checkout's instructions and documentation. Check its Git revision, local changes, hardware, free space, existing checkpoints and browser model exports before downloading anything. Use the real trained height-field model to integrate fresh footprint-to-building inference into the exhibit if the available files support it. Keep the offline replay available and clearly label which results are recorded or live. Verify with a new footprint, report the actual model and timing, and update the demo and submission materials to match what works. Do not download the entire model repository or expose credentials. Keep the existing checkout's changes intact.

## State of the work

- Riverside is a separate offline prototype. The visitor compares seven recorded methods and edits a simplified building to match a recorded input-overlap score. The current score handoff from a separate service is manual. It does not run fresh neural inference.
- The offline app and standalone file passed the Chrome tests on the first computer. For the U example, a flat 13 m west wing and a 12 m wall with a 2 m gable each yield 0.786 input IoU. The original recorded target is 0.783. There is no ground-truth accuracy claim for these two plans.
- The research checkout and private weights were unavailable on the first computer. Start with the existing checkout on the second machine. Inspect its site, methods/height_field, methods/town_service and weight listings. Reuse files already present. The optional tools/launch_models.py assumes the upstream Linux setup and has not been tested with loaded models.
- The walkthrough, still, booth plan and editable proposal are drafts. Confirm authors, permissions, prior presentation history and booth equipment. Compile the ACM LaTeX source and verify its rendered PDF. Recheck the official call linked from SUBMISSION.md. No submission has been made.
- The recorded comparison frames are included. Rebuilding those frames alone requires the original pipeline_demos_side_by_side.mp4. Running the exhibit does not require that recording. Save any manual proposal edits before regenerating the package.
