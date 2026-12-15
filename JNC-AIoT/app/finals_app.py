"""JNC AIoT 決賽 Live Demo 與魚塭運維戰情室。

    python app/start_live_demo.py

回放銘祥魚塭資料，逐小時展示 IoT 感測 → 大數據 → AI 分析 → 決策引擎 → 執行回饋 的閉環。
"""

from __future__ import annotations

import os
import sys
import time
from html import escape
from pathlib import Path
from urllib.error import HTTPError

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import pandas as pd
import plotly.graph_objects as go
import streamlit as st

from app.ollama_device import model_device_status
from common import config as C
from common.pipeline import PondPipeline
from common.replay import FAULT_NAMES
from decide.workorder import number_guard, ollama_generate

ROOT = Path(__file__).resolve().parent.parent
LIGHT_COLOR = {"green": "#1f9d6b", "yellow": "#e0a800", "red": "#d64545", "gray": "#8a8a8a"}
MODE_COLOR = {"自動執行": "#1f9d6b", "人工確認": "#e08a00", "Fallback": "#d64545"}
STAGES = [("01 IoT 感測", "#1f5fa8"), ("02 大數據", "#2a9fc9"), ("03 AI 分析", "#2fa66b"),
          ("04 決策引擎", "#e0a020"), ("05 執行回饋", "#d9534f")]
DEMO_POINTS = {
    "預測性增氧：7/19 18:00 DO 開始下滑": "2026-07-19 18:00",
    "危急低溶氧：7/20 03:00": "2026-07-20 03:00",
    "pH1 漂移＋DO2 劣化：8/30 14:00": "2026-08-30 14:00",
    "DO3 失效、氣象站凍結：9/20 06:00": "2026-09-20 06:00",
    "水質正常：9/10 13:00": "2026-09-10 13:00",
}
CORE_DEMO = next(iter(DEMO_POINTS))
NO_FAULT = "（不注入）"
DEMO_LLM_MODEL = "granite4:micro"
DEMO_LLM_TIMEOUT = float(os.environ.get("JNC_LLM_TIMEOUT", "30"))
DEMO_LLM_QUESTION = "為什麼要提前啟動備用增氧機？值班人員要做什麼？"
DEMO_LLM_INSTRUCTION = (
    "輸出一段簡短說明，先說當下溶氧與預警機率，再說值班員先人工確認、確認後啟動備用增氧機的方式與持續時間。"
    "用未來低溶氧風險解釋提前增氧，當下是否低於門檻以資料為準。只輸出說明，沿用工單資料。\n\n工單資料\n"
)


def do_trend(frame, raw, ts, forecast, *, hours=48, show_reference=True):
    start = ts - pd.Timedelta(hours=hours)
    history = frame["DO"].loc[start:ts]
    future = [ts + pd.Timedelta(hours=h) for h in range(7)]
    fig = go.Figure()
    fig.add_trace(go.Scatter(x=history.index, y=history.values, name=f"融合 DO（過去 {hours} h）",
                             line=dict(color="#333" if show_reference else "#229f8a")))
    fig.add_trace(go.Scatter(x=future, y=[forecast["now"]] + forecast["path"], name="AI 預測 1–6 h",
                             line=dict(color="#1f9d6b" if show_reference else "#5393ed", dash="dash")))
    if show_reference:
        actual = frame["DO"].loc[ts:future[-1]]
        fig.add_trace(go.Scatter(x=actual.index, y=actual.values, name="實際（回放答案）",
                                 line=dict(color="#bbb", dash="dot")))
        for col in C.PROBES["DO"]:
            probe = raw[col].loc[start:ts]
            fig.add_trace(go.Scatter(x=probe.index, y=probe.values, name=col.replace(" 即時值", "") + " 原始",
                                     line=dict(width=0.8), opacity=0.35, visible="legendonly"))
    fig.add_hline(y=C.DO_LOW, line=dict(color="#d64545", dash="dot"), annotation_text=f"低溶氧門檻 {C.DO_LOW:.1f}")
    fig.update_layout(height=380, margin=dict(l=10, r=10, t=10, b=10), yaxis_title="DO（mg/L）",
                      legend=dict(orientation="h"))
    return fig


