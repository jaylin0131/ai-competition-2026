# 旁白錄音與合成

- `recordings/`：旁白原始錄音（seg01＝第 1 段、seg03＝第 3 段、seg04-08＝第 4–8 段連續錄）。第 2 段尚未錄。
- `build.py`：依 [video-script-3min.md](../../video-script-3min.md) 的段落秒數排好旁白、放大音量到 −16 LUFS，產生 `narration.wav`；加上動畫匯出的 MP4 會再合成 `final.mp4`（講話時配樂自動壓低）。

```bash
python3 build.py                     # 只產生旁白音軌
python3 build.py ~/Downloads/動畫.mp4  # 合成最終影片
```

段落切點是依錄音的停頓判斷（`PIECES`），未經逐字比對；第 3 段之後如果重錄，要重新量切點。
