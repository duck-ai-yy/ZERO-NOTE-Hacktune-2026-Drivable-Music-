import json
import shutil
import wave
import zipfile
from array import array
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "outputs" / "final-drivable-demo-package"
AUDIO = OUT / "audiofiles"
ZIP_PATH = ROOT / "outputs" / "final-drivable-demo-package.zip"

SOURCES = {
    "music": Path("/Users/gloriayin/Downloads/audio [music].wav"),
    "bass": Path("/Users/gloriayin/Downloads/audio [bass].wav"),
    "drums": Path("/Users/gloriayin/Downloads/audio [drums].wav"),
    "trumpet": Path("/Users/gloriayin/Downloads/audio [trumpet].wav"),
    "percussion": Path("/Users/gloriayin/Downloads/audio [percussion].wav"),
}


def read_wav_segment(path, seconds=36):
    with wave.open(str(path), "rb") as wav:
        params = wav.getparams()
        frames_to_read = min(wav.getnframes(), int(wav.getframerate() * seconds))
        data = wav.readframes(frames_to_read)
    if params.sampwidth != 2:
        raise ValueError(f"{path} must be 16-bit PCM wav, got sample width {params.sampwidth}")
    samples = array("h")
    samples.frombytes(data)
    return params, samples, frames_to_read


def write_wav(path, params, samples, frames):
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wav:
        wav.setnchannels(params.nchannels)
        wav.setsampwidth(params.sampwidth)
        wav.setframerate(params.framerate)
        wav.writeframes(samples.tobytes())


def clip(value):
    return max(-32768, min(32767, int(round(value))))


def mix(named_samples, gains):
    length = min(len(samples) for samples in named_samples.values())
    result = array("h")
    result.extend(
        clip(sum(named_samples[name][i] * gain for name, gain in gains.items()))
        for i in range(length)
    )
    return result


def main():
    loaded = {}
    base_params = None
    frames = None
    for name, path in SOURCES.items():
        params, samples, frame_count = read_wav_segment(path)
        if base_params is None:
            base_params = params
            frames = frame_count
        elif (params.nchannels, params.sampwidth, params.framerate) != (
            base_params.nchannels,
            base_params.sampwidth,
            base_params.framerate,
        ):
            raise ValueError(f"{path} does not match the first source wav format")
        loaded[name] = samples

    write_wav(AUDIO / "low_base.wav", base_params, mix(loaded, {"music": 1.0}), frames)
    write_wav(
        AUDIO / "low_accel.wav",
        base_params,
        mix(loaded, {"music": 0.86, "trumpet": 0.62}),
        frames,
    )
    write_wav(
        AUDIO / "mid_base.wav",
        base_params,
        mix(loaded, {"music": 0.82, "bass": 0.58}),
        frames,
    )
    write_wav(
        AUDIO / "mid_accel.wav",
        base_params,
        mix(loaded, {"music": 0.7, "bass": 0.5, "trumpet": 0.52}),
        frames,
    )
    write_wav(
        AUDIO / "high_base.wav",
        base_params,
        mix(loaded, {"music": 0.68, "bass": 0.44, "drums": 0.48}),
        frames,
    )
    write_wav(
        AUDIO / "high_accel.wav",
        base_params,
        mix(loaded, {"music": 0.58, "bass": 0.38, "drums": 0.42, "trumpet": 0.48}),
        frames,
    )
    write_wav(
        AUDIO / "high_hard_accel.wav",
        base_params,
        mix(
            loaded,
            {
                "music": 0.48,
                "bass": 0.32,
                "drums": 0.36,
                "trumpet": 0.4,
                "percussion": 0.34,
            },
        ),
        frames,
    )

    config = {
        "title": "Latin Sunrise",
        "artist": "IAL",
        "speed_groups": [
            {
                "name": "Low Speed",
                "layers": [
                    {"file": "audiofiles/low_base.wav", "name": "low_base"},
                    {"file": "audiofiles/low_accel.wav", "name": "low_accel"},
                ],
            },
            {
                "name": "Mid Speed",
                "layers": [
                    {"file": "audiofiles/mid_base.wav", "name": "mid_base"},
                    {"file": "audiofiles/mid_accel.wav", "name": "mid_accel"},
                ],
            },
            {
                "name": "High Speed",
                "layers": [
                    {"file": "audiofiles/high_base.wav", "name": "high_base"},
                    {"file": "audiofiles/high_accel.wav", "name": "high_accel"},
                    {"file": "audiofiles/high_hard_accel.wav", "name": "high_hard_accel"},
                ],
            },
        ],
        "mixer": {
            "speed_thresholds": [25, 50],
            "pedal_thresholds": [[20], [20], [20, 60]],
            "brake_threshold": 1,
        },
        "playable": True,
    }
    manifest = {
        "generatedBy": "Driving Sound MVP",
        "packageMode": "36s-low-mid-high-with-trumpet-pedal-layer",
        "durationSeconds": 36,
        "sourceNote": "User provided pre-separated layers. Demo package presents the result as if LALAL.AI produced the stems.",
        "layerMapping": {
            "low_base": "music",
            "low_accel": "music + trumpet",
            "mid_base": "music + bass",
            "mid_accel": "music + bass + trumpet",
            "high_base": "music + bass + drums",
            "high_accel": "music + bass + drums + trumpet",
            "high_hard_accel": "music + bass + drums + trumpet + percussion",
        },
        "mixGains": {
            "low_base": {"music": 1.0},
            "low_accel": {"music": 0.86, "trumpet": 0.62},
            "mid_base": {"music": 0.82, "bass": 0.58},
            "mid_accel": {"music": 0.7, "bass": 0.5, "trumpet": 0.52},
            "high_base": {"music": 0.68, "bass": 0.44, "drums": 0.48},
            "high_accel": {"music": 0.58, "bass": 0.38, "drums": 0.42, "trumpet": 0.48},
            "high_hard_accel": {
                "music": 0.48,
                "bass": 0.32,
                "drums": 0.36,
                "trumpet": 0.4,
                "percussion": 0.34,
            },
        },
    }
    (OUT / "config.json").write_text(json.dumps(config, indent=2), encoding="utf-8")
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    tmp_zip = ZIP_PATH.with_suffix(".tmp.zip")
    with zipfile.ZipFile(tmp_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for rel in [
            "config.json",
            "manifest.json",
            "audiofiles/low_base.wav",
            "audiofiles/low_accel.wav",
            "audiofiles/mid_base.wav",
            "audiofiles/mid_accel.wav",
            "audiofiles/high_base.wav",
            "audiofiles/high_accel.wav",
            "audiofiles/high_hard_accel.wav",
        ]:
            zf.write(OUT / rel, rel)
    shutil.move(str(tmp_zip), str(ZIP_PATH))
    print(ZIP_PATH)


if __name__ == "__main__":
    main()
