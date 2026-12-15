# 銘祥 AIoT 魚塭運維戰情室

戰情室展示融合溶氧、探頭可信度、未來 1–6 小時風險與九欄標準決策。依序切換夜間低氧、DO3 探頭失效、感測主機斷線與正常巡檢，可查看各情境的預警和維護工單。

## 開啟與操作

下載或複製這個儲存庫。在本機用 Chrome 或 Edge 開啟 `JNC-AIoT/ops-demo/index.html`，即可離線展示。查看任一待確認工單後，可模擬核准或駁回、登錄模擬執行回饋，並匯出目前情境的標準決策 JSON。瀏覽器允許本機儲存時，重新整理後會保留操作紀錄。

## 資料與程式

| 檔案 | 用途 |
| --- | --- |
| `index.html`、`styles.css`、`app.js` | 靜態介面、Canvas 趨勢圖、工單操作與 JSON 匯出 |
| `demo-data.js` | 已產生的合成情境與分析結果，可直接離線載入 |
| `build_demo.py` | 產生合成讀值、注入展示故障，並透過上層專案的 Python 模組重算展示資料 |
| `pond-aerial.png` | AI 生成的魚塭示意封面 |

系統流程請見[魚塭運維戰情室架構圖](../docs/architecture-flow.png)。成效驗證頁引用[原專案的魚塭回測報告](../backtest/report.md)。工單與設備操作一律為模擬。

## 重建展示情境

進入 `JNC-AIoT`，在已安裝專案 `requirements.txt` 的 Python 環境執行下列指令。

```sh
python -B ops-demo/build_demo.py
```

腳本直接使用上層的 `common/`、`state/`、`diagnose/`、`forecast/` 與 `decide/`，建立可重現的合成資料並更新 `ops-demo/demo-data.js`。分析模組依環境選擇可用的梯度提升模型。不同模型實作或套件版本可能產生略有差異的數值。
