# MCH Register Training

An interactive training manual for the [CBIO+ MCH Register](https://tdavismph.github.io/CBIO-MCH-Register/), organised by role. Directions are on the left; the learner does each task in the Register itself, on example data, on the right. The manual checks what was done and answers at once. It follows the same design as the CMD Register Training.

- `index.html`, `app.css`, `app.js`: the manual.
- `lessons.js` and the other `lessons*.js` files: the course. A lesson with `steps` is built; one without is listed as planned.
- `tests/replay.py`: replays every built lesson in a browser, doing each step the way a learner would, and reports any step the manual does not accept. Run it after any change to the lessons or to the Register.
- `server/training.sql`: optional. Run once in the Supabase SQL editor of the **cbio-home-visit-register** project to keep scores on the server, so that the leader board is real and an Administrator, Supervisor or CHW can see who has completed what. Without it, scores stay on each learner's device.

The manual must be served from the same site as the Register (tdavismph.github.io), because it reads the Register in the other pane. Turn on GitHub Pages for this repository (Settings, Pages, Deploy from a branch, main, root), then open https://tdavismph.github.io/MCH-registry-training/.

Status: all 49 lessons are built, in eight parts: Starting out (everyone), Home visits (Care Group Volunteer), the CHW's visits and her Care Group, Supervision and reports (Supervisor), Setting up and running the programme (Administrator), Facility staff, and Census (Enumerators). The lessons are in English. The eighth part, the KPC survey (K.1 to K.4, for Enumerators), teaches how to treat the person interviewed, what to do when an answer is not clear, and how to record a KPC interview; K.1 to K.3 follow the lesson plan "Proper and Improper Interviewing Techniques". Lesson 5.8 shows the Administrator how to set the survey up and draw a sample. These lessons need MCH Register build 0.25 or later. The manual has a language choice, English or Kiswahili. Part 1 (lessons 1.1 to 1.3) is in Kiswahili; the other lessons are shown in English until they are translated, with the Register beside them in Kiswahili. The Kiswahili text is in `lang_sw.js`, keyed by the English wording, and needs review by a Kiswahili speaker before field use. `TLANG=sw python3 mch-registry-training/tests/replay.py` replays the lessons in Kiswahili.

Each lesson starts from a fresh copy of the Register's example data. The example data is kept on the device, so anything a learner had tried in the Register's own example mode in the same browser is cleared when a lesson starts.
