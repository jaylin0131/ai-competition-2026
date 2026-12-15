"""Report the demo model's memory placement and Ollama runner device names."""

from __future__ import annotations

import json
import os
import re
from http.client import HTTPConnection, HTTPException
from pathlib import Path

DEVICE_LOG_ENV = "JNC_OLLAMA_DEVICE_LOG"
DEVICE_INFO = re.compile(r"\bcommon_param:\s*(?:device_info:\s*)?-\s*(\S+)\s*:\s*(.+?)\s+\([\d.]+\s+(?:MiB|GiB)\b")
MODEL_BUFFER = re.compile(r"\bload_tensors:\s*(\S+)\s+model buffer size\s*=\s*([\d.]+)\s+MiB")
MODEL_NAME = re.compile(r'\bmodel="?([^\s"]+)')


def forward_ollama_output(output, report: Path, console) -> None:
    """Mirror the console and record only names of GPUs with model buffers."""
    devices: dict[str, str] = {}
    allocated: set[str] = set()
    with output:
        for raw in output:
            if console is not None:
                try:
                    console.write(raw)
                    console.flush()
                except OSError:
                    console = None
            line = raw.decode("utf-8", errors="replace")
            if 'msg="starting llama-server"' in line:
                devices.clear()
                allocated.clear()
            elif device := DEVICE_INFO.search(line):
                devices[device[1]] = device[2]
            elif buffer := MODEL_BUFFER.search(line):
                if float(buffer[2]) > 0 and buffer[1] in devices and not buffer[1].startswith("CPU"):
                    allocated.add(buffer[1])
            elif 'msg="template selection"' in line and (model := MODEL_NAME.search(line)):
                model_name = model[1].rsplit("/", 1)[-1]
                names = sorted({devices[gpu] for gpu in allocated})
                try:
                    with report.open("r+", encoding="utf-8") as stream:
                        stream.seek(0, 2)
                        stream.write(json.dumps({"model": model_name, "gpus": names}, ensure_ascii=False) + "\n")
                except OSError:
                    pass


def gpu_names(model: str) -> list[str]:
    if not (location := os.environ.get(DEVICE_LOG_ENV)):
        return []
    try:
        lines = Path(location).read_text(encoding="utf-8").splitlines()
    except (OSError, ValueError):
        return []
    for line in reversed(lines):
        try:
            entry = json.loads(line)
        except ValueError:
            continue
        if isinstance(entry, dict) and entry.get("model") == model:
            names = entry.get("gpus", [])
            return [name for name in names if isinstance(name, str)] if isinstance(names, list) else []
    return []


def model_device_status(model: str) -> str:
    try:
        port = int(os.environ.get("JNC_OLLAMA_PORT", "11434"))
        connection = HTTPConnection("127.0.0.1", port, timeout=1)
        try:
            connection.request("GET", "/api/ps")
            with connection.getresponse() as response:
                if response.status != 200:
                    return "暫時讀不到 Ollama 的裝置狀態"
                models = json.load(response)["models"]
        finally:
            connection.close()
        entry = next((row for row in models if row.get("name") == model or row.get("model") == model), None)
        if entry is None:
            return "等待推論（模型尚未載入）"
        total = int(entry["size"])
        vram = int(entry["size_vram"])
    except (OSError, HTTPException, ValueError, KeyError, TypeError, AttributeError):
        return "暫時讀不到 Ollama 的裝置狀態"

    if total <= 0 or not 0 <= vram <= total:
        return "Ollama 尚未回報模型記憶體配置"
    if vram == 0:
        return "CPU（模型載入於系統記憶體）"
    names = "、".join(gpu_names(model)) or "型號未回報"
    placement = "GPU" if vram == total else "CPU＋GPU"
    return f"{placement} · {names} · 模型記憶體約 {vram / total:.0%} 在 GPU"