st.set_page_config(page_title="JNC AIoT 決策大腦", page_icon="🐟", layout="wide")
ops_mode = st.query_params.get("view") == "ops"


@st.cache_data(show_spinner=False)
def ops_styles():
    css = (ROOT / "app" / "ops_dashboard.css").read_text(encoding="utf-8")
    return f"<style>{css}</style>"


def show_ops_header(ts, state, forecast):
    risk = forecast["p_low"]
    running = state["aerator_on"]
    oxygen = state["values"]["DO"]
    tiles = (
        ("融合溶氧", f"{oxygen:.2f} mg/L" if oxygen is not None else "資料不足"),
        ("水質指數 WQI", state["wqi"] if state["wqi"] is not None else "資料不足"),
        ("6 小時低溶氧機率", f"{risk:.0%}" if risk is not None else "資料不足"),
        ("增氧機", "資料不足" if running is None else "運轉中" if running else "停機"),
    )
    cards = "".join(f'<div><dt>{escape(label)}</dt><dd>{escape(str(value))}</dd></div>' for label, value in tiles)
    st.html(ops_styles())
    banner = f'''<header class="ops-banner">
        <p class="ops-kicker">銘祥 AIoT · 本機 Live</p>
        <h1>魚塭運維戰情室</h1>
        <p class="ops-meta">魚塭歷史回放 · <time datetime="{ts.isoformat()}">{ts:%Y/%m/%d %H:%M}</time></p>
    </header>'''
    photo = ROOT / "ops-demo" / "pond-aerial.png"
    if photo.is_file():
        title, site_photo = st.columns([3, 1], vertical_alignment="center")
        title.html(banner)
        site_photo.image(str(photo), caption="魚塭場域示意", width="stretch")
    else:
        st.html(banner)
    st.html(f'<dl class="ops-tiles" aria-label="場域即時指標">{cards}</dl>')


@st.cache_resource(show_spinner="第一次啟動要訓練預測模型（約 2 分鐘），之後會讀快取…")
def get_pipe() -> PondPipeline:
    return PondPipeline.build()


try:
    pipe = get_pipe()
except FileNotFoundError:
    st.error("缺少魚塭回放資料。請依 JNC-AIoT 的 README 準備團隊授權的魚塭資料後再啟動。")
    st.stop()
idx = pipe.replay_index
ss = st.session_state
core_index = int(idx.get_loc(pd.Timestamp(DEMO_POINTS[CORE_DEMO])))
ss.setdefault("i", core_index)
ss.setdefault("log", [])   # 執行回饋紀錄


def switch_view(show_ops):
    if show_ops:
        st.query_params["view"] = "ops"
    elif "view" in st.query_params:
        del st.query_params["view"]


def start_core_demo():
    ss.pop("advance_replay", None)
    ss.i = core_index
    ss.demo = CORE_DEMO
    ss.fault_kind = NO_FAULT
    ss.replay_auto = False


run_llm = False
if not ops_mode:
    st.markdown("## IoT 大數據 × AI 決策・魚塭守門員")
    demo_actions = st.columns(2)
    run_llm = demo_actions[0].button("一鍵重跑 Ollama LLM", on_click=start_core_demo, type="primary")
    demo_actions[1].button("一鍵展示低溶氧預警", on_click=start_core_demo)
    device_panel = st.container()


def show_ollama_device():
    st.caption(f"Ollama 運算裝置　{model_device_status(DEMO_LLM_MODEL)}")


if hasattr(st, "fragment"):
    show_ollama_device = st.fragment(run_every=5)(show_ollama_device)

if ss.pop("advance_replay", False):
    ss.i = min(ss.i + 1, len(idx) - 1)

