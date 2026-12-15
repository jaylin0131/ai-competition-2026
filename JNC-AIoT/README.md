# JNC-AIoT
AIoT 預測維護與異常診斷（2026 全國 AI 專題創意競賽・企業命題類 AI 應用組・銘祥科技）

用銘祥科技提供的 7 個場域感測資料，以 AI 回答「現在發生什麼事、接下來可能發生什麼事、現在應該採取什麼行動」，並依企業的「標準決策資料」格式輸出可執行的決策。本作品只做 AI 分析與決策，不自建硬體。

- 報名截止 **2026/12/01 23:59:59**（隊內目標 11/28）｜初賽 12/11｜決賽 12/19（臺南大學中山館）
- 接手對話或新成員請先讀 [HANDOFF.md](HANDOFF.md)

## 文件

- [交接文件（繼承對話用）](HANDOFF.md)
- [進度紀錄](docs/progress.md)｜[執行甘特圖](schedule/gantt.html)（[Mermaid 版](schedule/gantt.md)）
- [團隊分工](docs/team.md)
- [系統架構與模組介面](docs/architecture.md)
- [資料字典](docs/data-dictionary.md)（自動產生）
- [成效驗證報告](backtest/report.md)（自動產生）
- [待決定與待確認事項](docs/decisions-pending.md)
- [說明書用稿（依指導老師建議修正）](docs/proposal-draft.md)｜[展示與備援錄影腳本](docs/demo-script.md)
- [企業規格對照檢查（82a4e31）](docs/spec-compliance-82a4e31.md)：I1–I11 待處理問題
- [AI 分析與 6 人分工規劃 v2](docs/銘祥科技命題_AI分析與6人分工規劃_v2.pdf)（目前版本；人力與時程以 decisions-pending D1 與 tasks.csv 為準）｜[v1 舊版](docs/舊版/銘祥科技命題_6人分工規劃_v1.pdf)（含硬體，已取代）

## 戰情室技術架構

儲存庫內的 [戰情室網站與操作說明](ops-demo/README.md) 位於 `ops-demo/`。下載儲存庫後，在本機開啟 `JNC-AIoT/ops-demo/index.html` 即可離線展示。老師交付版對應的目錄名稱為 `jnc-aiot-ops/`。

戰情室採用 **Python 預先運算與靜態網頁離線展示** 的架構。`build_demo.py` 重用原專案 `engine/` 的魚塭分析模組，將正常巡檢、夜間低氧、DO3 探頭失效及感測主機斷線的分析輸出寫入 `demo-data.js`。展示時，瀏覽器直接載入已產生的情境。Python 僅在重新產生情境時使用。

![戰情室架構流程：合成感測資料經 Python 分析與決策後，交由瀏覽器展示、記錄模擬回饋與匯出 JSON。](docs/architecture-flow.png)

<details>
<summary>Mermaid 流程圖原始碼</summary>

```mermaid
flowchart TD
    A["合成感測資料<br/>正常、夜間低氧、探頭失效、主機斷線"]
    B["Python 分析<br/>狀態辨識、異常診斷、溶氧預測"]
    C["決策引擎<br/>九欄標準決策與工單"]
    D["展示資料<br/>demo-data.js"]
    E["瀏覽器戰情室<br/>HTML、CSS、JavaScript、Canvas"]
    F["模擬核准與執行回饋<br/>localStorage"]
    G["匯出決策 JSON"]
    A --> B --> C --> D --> E
    E --> F
    E --> G
```

</details>

| 層級 | 技術與用途 |
| --- | --- |
| 資料與分析 | 使用 NumPy、pandas 產生合成讀值，重用三探頭可信度檢查、異常診斷與梯度提升模型，預測未來 1–6 小時的溶氧。 |
| 決策與工單 | 依融合溶氧、預測風險與設備狀態產出九欄標準決策。預測性增氧進入人工確認流程，主機斷線時顯示備援建議。 |
| 展示與紀錄 | 前端用 Canvas 繪製趨勢圖，切換情境時同步更新指標、預警與工單。瀏覽器透過 `localStorage` 保留模擬核准與回饋，並可下載當前情境的決策 JSON。 |

## 資料夾

```
JNC-AIoT/
├── HANDOFF.md            交接文件：背景、決定、現況、下一步
├── data/
│   ├── raw/              企業原始 CSV（UTF-16，勿修改）＋ SOURCES.md
│   └── processed/        整理後 UTF-8 CSV（<site>.csv）＋ sites.json
├── common/load_jnc.py    全隊共用讀檔：load("pond")、SITES、hourly()
├── state/                P3 狀態辨識
├── diagnose/             P4 異常診斷
├── forecast/             P5 趨勢預測
├── decide/               P6 決策引擎
├── backtest/             P6＋P5 成效驗證
├── app/                  P2 Streamlit 平台
├── tests/
├── notes/eda/            資料初探（每個資料集 1 頁）
├── notes/meetings/       週會紀錄
├── schedule/             tasks.csv（由網站每天自動匯出，勿手改）、gantt.html、gantt.md
├── scripts/              prepare_data.py、build_gantt.py、build_plan_pdf_v*.py
└── docs/                 架構、資料字典、進度、待決事項、規劃 PDF
```

## 常用指令（在本資料夾執行）

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
```

平台（回放 demo）：

```bash
.venv/bin/streamlit run app/streamlit_app.py
```

成效驗證報告（產生 backtest/report.md 與 decide/params.json）：

```bash
.venv/bin/python scripts/run_backtest.py
```

測試：

```bash
.venv/bin/python -m pytest tests -q
```

```bash
python3 scripts/prepare_data.py
```

```bash
python3 scripts/build_gantt.py
```

讀資料：

```python
from common.load_jnc import load, SITES
df = load("pond")   # pond / river / goat / yucheng_north / yucheng1 / northeast / construction
```

更新進度：到團隊時程網站 https://ai-competition-schedule.jaylego0810.workers.dev/ 勾選完成、修改或新增任務；`schedule/tasks.csv` 與甘特圖每天自動同步。

## 參考來源

- 企業命題頁（含 7 個 CSV）：https://phpweb4.nutn.edu.tw/ilt/wordpress/?page_id=4359
- 競賽總覽：https://phpweb4.nutn.edu.tw/ilt/wordpress/?page_id=4308
- 參賽攻略手冊：`../2026全國AI專題創意競賽_參賽攻略手冊.pdf`
- 主辦聯絡：aittc.nutn@gmail.com、06-2130019
