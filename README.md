# Zero Note

Zero Note turns any music you love into adaptive music your car can feel.

It is a personal adaptive music system for the car: choose or describe the music you want, then receive a Drivable-ready package that makes your driving behavior part of the performance.

Instead of treating music as a fixed background track, Zero Note turns a song into structured adaptive audio: metadata, separated stems, driving-state layer mapping, and a ZIP package ready for Drivable Music's official software. Speed, acceleration, and hard acceleration become the controls for playing, mixing, and reshaping the music on the road.

## The Team

Zero Note was built by a three-person team from consumer science, mechanical engineering, and computer science. None of us comes from a formal music production background, but all of us love music and the feeling of discovering a sound that fits a moment.

That is the spirit behind Zero Note: making the joy of musical creation and performance accessible to people who do not know chords, stems, mixing, or adaptive audio design. With AI as a creative co-pilot, anyone can take music they love and turn driving itself into a way of playing it.

## Why It Matters

Most people have songs they love, but almost no way to make those songs respond to how they drive. Zero Note makes adaptive music creation approachable:

- **Any favorite track can become drivable** - start from a song, style, or vibe and turn it into adaptive audio.
- **Driving becomes performance** - speed and pedal behavior act like live controls for the music.
- **No production background required** - AI tools handle metadata, stems, arrangement, and package structure.
- **From listening to mixing** - the driver is no longer just playing music; they are shaping it through motion.
- **One-click package handoff** - the app verifies and serves a ZIP package that is ready to import into Drivable Music's official software.

## Demo Flow

```text
Driver enters the car
   |
   v
Choose music or describe a vibe
   |
   v
Zero Note selects a fitting track
   |
   v
Recommendation graph + playable demo track
   |
   v
Generate downloadable Zero Note ZIP
with Cyanite metadata, LALAL.AI stems, and driving-state layer map
   |
   v
Import Zero Note ZIP into Drivable Music official software
   |
   v
Use the adaptive music experience in the driver's car
```

## Core Features

- **Music-to-driving conversion** - Zero Note turns a selected song into adaptive building blocks for the car.
- **Natural-language music direction** - the driver can describe the desired in-car feeling instead of choosing technical music parameters.
- **Music intelligence pipeline** - Cyanite metadata and LALAL.AI-style stems turn the track into structured musical layers.
- **Driving as a live controller** - Zero Note maps those layers to low speed, acceleration, high speed, and hard-accel moments.
- **Drivable Music handoff** - the final ZIP contains the assets, metadata, manifest, and layer map needed for import into Drivable Music's official software.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Persona onboarding runs locally in the browser and does not require an API key. API keys are only needed when connecting the demo to external music intelligence services.

## Environment

Create a `.env` file from `.env.example`:

```bash
PORT=3000
CYANITE_API_KEY=replace_with_your_key
LALAL_API_KEY=replace_with_your_key
DEMO_LIVE_API=1
```

Set `DEMO_LIVE_API=0` or leave live keys unset for the most reliable offline demo path.

## API Surface

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Local server health check |
| `GET` | `/api/catalog` | Demo track, Cyanite recommendations, and fallback catalog |
| `POST` | `/api/recommend` | Prompt/seed/taste-based recommendation generation |
| `GET` | `/api/demo-track` | Demo track metadata and package availability |
| `POST` | `/api/demo-pipeline/start` | Start the export pipeline simulation |
| `GET` | `/api/demo-pipeline/:jobId` | Poll pipeline progress |
| `GET` | `/api/demo-pipeline/:jobId/download` | Download the finished ZIP package for Drivable Music import |

## Package Output

- ZIP: `outputs/final-drivable-demo-package.zip`
- Expanded package: `outputs/final-drivable-demo-package/`
- Rebuild script: `scripts/build-final-drivable-package.py`

The downloadable ZIP is the handoff artifact. It packages the selected music and the driving logic Drivable Music needs:

- Cyanite-derived track metadata such as BPM, energy, and musical character.
- LALAL.AI-style separated stem layers: music, bass, drums, trumpet, and percussion.
- A driving-state layer map that tells the car audio engine which stems to play for low, mid, high, accel, and hard-accel states.
- Package config and manifest files for import into Drivable Music's official software.

After export, import the ZIP into Drivable Music's official software, then deploy it to the driver's car for the adaptive in-car music experience.

## Architecture

```text
+-----------------------+       +--------------------------+
| React/Vite frontend   | <---> | Express API server       |
| prompt, graph, player |       | catalog/recommend/export |
+-----------+-----------+       +------------+-------------+
            |                                |
            v                                v
+-----------------------+       +--------------------------+
| Local demo catalog    |       | Optional live services   |
| playable demo data    |       | Cyanite, LALAL.AI        |
+-----------------------+       +------------+-------------+
                                             |
                                             v
                                 +--------------------------+
                                 | Drivable Music handoff   |
                                 | import ZIP, use in car   |
                                 +--------------------------+
```

## Responsible AI

Zero Note uses AI tools as creative and technical collaborators, with human direction at every step:

- **Suno** was used to create the demo song `Latin Sunrise`, giving the project an original musical starting point.
- **Moises.ai** was used to adjust the arrangement by adding, removing, and refining track layers for the demo experience.
- **Codex** helped assemble the implementation, including merging audio layers into driving-state arrangements and preparing the package structure.
- **Cyanite** and **LALAL.AI-style processing** support the product concept by connecting music metadata, stem separation, and adaptive driving logic.

The app does not collect biometric data. Persona onboarding is a local welcome animation that selects a default music persona without camera access.

## License

Apache-2.0. This keeps the project permissive for hackathon review and reuse while preserving an explicit patent grant.
