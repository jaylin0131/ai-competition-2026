"""Merge recorded narration onto the exported animation MP4.

Usage:
  python3 build.py                 # build narration.wav only
  python3 build.py animation.mp4   # also mix with the animation (music ducked under voice) -> final.mp4
"""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE / "recordings"
TOTAL = 176.0

# (segment, file, in, out, place at second in the film)
PIECES = [
    (1, "seg01.m4a", 2.55, 17.15, 0.4),
    (3, "seg03.m4a", 2.95, 34.15, 32.4),
    (4, "seg04-08.m4a", 2.25, 21.15, 68.4),
    (5, "seg04-08.m4a", 24.35, 48.55, 90.4),
    (6, "seg04-08.m4a", 51.55, 70.75, 117.3),
    (7, "seg04-08.m4a", 72.05, 82.95, 137.4),
    (8, "seg04-08.m4a", 85.55, 99.35, 151.3),
]
SLOTS = {1: (0, 18), 2: (18, 32), 3: (32, 68), 4: (68, 90), 5: (90, 117),
         6: (117, 137), 7: (137, 151), 8: (151, 169), 9: (169, 176)}


def run(args, capture=False):
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr[-2000:])
    return r.stderr


def narration():
    for seg, _, a, b, at in PIECES:
        s, e = SLOTS[seg]
        assert s <= at and at + (b - a) <= e, f"segment {seg} overflows its slot"
    files = sorted({p[1] for p in PIECES})
    args = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"]
    for f in files:
        args += ["-i", str(SRC / f)]
    fc, labels = [], ""
    for i, (seg, f, a, b, at) in enumerate(PIECES):
        n = files.index(f)
        fc.append(f"[{n}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000,"
                  f"afade=t=in:d=0.08,afade=t=out:st={b - a - 0.12:.2f}:d=0.12,"
                  f"adelay={int(at * 1000)}:all=1[s{i}]")
        labels += f"[s{i}]"
    fc.append(f"{labels}amix=inputs={len(PIECES)}:normalize=0,highpass=f=80,"
              f"apad=whole_dur={TOTAL},atrim=0:{TOTAL}[raw]")
    raw = HERE / "narration-raw.wav"
    run(args + ["-filter_complex", ";".join(fc), "-map", "[raw]", "-ac", "1", "-c:a", "pcm_s16le", str(raw)])
    # two-pass loudness normalisation to -16 LUFS
    err = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(raw), "-af",
               "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"])
    m = json.loads(err[err.rindex("{"):err.rindex("}") + 1])
    ln = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:"
          f"offset={m['target_offset']}:linear=true,aresample=48000")
    out = HERE / "narration.wav"
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(raw), "-af", ln,
         "-c:a", "pcm_s16le", str(out)])
    raw.unlink()
    return out


def final(video, voice):
    out = HERE / "final.mp4"
    has_audio = "audio" in subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "stream=codec_type", "-of", "csv=p=0", video],
        capture_output=True, text=True).stdout
    if has_audio:
        fc = ("[1:a]asplit=2[v1][v2];"
              "[0:a]aresample=48000,volume=0.55[m];"
              "[m][v1]sidechaincompress=threshold=0.02:ratio=8:attack=30:release=600[duck];"
              "[duck][v2]amix=inputs=2:normalize=0,alimiter=limit=0.9[a]")
    else:
        fc = "[1:a]anull[a]"
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", video, "-i", str(voice),
         "-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy",
         "-c:a", "aac", "-b:a", "192k", "-t", str(TOTAL), "-movflags", "+faststart", str(out)])
    return out


if __name__ == "__main__":
    v = narration()
    print("narration:", v)
    if len(sys.argv) > 1:
        print("final:", final(sys.argv[1], v))
