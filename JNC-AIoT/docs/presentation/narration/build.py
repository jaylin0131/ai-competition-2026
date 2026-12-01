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

# (segment, file, in, out, place at second in the film) — one continuous cut per segment, keeping the
# speaker's own pauses; placed so its sentences best match the subtitle start times (least squares)
PIECES = [
    (1, "seg01.m4a", 2.55, 17.15, 2.33),
    (2, "seg02.m4a", 4.01, 15.25, 18.69),
    (3, "seg03.m4a", 2.95, 34.15, 32.0),
    (4, "seg04-08.m4a", 2.25, 21.15, 68.19),
    (5, "seg04-08.m4a", 24.35, 48.55, 90.47),
    (6, "seg04-08.m4a", 51.55, 70.75, 117.3),
    (7, "seg04-08.m4a", 72.05, 82.95, 137.75),
    (8, "seg04-08.m4a", 85.55, 99.35, 151.57),
]
# Seconds each sentence starts after its subtitle appears (visual beats land a little after the subtitle).
VOICE_DELAY = 0.8
VOICE_LUFS = -15.0   # loudness of every narration segment

SLOTS = {1: (0, 18), 2: (18, 32), 3: (32, 68), 4: (68, 90), 5: (90, 117),
         6: (117, 137), 7: (137, 151), 8: (151, 169), 9: (169, 176)}


def run(args, capture=False):
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr[-2000:])
    return r.stderr


def placed():
    """Shift each sentence by VOICE_DELAY, without overlapping the previous one or leaving its segment."""
    out, prev_end = [], 0.0
    for seg, f, a, b, at in PIECES:
        s, e = SLOTS[seg]
        t = max(at + VOICE_DELAY, prev_end + 0.15)
        t = min(t, e - (b - a))
        assert s <= t and t >= prev_end, f"segment {seg} has no room"
        out.append((seg, f, a, b, round(t, 2)))
        prev_end = t + (b - a)
    return out


def loudness(path, a, b):
    err = run(["ffmpeg", "-hide_banner", "-nostats", "-ss", str(a), "-to", str(b), "-i", str(path),
               "-af", "ebur128", "-f", "null", "-"])
    return float(err[err.rindex("I:"):].split()[1])


def narration():
    pieces = placed()
    files = sorted({p[1] for p in pieces})
    args = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"]
    for f in files:
        args += ["-i", str(SRC / f)]
    fc, labels = [], ""
    for i, (seg, f, a, b, at) in enumerate(pieces):
        n = files.index(f)
        gain = VOICE_LUFS - loudness(SRC / f, a, b)   # fixed gain per segment: every segment equally loud
        fc.append(f"[{n}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=mono,"
                  f"volume={gain:.1f}dB,"
                  f"afade=t=in:d=0.08,afade=t=out:st={b - a - 0.12:.2f}:d=0.12,"
                  f"adelay={int(at * 1000)}:all=1[s{i}]")
        labels += f"[s{i}]"
    # a silent 176 s base keeps the timeline anchored at 0 (without it the leading silence was dropped
    # and every sentence came out ~3 s early)
    fc.append(f"anullsrc=r=48000:cl=mono,atrim=0:{TOTAL}[base]")
    fc.append(f"[base]{labels}amix=inputs={len(pieces) + 1}:duration=first:normalize=0,highpass=f=80[raw]")
    out = HERE / "narration.wav"
    fc[-1] = fc[-1].replace("[raw]", ",alimiter=limit=0.89:attack=5:release=50:level=false[raw]")
    run(args + ["-filter_complex", ";".join(fc), "-map", "[raw]", "-ac", "1", "-c:a", "pcm_s16le", str(out)])
    return out


def final(video, voice):
    out = HERE / "final.mp4"
    has_audio = "audio" in subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "stream=codec_type", "-of", "csv=p=0", video],
        capture_output=True, text=True).stdout
    if has_audio:
        fc = ("[1:a]asplit=2[v1][v2];"
              "[0:a]aresample=48000,volume=0.30[m];"
              "[m][v1]sidechaincompress=threshold=0.01:ratio=12:attack=20:release=500[duck];"
              "[duck][v2]amix=inputs=2:normalize=0,alimiter=limit=0.8:level=false[a]")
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
