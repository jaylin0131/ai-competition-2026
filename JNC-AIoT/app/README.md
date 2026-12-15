# app/（P2）

Streamlit 平台提供資料回放、五階段閉環、決策與工單、狀態辨識、異常診斷、趨勢預測、執行回饋與成效驗證。

```bash
.venv/bin/streamlit run app/streamlit_app.py
```

第一次啟動會訓練預測模型，之後讀取本機 `.cache/`。側欄「跳到展示情境」包含預設回放時間點。

## 決賽 Live Demo 和戰情室

1. 依 [JNC-AIoT 專案說明](../README.md) 準備團隊授權的魚塭資料與 Python 虛擬環境。在 `JNC-AIoT` 目錄的虛擬環境執行 `python -m pip install -r app/requirements-live.txt`。
2. 如需現場生成工單解說，事先在本機 Ollama 準備 `granite4:micro`。Windows 可執行 `app/start_live_demo.cmd`，其他平台在 `JNC-AIoT` 目錄執行 `python app/start_live_demo.py`。
3. 保持啟動視窗開啟。打開 `app/finals_demo.html` 選「開啟本機 Live Demo」或「開啟戰情室」。預設服務位於 `http://127.0.0.1:8501/`。

Live Demo 會用既有 Python 模組重算回放與注入故障後的狀態、診斷、預測和工單。可從側欄在兩個畫面之間切換並保留回放狀態。按「一鍵重跑 Ollama LLM」會在本機生成繁體中文工單解說，並檢查回答中的數字與人工確認提醒。工單核准與執行回饋在原有分頁操作，執行結果為模擬。

啟動器會重用已在 `127.0.0.1:11434` 運作的 Ollama，或試著以已安裝的 Ollama 啟動。可透過 `JNC_OLLAMA_PORT` 與 `JNC_DEMO_LIVE_PORT` 指定本機連接埠。若使用自訂 Live 連接埠，請以啟動視窗顯示的網址為準，在網址後加上 `?view=ops` 可直接開啟戰情室。模型、企業資料、可攜執行環境與決賽影片由團隊另行保管。
