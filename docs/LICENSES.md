# Third-party licences

What the repo ships or uses, under what licence, from where, and whether it permits **our** use: personal and family use now, possibly sharing the app (and its audio) with others later.

How this was checked (2026-12-02): the two Piper voice **model cards**, **config files** and **file hashes** were read from the `rhasspy/piper-voices` repository on Hugging Face; the font licence files are in the repo; the other items were checked against their upstream repository or package index. "Verified" below means I read it at the source during this check. Nothing here is legal advice. Where something is unclear it says **UNCLEAR** and why, instead of a guess.

## Summary

| Item | Licence | Personal / family use | Sharing later |
|---|---|---|---|
| Voice `es_MX-ald-medium` | Unlicense (public domain), base model CC0 | Yes | Yes |
| Voice `es_MX-claude-high` | Apache-2.0 on the card, but **origin of the voice is UNCLEAR** | Yes | **UNCLEAR** (see below) |
| Nunito (font, shipped) | SIL OFL 1.1 | Yes | Yes, keep the licence file with it |
| Fraunces (font, shipped) | SIL OFL 1.1 | Yes | Yes, keep the licence file with it |
| `app/sample/*` test clips (shipped) | **UNCLEAR** (no source recorded) | Yes (test clips only) | **UNCLEAR** |
| esbuild (build tool, not shipped) | MIT | Yes | Yes |
| Piper engine (tool, not shipped) | GPL-3.0-or-later | Yes | Yes for the audio it made (see note) |
| faster-whisper (tool, not shipped) | MIT | Yes | Yes |
| Our own code, mascot, icons | MIT (`LICENSE`) | Yes | Yes |

## The two Piper voices

The recordings in `app/audio/` (230 MP3 files, normal and slow) were synthesized with these two voices (see `tools/audio/README.md`). The voice models are **not** in the repo (about 63 MB each).

**The voices we used are the published ones.** `tools/audio/README.md` recorded SHA-256 hashes of the four files used. The hashes of the published files match, so the licence information below does describe the files we used:

- `es_MX-ald-medium.onnx` 6ca4b9bc…946e10: matches the Hugging Face LFS hash of `es/es_MX/ald/medium/es_MX-ald-medium.onnx`.
- `es_MX-ald-medium.onnx.json` 94bd0137…edc9: matches the published file.
- `es_MX-claude-high.onnx` 3ef40a71…083ea0: matches the Hugging Face LFS hash of `es/es_MX/claude/high/es_MX-claude-high.onnx`.
- `es_MX-claude-high.onnx.json` 1afc81f7…c12d: matches the published file.

### es_MX-ald-medium (male voice)

- Source: https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_MX/ald/medium
- Model card (verified): dataset `rmcpantoja/Ald_Mexican_Spanish_speech_dataset`, **License: http://unlicense.org**. Fine-tuned from the `rdh` base voice (`nl_BE`, one speaker, **CC0**).
- Dataset page (verified): https://huggingface.co/datasets/rmcpantoja/Ald_Mexican_Spanish_speech_dataset, licence metadata `unlicense`, one speaker ("Aldo"), 535 clips.
- Permits our use: **yes**. The Unlicense dedicates the work to the public domain, and the base model is CC0. No attribution is required; crediting the voice is still good manners.
- Remaining caveat: the card's licence covers the training data; I found no separate statement about the speaker's consent beyond the dataset's public-domain dedication.

### es_MX-claude-high (female voice, and the fallback for male phrase lines)

- Source: https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_MX/claude/high
- Model card (verified, in full): "Dataset URL: https://huggingface.co/spaces/HirCoir/Piper-TTS-Spanish. License: apache-2.0. Training: See URL above."
- **UNCLEAR: where the voice comes from.** The card points to a Hugging Face *Space* (a demo app by the user HirCoir), not to a dataset. The Space's own metadata says `license: apache-2.0` (verified) and its README is only the default configuration text. Neither says who the speaker is, whether they agreed to a synthetic voice being published, or what the training data was. "See URL above" leads nowhere further.
- Permits our use: **personal and family use, yes in practice** (Apache-2.0 places no restriction on audio the model produces). **Sharing later: unclear**, because the legal footing of the voice itself is unknown. Apache-2.0 on the card is a statement by whoever published it; I could not confirm they hold the rights to the underlying voice.
- What would settle it: ask the Piper voices maintainers or the Space author for the dataset and consent source, or re-render the female lines with a voice that has a documented source before sharing widely.

