# AI Pet Monorepo

This workspace now contains two apps and one shared package:

- `apps/pet-web`: the live AI pet interaction app
- `apps/setup-app`: the persona quiz and profile setup flow
- `packages/shared`: shared persona, eye DNA, profile, and repository contracts

## Features

- Hold-to-talk microphone recording in the browser
- `POST /api/voice` pipeline for speech-to-text, reply generation, emotion detection, and TTS
- Keyword-based emotion classifier with a `playful_naughty` special-case interaction
- Persona shaping via `gentle_playful`
- Animated 3D sphere with soulful, symbolic, and hybrid eye styles
- Automatic audio playback plus simple speech-sync analyzer
- Telemetry panel showing latency and playback activity

## Project structure

- [`app`](/Users/jimchen/Desktop/AI pet/app): App Router pages, global styles, and API route
- [`components`](/Users/jimchen/Desktop/AI pet/components): UI and Three.js presentation components
- [`lib`](/Users/jimchen/Desktop/AI pet/lib): shared types, persona logic, emotion detection, and utilities
- [`server`](/Users/jimchen/Desktop/AI pet/server): backend voice orchestration
- [`public`](/Users/jimchen/Desktop/AI pet/public): static assets

## Setup

1. Install dependencies:

```bash
pnpm install
```

2. Copy env vars:

```bash
cp .env.example .env.local
```

3. Add your OpenAI API key to `.env.local`.

4. Start the pet app:

```bash
pnpm dev:pet
```

5. Start the setup app in a second terminal:

```bash
pnpm dev:setup
```

6. Open:

- `http://localhost:3000` for `pet-web`
- `http://localhost:3001` for `setup-app`

## Shared profile flow

`setup-app` saves a shared `PetProfile` into the workspace data store.

`pet-web` loads that profile and uses:

`finalEyeState = merge(baseEyeDNA, emotionOverlay)`

with the saved profile's `eyeDNA` as the base layer and the live conversation emotion as the overlay layer.

## Environment variables

- `OPENAI_API_KEY`: required for transcription, chat, and TTS
- `OPENAI_MODEL`: optional, defaults to `gpt-4.1-mini`
- `OPENAI_TRANSCRIBE_MODEL`: optional, defaults to `gpt-4o-mini-transcribe`
- `OPENAI_TTS_MODEL`: optional, defaults to `gpt-4o-mini-tts`
- `OPENAI_TTS_VOICE`: optional, defaults to `alloy`

## Voice API

`POST /api/voice`

Send `multipart/form-data` with:

- `audio`: recorded audio blob

Returns:

```json
{
  "text": "transcribed input",
  "emotion": "caring",
  "reply": "generated reply",
  "audioUrl": "data:audio/mpeg;base64,..."
}
```

## Special-case behavior

If the user says:

`Will you secretly watch me when I do something bad?`

The system forces:

- Reply: `I try not to peek... but I do care about what you're doing.`
- Emotion: `playful_naughty`

## Notes

- If `OPENAI_API_KEY` is missing, the UI still runs and the backend falls back to local text replies, but transcription and TTS are disabled.
- This is a prototype intended for local development and iteration.