# ---------------- 側欄：回放器 ----------------
with st.sidebar:
    st.button("返回本機 Live Demo" if ops_mode else "開啟戰情室", on_click=switch_view, args=(not ops_mode,))
    st.markdown("### 01 IoT 感測・資料回放")
    st.caption("以銘祥魚塭（專家系統）歷史資料模擬即時感測；模組只看得到當下以前的資料。")
    def _jump():
        if ss.demo in DEMO_POINTS:
            ss.i = int(idx.get_loc(pd.Timestamp(DEMO_POINTS[ss.demo])))

    def _move(k: int):
        ss.i = min(max(ss.i + k, 0), len(idx) - 1)

    st.selectbox("跳到展示情境", ["（自選時間）"] + list(DEMO_POINTS), key="demo", on_change=_jump)
    st.slider("回放時間", 0, len(idx) - 1, key="i", help="7/15 之後為樣本外期間（預測模型沒看過）")
    c1, c2, c3 = st.columns(3)
    c1.button("◀ 前 1 h", on_click=_move, args=(-1,))
    c2.button("後 1 h ▶", on_click=_move, args=(1,))
    auto = c3.toggle("播放", key="replay_auto")
    st.markdown(f"**{idx[ss.i]:%Y/%m/%d %H:00}**")
    st.divider()
    st.markdown("### 注入故障（示範）")
    st.caption("在目前回放時間注入感測器或主機故障，看 AI 如何排除壞探頭、改走 Fallback。")
    fault_kind = st.selectbox("故障類型", [NO_FAULT] + list(FAULT_NAMES), key="fault_kind",
                              format_func=lambda k: FAULT_NAMES.get(k, k))
    probe_cols = [c for cols in C.PROBES.values() for c in cols]
    fault_col = st.selectbox("探頭", probe_cols, key="fault_col", disabled=fault_kind in (NO_FAULT, "offline"),
                             format_func=lambda c: c.replace(" 即時值", ""))
    fault_hours = st.slider("到目前為止已持續（小時）", 1, 24, 6, key="fault_hours",
                            disabled=fault_kind in (NO_FAULT, "spike"))
    p = pipe.params
    st.divider()
    st.markdown("### 決策參數（再學習結果）")
    st.caption(f"α＝{p['alpha']}（低溶氧機率超過就增氧）、β＝{p['beta']}（節能門檻）、"
               f"{'已驗證：DO 已低於門檻的增氧自動執行，只是預測會低仍需人工確認' if p.get('validated') else '未驗證：增氧決策一律人工確認'}")

ts = idx[ss.i]


@st.cache_resource(max_entries=8, show_spinner="注入故障，重新計算狀態、診斷與預測…")
def faulted(_pipe: PondPipeline, kind: str, col: str, end: pd.Timestamp, hours: int) -> PondPipeline:
    return _pipe.with_fault(kind, col, end, hours)


fault_notice = None
if fault_kind == NO_FAULT:
    view = pipe
else:
    view = faulted(pipe, fault_kind, fault_col, ts, 1 if fault_kind == "spike" else fault_hours)
    where = "主機" if fault_kind == "offline" else fault_col.replace(" 即時值", "")
    fault_notice = (f"示範模式：已在 {where} 注入「{FAULT_NAMES[fault_kind]}」"
                    f"（{view.fault['start']:%m/%d %H:00}–{ts:%m/%d %H:00}），以下結果都是注入後重新計算的。")
out = view.step(ts)
s, fc, decs = out["state"], out["forecast"], out["decisions"]
if ops_mode:
    show_ops_header(ts, s, fc)
if fault_notice:
    st.warning(fault_notice)

# ---------------- 標題與閉環 ----------------
if not ops_mode and ss.i == core_index and fault_kind == NO_FAULT:
    st.caption(f"低溶氧預警情境｜歷史資料即時計算｜{ts:%Y/%m/%d %H:%M}")

