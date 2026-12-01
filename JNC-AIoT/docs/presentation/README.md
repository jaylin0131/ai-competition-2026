# 簡報與動畫原始檔

依 [video-script-3min.md](../video-script-3min.md) 製作；四項評分標準只作為製作參考，不放進畫面。

| 項目 | 線上版（Claude Artifact，僅擁有者可開，分享請用頁面右上 Share） | 本資料夾 |
|---|---|---|
| 簡報（13 頁） | https://claude.ai/artifact/Sf8hhDDvxNEtWs4qCK4bWZ | `deck/`：`deck.json`（頁序）、`deck.css`（共用樣式）、`slides/*.html`（每頁一個，`<aside>` 是講者備忘稿） |
| 成片（2:56，1080p 30 fps，動畫＋旁白） | — | `video/aiot-3min-video.mp4`；由 `narration/build.py` 合成 |
| 動畫（2:56，字幕＋配樂，無配音） | https://claude.ai/artifact/3EeLP4goWwcxn25JVfscDE | `animation/`：`scenes.json`（分段與秒數）、`shared.js`、`base.css`、`scene-*.js`（每段一個）、`score.js`（配樂） |

- 這裡的檔案是 2026-11-30 的快照，供備份與檢視；修改請在線上版改，改完再更新這裡。
- 簡報可在線上版下載成 PPTX 或 PDF；動畫可用線上版的 Export 存成 MP4，再用剪輯軟體配上旁白。
- 動畫中的溶氧預測曲線是示意圖；所有數字依 11/26 定案版本（D9），七場域發現取自 `notes/eda/`。
