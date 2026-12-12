# Human Override

Created by **K S Shoban**. Copyright (c) 2026 K S Shoban. All rights reserved. See `LICENSE`.

A 3D interactive eLearning course about using AI responsibly and keeping humans in charge. Built with plain HTML and JavaScript and Three.js. There is no build step.

## What's inside

```
human-override/
  index.html            page and styles
  js/main.js            3D scenes, story, course map, menu
  js/lessons.js         lessons, activities, quizzes, final assessment
  js/sfx.js             sound effects and background ambience (synthesised)
  vendor/               Three.js and add-ons (loaded locally, no internet needed)
  assets/audio/         narration MP3s go here (see NARRATION_SCRIPT.md)
  assets/models/        optional 3D models (glTF), not required
  NARRATION_SCRIPT.md   all 38 narration lines with exact file names
```

## Run it on your computer

Browsers block modules opened straight from a file, so use a small local server.

1. Open a terminal in the `human-override` folder.
2. Run `python -m http.server 8000`
3. Open `http://localhost:8000` in Chrome or Edge.

## Publish on GitHub Pages

1. Create a new repository on GitHub (public).
2. Upload the **contents** of the `human-override` folder so that `index.html` sits at the top level of the repository. For many files, GitHub Desktop or `git push` is easier than the browser upload (the browser limits each file to about 25 MB).
3. In the repository, open **Settings > Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select the `main` branch and the `/ (root)` folder, then save.
5. After a minute or two your course is live at `https://<your-username>.github.io/<repository-name>/`.

GitHub Pages is case sensitive. Keep file names exactly as written, especially the audio files (for example `N001.mp3`, not `n001.MP3`).

## Add the narration

1. Open `NARRATION_SCRIPT.md`. It lists every line with its file name, voice and where it plays.
2. Generate each line in Voice Studio (or any text-to-speech tool): a calm male narrator for the N lines and a friendly female voice for Juno's R lines.
3. Save each as MP3 with the exact name shown, for example `N001.mp3`, and put them in `assets/audio/`.
4. Reload the course. Any line with an MP3 plays it. Any line without one falls back to the browser voice, so you can add files gradually.

## Generate the narration automatically (ElevenLabs)

`generate_audio.py` creates all 38 MP3s for you. It uses Clyde for the narrator and Lauren B for Juno.

1. Create an API key in your ElevenLabs profile and keep it private.
2. Open a terminal in this folder and set the key for this session:
   - PowerShell: `$env:ELEVENLABS_API_KEY = "your-key"`
   - Command Prompt: `set ELEVENLABS_API_KEY=your-key`
   - macOS or Linux: `export ELEVENLABS_API_KEY="your-key"`
3. Test two lines first: `python generate_audio.py --only N001 R001`
4. Generate everything: `python generate_audio.py` (it skips files that already exist; add `--force` to redo them).

If it says a voice or model was not found, add the voice to **My Voices** in ElevenLabs, or try `--model eleven_multilingual_v2`.

## Controls

- **Space** skips the current narrated line during the story.
- **M** or the Sound button mutes everything.
- **Esc** or the Menu button shows lesson status. During a lesson, Menu also offers **Leave lesson**.
- Add `?low=1` to the address (for example `http://localhost:8000/?low=1`) to switch off shadows and puddle reflections on slower computers. The page also does this automatically if it detects slow frames.

## Course structure

- 5 lessons, each with 3 narrated cards, one activity (with Hint and Skip) and a 3-question quiz. Quizzes do not block progress.
- Final assessment: 10 shuffled questions, pass mark 80% (8 of 10), unlimited retries.
- Progress is saved in the browser: each lesson is worth 16% and the final assessment 20%.
- Use **Restart story** on the course map to reset progress.

## Optional 3D models

The course works without any downloaded models. To add Poly Haven or Sketchfab props, place glTF files in `assets/models/<name>/<name>_1k.gltf` and call `place('<name>', x, z)` in `js/main.js`. Note each model's licence in `assets/credits.txt`. To replace the placeholder characters, add `assets/models/engineer/engineer.glb` and `assets/models/juno/juno.glb`.

## Troubleshooting

- **Blank page or nothing loads:** you are probably opening `index.html` directly. Use the local server above or GitHub Pages.
- **No narration audio:** check the file names and the `assets/audio/` folder, and click Begin first (browsers block sound until you interact).
- **Slow or choppy:** use `?low=1`.
- **Voices sound different on another computer:** the browser voices depend on the device. MP3 files fix this.