if run_llm:
    ss.pop("ollama_demo", None)
    order = next((d for d in decs if d["設備"] == "備用增氧機" and d["動作"] == "啟動"), None)
    if order is None or fc["now"] is None or fc["p_low"] is None:
        st.warning("此案例缺少低溶氧預警或備用增氧機工單，無法送出推論。")
    else:
        current_level = "尚未低於" if fc["now"] >= fc["threshold"] else "已低於"
        source = (
            f"當下融合溶氧：{fc['now']:.2f} mg/L，{current_level} {fc['threshold']:.1f} mg/L 的門檻\n"
            f"未來 6 小時內低於 {fc['threshold']:.1f} mg/L 的預測機率：{fc['p_low']:.0%}\n"
            f"工單執行模式：{order['執行模式']}\n"
            f"確認後的操作：{order['動作']}{order['設備']}（{order['時間']}，{order['幅度']}）"
        )
        with st.spinner(f"本機 Ollama 正在推論（{DEMO_LLM_MODEL}）…"):
            started = time.perf_counter()
            try:
                reply = ollama_generate(DEMO_LLM_MODEL, DEMO_LLM_INSTRUCTION + source, timeout=DEMO_LLM_TIMEOUT)
                answer = reply.get("response") if isinstance(reply, dict) else None
                if not isinstance(answer, str) or not answer.strip():
                    st.error("Ollama 回傳空白回答，請再試一次。")
                else:
                    ss.ollama_demo = ("WO-" + order["編號"], source, answer.strip(), time.perf_counter() - started)
            except HTTPError as exc:
                if exc.code == 404:
                    st.error(f"本機 Ollama 找不到 {DEMO_LLM_MODEL}，請確認載入的是展示用模型資料夾。")
                else:
                    st.error(f"Ollama 推論失敗（HTTP {exc.code}），請檢查 Ollama 啟動視窗再重試。")
            except TimeoutError:
                st.error(f"Ollama 等待超過 {DEMO_LLM_TIMEOUT:g} 秒。等模型載入完成後，可再按一次或先切回離線展示。")
            except OSError:
                st.error("無法連到本機 Ollama。請確認服務已啟動，再按一次重跑。")
            except ValueError:
                st.error("Ollama 回傳的資料無法讀取，請稍後再試。")

if not ops_mode:
    with device_panel:
        show_ollama_device()

if not ops_mode and ss.i == core_index and fault_kind == NO_FAULT and "ollama_demo" in ss:
    work_order, source, answer, elapsed = ss.ollama_demo
    with st.container(border=True):
        st.subheader("Ollama 現場回答")
        st.caption(f"{DEMO_LLM_MODEL}｜{work_order}｜本次推論 {elapsed:.1f} 秒")
        st.write(DEMO_LLM_QUESTION)
        before, after = st.columns(2)
        before.markdown("**模型輸入：預警與工單欄位**")
        before.text(source)
        after.markdown("**模型回答（展示用）**")
        after.text(answer)
        if not number_guard(answer, source):
            st.warning("模型回答出現原工單沒有的數字。請以原始工單為準。")
        elif "先確認" not in answer and "人工確認" not in answer:
            st.warning("模型回答未提到人工確認。請以原始工單為準。")

if not ops_mode:
    cols = st.columns(5)
    stage_txt = [
        f"{len(view.df.columns) - 1} 個欄位<br>主機{'斷線' if s['offline'] else '連線中'}",
        f"清洗、歷史基準<br>可用 DO 探頭 {s['probes_used']['DO']}/3",
        f"{s['light_text']}<br>{len([d for d in out['diagnoses'] if d['confidence'] >= C.ALARM_MIN_CONF and d['type'] != 'water_event'])} 項設備異常",
        f"{len(decs)} 筆決策<br>{sum(d['執行模式'] != '自動執行' for d in decs)} 筆待人工／Fallback",
        f"{len(ss.log)} 筆執行紀錄<br>回測驗證成效",
    ]
    for c, (name, color), txt in zip(cols, STAGES, stage_txt):
        c.markdown(f"<div style='background:{color};color:white;border-radius:10px;padding:10px 12px;"
                   f"min-height:92px'><b>{name}</b><br><span style='font-size:0.85em'>{txt}</span></div>",
                   unsafe_allow_html=True)

    st.write("")
    q = st.columns(3)
    for c, (k, v), n in zip(q, out["answers"].items(), ["01", "02", "03"]):
        c.markdown(f"<div style='border:1px solid #ddd;border-radius:10px;padding:10px 14px;min-height:96px'>"
                   f"<span style='color:#888'>{n}</span> <b>{k}</b><br>{v}</div>", unsafe_allow_html=True)

