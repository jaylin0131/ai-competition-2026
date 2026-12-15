"""Run the local Live demo with the laptop's existing Ollama installation."""

from __future__ import annotations

import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from threading import Thread

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.ollama_device import DEVICE_LOG_ENV, forward_ollama_output

OLLAMA_ADDRESS = ("127.0.0.1", int(os.environ.get("JNC_OLLAMA_PORT", "11434")))
LIVE_ADDRESS = ("127.0.0.1", int(os.environ.get("JNC_DEMO_LIVE_PORT", "8501")))


def is_listening(address: tuple[str, int]) -> bool:
    try:
        with socket.create_connection(address, timeout=0.5):
            return True
    except OSError:
        return False


def start_ollama(device_report: Path | None = None) -> subprocess.Popen | None:
    if is_listening(OLLAMA_ADDRESS):
        print("Using the running local Ollama server.", flush=True)
        return None

    portable = ROOT.parent / "runtime" / "ollama" / "ollama.exe"
    installed = str(portable) if portable.is_file() else shutil.which("ollama")
    if not installed and os.name == "nt" and (local_app_data := os.environ.get("LOCALAPPDATA")):
        candidate = Path(local_app_data) / "Programs" / "Ollama" / "ollama.exe"
        if candidate.is_file():
            installed = str(candidate)

    if not installed:
        print("Ollama was not found. Start it separately to run the LLM case.", flush=True)
        return None

    env = os.environ.copy()
    env["OLLAMA_HOST"] = f"{OLLAMA_ADDRESS[0]}:{OLLAMA_ADDRESS[1]}"
    env["OLLAMA_NO_CLOUD"] = "1"
    env["OLLAMA_NOPRUNE"] = "1"
    try:
        if device_report is None:
            return subprocess.Popen([installed, "serve"], cwd=ROOT, env=env)
        process = subprocess.Popen([installed, "serve"], cwd=ROOT, env=env,
                                   stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        Thread(target=forward_ollama_output,
               args=(process.stdout, device_report, getattr(sys.stdout, "buffer", None)), daemon=True).start()
        return process
    except OSError:
        print("Unable to start Ollama. Start it separately to run the LLM case.", flush=True)
        return None


def main() -> int:
    fd, report_path = tempfile.mkstemp(prefix="jnc-ollama-devices-", suffix=".jsonl")
    os.close(fd)
    device_report = Path(report_path)
    ollama = None
    env = os.environ.copy()
    env.pop("JNC_LLM_MODEL", None)  # In Live, only the explicit LLM button runs inference.
    env.pop(DEVICE_LOG_ENV, None)
    python = [sys.executable, "-I", "-B"] if sys.flags.isolated else [sys.executable]
    try:
        ollama = start_ollama(device_report)
        if ollama is not None:
            env[DEVICE_LOG_ENV] = str(device_report)
        if is_listening(LIVE_ADDRESS):
            print(f"Port {LIVE_ADDRESS[1]} is in use. Refresh the JNC Live tab if it is already open.", flush=True)
            print("Keep this window open for Ollama. Live will start here when the port becomes free.", flush=True)
            while is_listening(LIVE_ADDRESS):
                time.sleep(1)
        return subprocess.call([
            *python, "-m", "streamlit", "run", "app/finals_app.py",
            "--server.address", LIVE_ADDRESS[0], "--server.port", str(LIVE_ADDRESS[1]),
            "--server.headless", "true", "--browser.gatherUsageStats", "false",
        ], cwd=ROOT, env=env)
    except KeyboardInterrupt:
        return 130
    finally:
        if ollama is not None and ollama.poll() is None:
            ollama.terminate()
            ollama.wait(timeout=5)
        device_report.unlink(missing_ok=True)


if __name__ == "__main__":
    raise SystemExit(main())
