# 旁白錄音與合成

- `recordings/`：旁白原始錄音（seg01、seg02、seg03 各一段，seg04-08＝第 4–8 段連續錄）。
- `build.py`：依 [video-script-3min.md](../../video-script-3min.md) 的段落秒數排好旁白、放大音量到 −16 LUFS，產生 `narration.wav`；加上動畫匯出的 MP4 會再合成 `final.mp4`（講話時配樂自動壓低）。

```bash
python3 build.py                     # 只產生旁白音軌
python3 build.py ~/Downloads/動畫.mp4  # 合成最終影片
```

每段整段放入、保留原本的停頓（`PIECES`），位置以最小平方法對齊各句字幕起點，再延後 `VOICE_DELAY` 秒；每段用固定增益調到 `VOICE_LUFS`。切點依停頓與 whisper.cpp 辨識結果決定，重錄某段要重新量切點。