details = ["決策與工單", "狀態辨識", "異常診斷", "趨勢預測", "執行回饋", "成效驗證"]
if ops_mode:
    ops_tab, *tab = st.tabs(["戰情室總覽", *details])
    with ops_tab:
        trend, overview = st.columns([2, 1])
        with trend.container(border=True):
            st.markdown("#### 溶氧趨勢與預測")
            st.plotly_chart(do_trend(view.frame, view.df, ts, fc, hours=24, show_reference=False),
                            width="stretch", key="ops_do_trend")
        with overview.container(border=True):
            st.markdown("#### 預警與異常")
            st.write(f"{s['light_text']} · {s['probes_used']['DO']}/{len(C.PROBES['DO'])} 支 DO 探頭納入融合")
            if s["offline"]:
                st.error("感測主機斷線，請查看 Fallback 備援決策。")
            elif fc["p_low"] is not None and fc["p_low"] > pipe.params["alpha"]:
                st.warning("低氧機率已達增氧建議的預警條件。")
            for diagnosis in out["diagnoses"]:
                if diagnosis["confidence"] >= C.ALARM_MIN_CONF and diagnosis["type"] != "offline":
                    st.write(f"{diagnosis['target']} · {diagnosis['cause']}")
            st.markdown("#### 當前決策")
            for decision in decs:
                st.write(f"P{decision['優先級']} · {decision['設備']} → {decision['動作']}（{decision['執行模式']}）")
            st.caption(f"本次回放累計 {len(ss.log)} 筆執行紀錄。請在「決策與工單」操作，並在「執行回饋」查看結果。")
else:
    tab = st.tabs(details)


# ---------------- 決策與工單 ----------------
with tab[0]:
    st.markdown("#### 標準決策資料")
    for d in decs:
        color = MODE_COLOR[d["執行模式"]]
        with st.container(border=True):
            h1, h2 = st.columns([5, 2])
            h1.markdown(f"**P{d['優先級']}｜{d['類別']}｜{d['設備']} → {d['動作']}**　"
                        f"<span style='background:{color};color:white;border-radius:6px;padding:2px 8px'>"
                        f"{d['執行模式']}</span>", unsafe_allow_html=True)
            key = f"{d['編號']}"
            done = {r["編號"] for r in ss.log}
            if key in done:
                h2.success("已處理")
            elif d["執行模式"] == "人工確認":
                b1, b2 = h2.columns(2)
                if b1.button("核准", key="ok" + key):
                    ss.log.append({"編號": key, "時間": ts, "設備": d["設備"], "動作": d["動作"], "結果": "核准執行",
                                   "執行模式": d["執行模式"]})
                    st.rerun()
                if b2.button("駁回", key="no" + key):
                    ss.log.append({"編號": key, "時間": ts, "設備": d["設備"], "動作": d["動作"], "結果": "駁回",
                                   "執行模式": d["執行模式"]})
                    st.rerun()
            elif h2.button("送 SCADA 執行", key="run" + key):
                ss.log.append({"編號": key, "時間": ts, "設備": d["設備"], "動作": d["動作"],
                               "結果": "自動執行" if d["執行模式"] == "自動執行" else "PLC 安全規則",
                               "執行模式": d["執行模式"]})
                st.rerun()
            nine = {k: d[k] for k in ["設備", "動作", "時間", "幅度", "理由", "預期效果", "風險", "人工確認", "Fallback"]}
            st.dataframe(pd.DataFrame([nine]), hide_index=True, width="stretch")
    st.markdown("#### 管理優先：工單、派工、備品與能耗")
    if out["work_orders"]:
        wo = pd.DataFrame(out["work_orders"]).drop(columns=["說明"])
        st.dataframe(wo, hide_index=True, width="stretch")
        with st.expander("工單說明"):
            for w in out["work_orders"]:
                st.markdown(f"- **{w['工單編號']}** {w['說明']}")
    else:
        st.info("目前沒有需要人工處理的工單。")

