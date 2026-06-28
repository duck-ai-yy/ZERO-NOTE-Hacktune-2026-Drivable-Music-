# Driving Sound MVP

Hackatune 2026 demo app for an end-to-end Cyanite -> LALAL.AI -> Drivable Music package pipeline.

The app turns a personalized music recommendation into a Drivable-ready music package: Cyanite supplies track metadata, LALAL.AI separates musical stems, the backend maps those stems into speed and pedal layers, and the final ZIP can be imported by the Drivable music engine.

## Product Idea

Zero Note helps people who do not know music theory or music production create a personal driving sound experience. "Zero Note" means the user starts with no notes, no chords, and no production knowledge. They simply describe the music they want in natural language.

The system uses that prompt to find matching music, analyze its musical qualities, split it into usable layers, and turn those layers into a Drivable Music package. The result is a one-click path from "I want this feeling" to deployable in-car adaptive music, letting drivers feel a more personal interaction with their car.

Pitch summary:

- No music theory required: users describe a vibe in plain language.
- Personalized discovery: Cyanite matches the prompt to suitable tracks and metadata.
- Automatic transformation: LALAL.AI separates stems into usable musical layers.
- Drivable by design: Zero Note maps music into low, mid, high, and pedal-responsive driving states.
- One-click output: the generated ZIP can be imported into a Drivable-compatible car audio engine.

## Run Locally

```bash
npm install
npm run dev
```

Default local URL: `http://localhost:3000`

## Pipeline Flow

Frontend flow:

1. Persona calibration / recommendation
2. Best-matching track is selected as `Latin Sunrise`
3. `Export Drivable ZIP` starts the Cyanite + LALAL + mapping pipeline
4. `Download Drivable ZIP` downloads the generated package

Backend endpoints:

- `GET /api/catalog`
- `POST /api/recommend`
- `GET /api/demo-track`
- `POST /api/demo-pipeline/start`
- `GET /api/demo-pipeline/:jobId`
- `GET /api/demo-pipeline/:jobId/download`

## Final Package

- Zip: `outputs/final-drivable-demo-package.zip`
- Expanded package: `outputs/final-drivable-demo-package/`
- Rebuild script: `scripts/build-final-drivable-package.py`

Layer mapping:

- Low Speed: music
- Low Accel: music + trumpet
- Mid Speed: music + bass
- Mid Accel: music + bass + trumpet
- High Speed: music + bass + drums
- High Accel: music + bass + drums + trumpet
- High Hard Accel: music + bass + drums + trumpet + percussion

## Environment

Set the API keys in `.env` when running against live services. See `.env.example` for variables.
