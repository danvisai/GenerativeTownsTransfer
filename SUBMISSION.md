# Generative Towns · CHI 2027 Interactive Demos

**Working title**  
Generative Towns: Can Two Different Roofs Earn the Same Score?

**Submit through [PCS](https://new.precisionconference.com/)** under SIGCHI, CHI 2027, Interactive Demos. Start from the [official call](https://chi2027.acm.org/authors/interactive-demos/) if the menu differs. This is the standard demo route for a draft paper. The exception allowing an accepted CHI Papers article in place of the proposal applies only if that paper has been accepted, and a separate demo submission is still required. Nothing has been sent to PCS.

## Deadline and next dates

All dates end Anywhere on Earth (UTC−12). January 21 ends at **6:59:59 a.m. EST on Friday, January 22, 2027 in Indianapolis**. Aim to submit by January 20 local time. The 24-hour editing grace period is for contingencies only and comes without chair support.

| Milestone | Date in 2027 |
|---|---|
| Submit the full package | Thursday, January 21 |
| Decision | February 18 |
| Complete e-rights if accepted | February 25 |
| Upload final sources to ACM TAPS | March 4 |
| Return TAPS-approved publication copy to PCS and optional publication video | March 18 |
| Be available in person at the David L. Lawrence Convention Center in Pittsburgh | May 10–14 |

The [call](https://chi2027.acm.org/authors/interactive-demos/) describes a reviewed selection with no written feedback expected. It weighs the on-site experience, feasibility and space. An accepted demo requires a registered author presenting in person during assigned slots. It appears in the ACM Digital Library as an extended abstract with no article processing charge. Registration, travel and equipment costs are separate. See the [venue dates](https://chi2027.acm.org/accessibility/) and [publication-ready instructions](https://chi2027.acm.org/publication-ready-author-instructions/). Track contact [demos@chi2027.acm.org](mailto:demos@chi2027.acm.org).

## What to upload

Keep the combined submission within **250 MB**. The draft media and plan leave ample room. Do not upload the entire project zip, source repository or model weights as the review submission.

| Required item | Included material | Before uploading |
|---|---|---|
| Named, accessible, single-column ACM proposal PDF, at most 6 pages excluding references | `submission/ACM-source/main.tex`, two figures, `submission/Abstract.txt` (119 words) and a reading copy in `output/pdf` | Confirm author information. Compile the source in an ACM environment. Upload the resulting PDF, not the reading copy. Check the final page count, metadata, tags, reading order, links and image descriptions. |
| Walkthrough, at most 5 minutes, preferably 3 or less | `submission/Walkthrough.mp4`, 75 seconds, 1920 × 1080, H.264 at 25 fps, silent | Review against the final build. Include `Walkthrough.srt` as the required closed-caption file. `Transcript.txt` provides a written alternative. Publication of a revised video is optional. |
| Still at least 1920 × 1080 and description | `submission/Riverside.png`, exactly 1920 × 1080 | Use the image description below. Check rights for publicity. |
| Envisioned interaction, booth plan, staffing, equipment, crowd and line management | `output/pdf/Floor-plan.pdf` and the proposed PCS copy below | Upload the plan, adapt the text to the fields shown in PCS, and confirm monitor, table and power needs. |
| Prior work history, if applicable | Draft disclosure below | Confirm the poster’s presentation and archival status and any other presentations or publications. Explain the new contribution. |

The [publication format guide](https://chi2027.acm.org/chi-publication-formats/) specifies `\documentclass[manuscript,review]{acmart}` for this non-anonymous initial submission. Use the [ACM template](https://www.acm.org/publications/proceedings-template) and compile twice with pdfLaTeX, or import the contents of the supplied ACM source folder as an Overleaf project. For the accepted LaTeX version switch to `sigconf` and follow ACM's rights and TAPS instructions. The [CHI video guide](https://chi2027.acm.org/guide-to-a-successful-video-submission/) requires SRT or SBV. The [SIGCHI video guide](https://sigchi.org/resources/guides-for-authors/videos/) covers silent videos and encoding. Review the accessible submission guide linked in the call.

## Author decisions to resolve

- The earlier poster lists Danvi Simhadri, Jeffery Kesselman and Nandhini Giri at Purdue. The proposal uses them as a provisional byline only. Confirm authorship, order, current affiliations, preferred names, emails for every author, corresponding author, PCS profiles and consent. The source lacks two emails. Verify the email supplied for Danvi.
- Confirm the person who will register, travel and staff the exhibit. Source the monitor and adapt the plan to the actual table. Verify any special requests before submitting.
- Confirm both earlier dissemination and other manuscripts under review. The [MIG 2026 program](https://mail.sgmig.hosting.acm.org/2026/program.htm) lists the poster. A program listing alone cannot confirm presentation or a proceedings DOI. Confirm the 2025 thesis citation and any other public demonstrations. Include a link to any archival version and disclose overlap accurately.
- Review every sentence, reference and image. Confirm rights to use the original recording, figures, model outputs and software for review and any eventual public release. Verify whether any funding or institutional acknowledgments apply. Keep research credentials, private checkpoints and access links out of public deliverables.
- Review the [ACM authorship policy](https://www.acm.org/publications/policies/new-acm-policy-on-authorship). The implementation section discloses Codex assistance. Expand or correct the disclosure for the complete project workflow, including any AI use affecting research methods, data, evaluation and conclusions. Authors remain responsible for the work.
- Do a timed rehearsal with the actual laptop, external display and keyboard, with Wi-Fi off. Check reach, readable labels and captions from the waiting position. No participant study is proposed. Do not claim user-study results. Revisit institutional review requirements if collecting responses for research.

## Proposed PCS copy

### Promotional image description

An angled view of Riverside shows an orange U-shaped market building around an open courtyard. Two long gabled wings face a street lined with trees and pale buildings. A yellow arch bridge crosses the river behind them. The editor on the left shows the selected footprint, whole-building and individual wing controls, a nine-metre wall height, a gable with three metres of rise, and a control for comparing edits.

### Envisioned interaction

We ask a visitor to choose a roof for a market hall. The visitor scrubs synchronized recordings of seven approaches to the same footprint, then tries to match the typed program’s overlap with the initial block by changing only the west wing of a simplified plan. The editor updates the geometry, score and spatial change count live. A second design can produce the same score with a different silhouette. The visitor can alternate between the initial and edited building, change the lighting, and explain which version they would keep. The presenter asks observers to predict the outcome before the next edit. There is no required login or recording of visitors. The intended turn is two minutes.

### Space, equipment and visibility

We request the standard approximately 2 m × 2 m booth, one table and two electrical outlets. Our plan assumes a 1.2 m × 0.6 m table. We plan to supply a laptop, charger, mouse, portable external monitor, display adapter and cable management. The laptop can run the offline experience alone. The monitor mirrors the visitor’s view. No special lighting, audio, mounting, dedicated network or additional floor space is required. Cables remain behind the table. We can operate the controls at the direction of a seated or standing visitor. The interactions use keyboard-accessible inputs and text values alongside color. Spoken explanation is available.

### Throughput and queue

Allow about 30 seconds to compare outputs, 60 seconds to edit and 30 seconds for discussion and reset. Cap each turn at five minutes. One person operates the system and one can wait inside the footprint. When busy, we offer the guided U-shaped example, ask additional visitors to return shortly, and keep the aisle clear. The presenter clears the waiting position for anyone who needs more maneuvering space. Reset restores the six buildings before each turn. The walkthrough and captioned local player are available if the laptop loses graphics acceleration.

### Earlier work and demonstration contribution

The project builds on Danvi Simhadri’s Generative Towns thesis at Purdue University (2025). The MIG 2026 program lists “Generative Towns: Editable 3D Building Massing from Footprints via Typed Carving Programs” by Danvi Simhadri, Jeffery Kesselman and Nandhini Giri. The proposed CHI exhibit turns the model comparison into a task for visitors. They decide what to protect, change one region, inspect the spatial effect, and construct two distinct rooflines that satisfy the same numerical target. The hands-on comparison and counterexample are the focus of this submission. The offline exhibit replays earlier predictions. It computes the visitor’s geometry and feedback locally.

### Floor plan description

A two-metre-square booth has an open front. A table across the back left holds a laptop and mouse facing the visitor, with a mirrored display behind them. Two outlets and cables stay behind the equipment. One presenter stands to the right. A clear approach leads to the laptop. A single optional waiting position is inside the front-right corner. Nothing occupies the public aisle.