# ---------------- 狀態辨識 ----------------
with tab[1]:
    a, b, c, d_ = st.columns(4)
    a.markdown(f"<div style='font-size:2.2em;color:{LIGHT_COLOR[s['light']]}'>● {s['light_text']}</div>",
               unsafe_allow_html=True)
    b.metric("WQI 水質指數", s["wqi"])
    c.metric("融合 DO（mg/L）", s["values"]["DO"])
    d_.metric("增氧機", "運轉" if s["aerator_on"] else "停機", f"{s['power_w']} W" if s["power_w"] else None,
              delta_color="off")
    st.caption("融合值＝可信度 ≥ 50 的探頭取中位數；WQI＝DO 50%、pH 20%、水溫 15%、ORP 15% 子指標加權。"
               "流程圖的 GI 意義待企業確認（Q2），暫以「設備健康度」＝探頭平均可信度呈現。")
    v = s["values"]
    st.dataframe(pd.DataFrame([{"pH": v["pH"], "ORP（mV）": v["ORP"], "SC": v["SC"], "水溫（°C）": v["temp"],
                                "設備健康度": s["device_health"]}]), hide_index=True)
    env = s.get("environment") or {}
    st.markdown("#### 環境（OA4 氣象站）")
    st.dataframe(pd.DataFrame([{"氣溫（°C）": env.get("氣溫"), "濕度（%）": env.get("濕度"),
                                "氣壓（hPa）": env.get("氣壓"), "熱指數": env.get("熱指數")}]), hide_index=True)
    st.caption("氣象站凍結或讀到 0 時顯示空白，也不會進入預測（9/14 起氣象站凍結）。氣溫與水溫差、氣壓變化、濕度是溶氧預測的特徵。")
    st.markdown("#### 感測器可信度（0–100）")
    tr = pd.Series(s["sensor_trust"]).dropna()
    fig = go.Figure(go.Bar(x=tr.values, y=[k.replace(" 即時值", "") for k in tr.index], orientation="h",
                           marker_color=["#1f9d6b" if x >= 80 else "#e0a800" if x >= 50 else "#d64545" for x in tr.values]))
    fig.update_layout(height=420, margin=dict(l=10, r=10, t=10, b=10), xaxis_range=[0, 100])
    st.plotly_chart(fig, width="stretch")

# ---------------- 異常診斷 ----------------
with tab[2]:
    diags = out["diagnoses"]
    if not diags:
        st.success("這一小時沒有異常。")
    for d in sorted(diags, key=lambda d: -d["confidence"]):
        lvl = "error" if d["confidence"] >= 0.8 else "warning" if d["confidence"] >= C.ALARM_MIN_CONF else "info"
        getattr(st, lvl)(f"**{d['target']}｜{d['type']}**（診斷可信度 {d['confidence']:.2f}，已持續 {d['duration_h']} 小時）\n\n"
                         f"可能原因：{d['cause']}\n\n判斷證據：{'；'.join(d['evidence'])}")
    st.caption(f"可信度 < {C.ALARM_MIN_CONF} 只當資料品質提示、不派工。")

