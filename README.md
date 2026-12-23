# Promptreel

Promptreel turns a prompt into a narrated video of 40 to 45 seconds. It runs on your own computer: a small web page starts the job and shows its progress, and the finished MP4 ends up in the `videos` folder.

![The page after a finished video, here with placeholder footage](docs/screenshot.jpg)

## What it does

1. **Script:** Gemini writes the narration in 5 to 10 scenes and picks a search word for the footage of each scene.
2. **Voice:** Gemini reads the whole script in one go. If the recording has a long silence or misses words, it is recorded again, with three takes at most.
3. **Word timing:** Groq transcribes the recording to check it against the script. WhisperX then finds the exact time of every word.
4. **Footage:** Pexels supplies stock clips. Each scene gets as many as it needs, and no clip is used twice in a video.
5. **Video:** FFmpeg cuts the clips to the words and adds the narration, subtitles that pop up word by word, and music if you have some. The result is 1080x1920 or 1920x1080 at 60 frames per second.

There are ten ready-made topics, such as "Obscure facts" and "Tiny mistakes, huge consequences". The last ten scripts of a topic are remembered, so that its facts don't repeat.

## What you need

- Node.js 20 or newer
- Python 3.10 or newer
- API keys for [Gemini](https://aistudio.google.com/apikey), [Groq](https://console.groq.com/keys) and [Pexels](https://www.pexels.com/api/)
- About 400 MB for the model that finds the word times

FFmpeg comes with the npm packages.

## Setup

```bash
git clone https://github.com/tanmaythanvi/promptreel.git
cd promptreel
npm install
pip install whisperx
```

Download the model once. The app never downloads it by itself:

```bash
mkdir -p .models/whisperx
curl -L -o .models/whisperx/wav2vec2_fairseq_base_ls960_asr_ls960.pth https://download.pytorch.org/torchaudio/models/wav2vec2_fairseq_base_ls960_asr_ls960.pth
```

Copy `.env.example` to `.env.local` and fill in the three keys. Then start it and open http://127.0.0.1:3000:

```bash
npm run dev
```

## Settings

All of these go into `.env.local`.

| Setting | What it does | Default |
| --- | --- | --- |
| `GEMINI_API_KEY`, `GROQ_API_KEY`, `PEXELS_API_KEY` | The keys | |
| `GEMINI_API_KEY_1`, `GEMINI_API_KEY_2`, ... | More Gemini keys, used when one hits its limit | |
| `GEMINI_SCRIPT_MODEL` | The model that writes the script | `gemini-3-flash-preview` |
| `GEMINI_TTS_MODEL` | The model that reads it | `gemini-3.1-flash-tts-preview` |
| `GEMINI_TTS_VOICE` | The voice | `Umbriel` |
| `CLOSING_LINE` | A sentence that every script ends with | |
| `SUBTITLE_FONT` | The font of the subtitles | `Arial` |
| `MUSIC_DROP_SECONDS` | Where the drop is in your music. It is moved to the moment the main part starts | |
| `PYTHON` | The Python that has WhisperX | `python` on Windows, `python3` elsewhere |
| `WHISPERX_MODEL_DIR` | The folder with the downloaded model | `.models/whisperx` |

## Your own music, outro and font

These files are optional. They go into the `assets` folder:

- `assets/music.mp3` plays quietly under the narration.
- `assets/outro.mp4` is a clip on a green background (`#25ff0e`) that plays over the last three seconds.
- `assets/fonts/` can hold the font file for `SUBTITLE_FONT`, if it isn't installed.

## Tests

```bash
npm run lint
npm run typecheck
npm test
python -m unittest discover -s tests
```

`npm test` needs Node.js 22.18 or newer, because the tests are TypeScript files that Node runs directly.

## Limits

- The narration is in English only.
- Jobs live in memory. A restart of the server forgets them, but the finished videos stay in `videos`.
- The page has no login, so the server listens on `127.0.0.1` only.
- The script comes from a language model. Check its facts before you publish a video.
