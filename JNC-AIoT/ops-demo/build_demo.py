"""Use the original AIoT analytics to export a fully synthetic, offline demo."""

import json
import os
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent))

from common import config as C
from common.replay import apply_fault
from decide.engine import decide
from decide.workorder import work_orders
from diagnose.pond import IForest, diagnose, diagnose_frame
from forecast.pond import DOForecaster, forecast
from state.pond import assess, state


def readings():
    rng = np.random.default_rng(47)
    index = pd.date_range("2026-01-01", periods=24 * 76, freq="h")
    time = np.arange(len(index))
    hour = index.hour.to_numpy()
    cycle = np.cos((hour - 16) * np.pi / 12)
    oxygen = 3.86 + 1.27 * cycle + .19 * np.sin(time / 45)
    signals = {"DO": oxygen, "pH": 7.5 + .18 * cycle, "ORP": 310 + 21 * cycle,
               "SC": 18.0 + .6 * np.sin(time / 37)}
    df = pd.DataFrame(index=index)
    for quantity, center in signals.items():
        resolution = C.RESOLUTION[quantity]
        for probe, offset in zip(C.PROBES[quantity], [-.06, .02, .05]):
            df[probe] = (center + (offset + rng.normal(0, .034, len(time))) *
                         resolution * 100).round(2)
    df[C.TEMP] = 26.8 + 1.25 * cycle + .25 * np.sin(time / 35)
    df[C.POWER] = np.where((hour >= 2) & (hour <= 7), 755.0, 17.0)
    df[C.POWER] += rng.normal(0, 1.5, len(time))
    df[C.WEATHER[0]] = df[C.TEMP] + 1.8 * cycle
    df[C.WEATHER[1]] = 76 - 9 * cycle + np.sin(time / 26)
    df[C.WEATHER[2]] = 1012 + 2 * np.sin(time / 65) + cycle * .5
    df[C.WEATHER[3]] = df[C.WEATHER[0]] + 1.2
    df["offline"] = False
    return df


def number(value):
    return None if pd.isna(value) else round(float(value), 2)


def snapshot(identifier, label, description, df, end, model, detector):
    history = df.loc[:end]
    frame = assess(history)
    window = history.iloc[-96:]
    current = state(window, frame=frame)
    diagnoses = diagnose(window, hourly=diagnose_frame(window, frame.loc[window.index], detector))
    prediction = forecast(window, "pond", model, frame=frame)
    params = {"alpha": .1, "beta": .05, "validated": False,
              "aerator_effect": .13, "effect_decay": .73}
    decisions = decide(current, diagnoses, prediction, params)
    return {
        "id": identifier, "label": label, "description": description,
        "state": current, "diagnoses": diagnoses, "forecast": prediction,
        "decisions": decisions, "orders": work_orders(decisions),
        "probes": [{"id": column.split()[0], "value": number(window[column].iloc[-1]),
                    "trust": current["sensor_trust"][column]}
                   for column in C.PROBES["DO"]],
        "history": [{"time": timestamp.isoformat(), "value": number(value)}
                    for timestamp, value in frame["DO"].iloc[-24:].items()],
    }


def json_value(value):
    if isinstance(value, pd.Timestamp):
        return value.isoformat()
    if isinstance(value, np.generic):
        return value.item()
    raise TypeError(f"Unsupported type: {type(value).__name__}")


def main():
    # Generate template-based work orders even on machines with Ollama configured.
    os.environ.pop("JNC_LLM_MODEL", None)
    df = readings()
    training = assess(df.loc[:"2026-03-10"])
    model = DOForecaster(seed=47).fit(training)
    detector = IForest().fit(training)
    evening = pd.Timestamp("2026-03-15 23:00")
    midday = pd.Timestamp("2026-03-16 13:00")
    probe = C.PROBES["DO"][2]
    data = [
        snapshot("risk", "夜間低氧預警", "查看夜間溶氧趨勢與預測性增氧建議。",
                 df, evening, model, detector),
        snapshot("probe", "DO3 探頭失效", "比對三支探頭，查看異常讀值如何被排除。",
                 apply_fault(df, "dropout", probe, midday - pd.Timedelta(hours=10), 11),
                 midday, model, detector),
        snapshot("offline", "感測主機斷線", "查看資料中斷時的備援建議與通訊檢查工單。",
                 apply_fault(df, "offline", "ALL", midday - pd.Timedelta(hours=3), 4),
                 midday, model, detector),
        snapshot("normal", "正常巡檢", "查看水質、探頭可信度與設備狀態。",
                 df, midday, model, detector),
    ]
    output = json.dumps(data, ensure_ascii=False, default=json_value, allow_nan=False, indent=2)
    (ROOT / "demo-data.js").write_text(f"const DEMO_SCENARIOS = {output};\n", encoding="utf-8")


if __name__ == "__main__":
    main()