# ---------------- 趨勢預測 ----------------
with tab[3]:
    a, b, c = st.columns(3)
    a.metric("6 小時內低溶氧機率", f"{fc['p_low']:.0%}" if fc["p_low"] is not None else "—")
    b.metric("預計超標時間", "已低於門檻" if fc["hours_to_threshold"] == 0 else
             (f"{fc['hours_to_threshold']} 小時後" if fc["hours_to_threshold"] else "6 小時內不會"))
    worst = fc.get("fail_target")
    c.metric("探頭故障機率（最高）", f"{fc['fail_prob']:.0%}" if fc.get("fail_prob") is not None else "—",
             worst.replace(" 即時值", "") if worst else None, delta_color="off")
    aer, risk = fc.get("aerator") or {}, fc.get("ops_risk") or {}
    d1, d2, d3 = st.columns(3)
    d1.metric("增氧機 48 h 內故障機率", f"{aer['fail_prob']:.0%}" if aer.get("fail_prob") is not None else "—",
              f"{aer['slope_w_per_day']:+.1f} W／天" if aer.get("slope_w_per_day") is not None else None,
              delta_color="off")
    has_loss = bool(risk) and risk.get("expected_loss") is not None
    d2.metric("營運風險（6 h）", risk.get("level", "—"),
              f"預期損失約 {risk['expected_loss']} 元" if has_loss else risk.get("note"), delta_color="off")
    d3.metric("期望低溶氧／危急時數（6 h）",
              f"{risk['expected_low_h']}／{risk['expected_crit_h']} h" if has_loss else "—")
    if aer.get("evidence"):
        st.caption("增氧機：" + aer["evidence"] + "。營運風險＝" + "＋".join(f"{k} {v} 元" for k, v in risk.get("breakdown", {}).items())
                   + "（單價為估計值，見 common/config.py）")
    st.plotly_chart(do_trend(view.frame, view.df, ts, fc), width="stretch", key="forecast_do_trend")
    rul = pd.DataFrame(fc["probe_rul"]).T
    rul.index = [i.replace(" 即時值", "") for i in rul.index]
    st.markdown("#### 預測維護：探頭剩餘可用時間")
    st.dataframe(rul.rename(columns={"rul_h": "剩餘可用時間（h）", "slope_per_day": "偏離速度（每天）",
                                     "fail_prob": "48 h 內故障機率"}), width="stretch")

# ---------------- 執行回饋 ----------------
with tab[4]:
    st.markdown("AI 提出決策 → SCADA 呈現、告警與管理流程 → PLC 保留安全連鎖與緊急控制。"
                "低風險且已驗證：自動執行；高風險：人工確認；系統失效：Fallback 安全規則。")
    if ss.log:
        log = pd.DataFrame(ss.log)
        eff, dec_ = pipe.params["aerator_effect"], pipe.params["effect_decay"]
        gain3 = eff * sum(dec_ ** k for k in range(3))
        hist_, sim_ = [], []
        for r in log.itertuples():
            t0 = pd.Timestamp(r.時間)
            d0 = view.frame["DO"].get(t0)
            d3 = view.frame["DO"].get(t0 + pd.Timedelta(hours=3))
            ok = pd.notna(d0) and pd.notna(d3)
            hist_.append(f"{d0:.2f} → {d3:.2f}" if ok else "—")
            boost = gain3 if ("增氧機" in r.設備 and r.動作 == "啟動" and r.結果 != "駁回") else 0.0
            sim_.append(f"{d0:.2f} → {d3 + boost:.2f}" if ok else "—")
        log["DO 3 h 後：歷史實際（當時未採取）"] = hist_
        log["DO 3 h 後：模擬執行後"] = sim_
        st.dataframe(log, hide_index=True, width="stretch")
        st.caption(f"模擬執行後＝歷史實際＋增氧機效果（{eff} mg/L/h，衰減 {dec_}，見 backtest/effect.py）。")
        if st.button("清除紀錄"):
            ss.log = []
            st.rerun()
    else:
        st.info("在「決策與工單」核准或送出決策後，執行結果會回傳到這裡。")

# ---------------- 成效驗證 ----------------
with tab[5]:
    rep = ROOT / "backtest" / "report.md"
    if rep.exists():
        text = rep.read_text(encoding="utf-8")
        head = text.split("## 1.")[0]
        st.markdown(head)
        for name, cap in [("tradeoff.png", "用電與低溶氧的取捨"), ("closed_loop_example.png", "閉環範例"),
                          ("sensor_trust.png", "探頭可信度")]:
            img = ROOT / "backtest" / "figures" / name
            if img.exists():
                st.image(str(img), caption=cap)
        st.caption("完整報告：backtest/report.md（由 scripts/run_backtest.py 產生）")
    else:
        st.warning("尚未產生報告：請執行 .venv/bin/python scripts/run_backtest.py")

if auto and ss.i < len(idx) - 1:
    time.sleep(1.0)
    ss.advance_replay = True
    st.rerun()