## Fonts (shipped in `app/fonts/`)

Both are under the **SIL Open Font License 1.1**, which allows use, embedding, redistribution and modification, including commercially, as long as the licence text travels with the fonts and the fonts are not sold on their own. The licence files are in the repo (`Nunito-OFL.txt`, `Fraunces-OFL.txt`) and are published with the app. The copyright lines name no "Reserved Font Name", so the subsetting does not trigger the OFL rename rule.

| Font | Copyright (from the licence file) | Source | Licence text matches upstream |
|---|---|---|---|
| Nunito (`Nunito-latin.woff2`, body) | 2014 The Nunito Project Authors | https://github.com/googlefonts/nunito | yes (first lines compared) |
| Fraunces (`Fraunces-latin.woff2`, display) | 2018 The Fraunces Project Authors | https://github.com/undercasetype/Fraunces | yes (first lines compared) |

- **UNCLEAR (minor):** the two `.woff2` files are "latin" subsets. Where they were downloaded from (for example Google Fonts) was not recorded in the repo, so I could not compare the binaries with upstream. The licence is the same either way.

## Other assets in the repo

- **`app/sample/sample.mp3` and `sample.m4a`** (2-second test clips used only by `app/test-audio.html` and the service-worker range test). **UNCLEAR:** no source is recorded. They were added in commit 7124307 as test fixtures. If they came from anywhere other than our own generation, check the source. They are not part of the lessons.
- **App icons** (`app/icon.svg`, `app/icons/*.png`): generated by `tools/make-icons.js` from the project's own axolotl mascot (`src/js/00b-mascot.js`). Original work, covered by the project's MIT licence.
- **`app/backups/*.html`**: earlier builds of this app. Ours.
- **Scripts:** there are no third-party scripts in the shipped page. `src/index.html` has no external URLs, and `tools/sw-version-test.js` fails the build if a CDN or web-font request appears. esbuild runs at build time only; its output is our own code.
- **Curriculum and word lists** (`curriculum/`, `src/js/01-…06-`): written for this project. The repo does not record any outside source for them, and I did not find any attribution in the docs. Links to YouTube channels, songs and so on in the Cantina are links, not copies.

## Build and audio-generation tools (not shipped)

- **esbuild 0.28.2**: MIT (Evan Wallace). Verified in `node_modules/esbuild` and upstream.
- **Piper (`piper-tts` 1.8.0)**: **GPL-3.0-or-later** per PyPI (https://github.com/OHF-voice/piper1-gpl). It was only run to make the audio; it is not in the repo or the app. The GPL covers the program, and it is generally understood not to cover audio a program produces, but I have not seen that stated in Piper's own docs. It also uses the espeak-ng phonemizer (GPL-3.0); I did not verify how it is bundled in 1.8.0.
- **faster-whisper 1.2.1**: MIT per PyPI. Used only to screen the audio. The Whisper `small` model it downloads is, as far as I know, MIT (OpenAI); not re-verified in this check.
- **ffmpeg** (loudness and MP3 encoding): command-line tool, not shipped; the version used is recorded in `tools/audio/README.md`. Its licence (LGPL/GPL depending on the build) is not affected by the files it encodes.

## Our own work

- Code: MIT, `LICENSE` (copyright 2026 The ¡ÓRALE! Project contributors and Bender001001).
- Recorded audio: machine-generated, unreviewed by a person (see `docs/AUDIO-SPOTCHECK.md`). Its freedom to be shared depends on the voice licences above.

## Before sharing the app with other people

1. Settle the `es_MX-claude-high` question (or replace that voice).
2. Keep `app/fonts/*-OFL.txt` published with the fonts.
3. Confirm or replace `app/sample/*` (or drop them from the published folder).
4. Optional: credit the voices and fonts in the app's About/Help text.
