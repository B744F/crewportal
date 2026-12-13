# FlightDeck Crew Portal v8.3.11 部署

## 部署內容

1. 將 repository 的網站檔案部署至 GitHub Pages。
2. 將 `cloudflare-worker.js` 部署至 `flightdeck-api` Worker。
3. 綁定 Cloudflare D1 `crewportal-visitor-stats`（binding：`CREWPORTAL_VISITOR_STATS`），並套用 `migrations/0001_visitor_stats.sql`。
4. 保留 Cloudflare secrets：`TDX_CLIENT_ID`、`TDX_CLIENT_SECRET`。
5. 不要把 TDX secrets 寫入 repository 或前端 JavaScript。
6. B744 AI 使用獨立 D1 binding `B744AI_DB` 與 Workers AI binding `AI`。
7. B744 AI 採未公開連結直接使用，不設定共用存取碼；上線前必須完成私有手冊索引匯入，任何手冊全文都不得提交到 repository。

## 上線驗證

確認 `/api/health` 回傳：

```json
{
  "portalVersion": "v8.3.11",
  "workerVersion": "2.8.102",
  "timetableParser": "structured-official"
}
```

B744 AI 狀態使用 `/api/b744ai/status`；完成私有索引匯入後，應回傳 `accessMode: "unlisted-link"`、`manualCount: 5` 及 `setupRequired: false`。正式匯入手冊前先套用 `migrations/0002_b744ai.sql`，再用 `scripts/import_b744ai_manuals.py` 於 repository 外產生暫存匯入檔。

D-ATIS 來源規則：美國地區（含阿拉斯加、夏威夷與美國海外地區）使用 ATIS.info API；RJAA 使用 CoffeeTeaOrMe 公開 API；RCTP 與其他全球機場使用 ATIS.guru。`/api/atis?airport=XXXX` 會回傳來源、資料時間與 90 分鐘 freshness 狀態，stale 或無法確認時不得視為目前有效 ATIS。

訪客統計使用 `/api/visit` 記錄首頁造訪的國家層級計數，統計頁使用 `/api/visitor-stats`；不儲存 IP 位址。

航班登機門查詢使用 `/api/flight-gate?airport=RCTP&flight=CI100`，支援 RCTP、RCSS、RCMQ、RCKH；RCTP 主要使用桃園機場官方 `a_flight_v4.txt` 即時檔，ADIP 與排程專用 TDX Airport FIDS 依序備援，快照只發布通過今日／次日日期、筆數及登機門覆蓋驗證的資料。所有官方來源失敗時，排程必須保留最後驗證快照並以失敗結束。RCSS 不再由使用者查詢直接觸發 TDX Airport FIDS。若抵達機門未公布，會以同航空公司、同往返航線、抵達後短時間內唯一對應的官方出發機門標示為「推定」。即時來源的航班號會保留完整數字，不會將 CI602 誤解析為 CI2；同日已確認的登機門也不會因即時來源短暫空值而退回「未定」。

貨機坪查詢使用 `/api/cargo-stand?flight=5X61`，由 Worker 取得 TPE GOSS 公開地面作業資料，只接受今日且落在 RCTP 貨機坪 501–525 的停機位；前端在 RCTP GATE INFO 中將貨機坪與客機登機門分開顯示，並在「抵達 ARRIVAL／出發 DEPARTURE」後方以較小的藍色文字顯示貨機註冊號。

驗證車站：`A1`、`A3`、`A8`、`A12`、`A13`、`A21`、`A22`。

每個 `/api/mrt?station=...&debug=1` 回應都必須使用官方時刻表。主要來源為桃捷官方各站時刻表快照，桃捷官方即時頁面與 TDX `StationTimeTable` 依序作官方備援；TDX LiveBoard 已停用，不得取代官方時刻表，也不得在資料缺失時補造班次。

高鐵查詢使用 `/api/hsr?station=1020`，主要讀取由每日工作流程 POST 台灣高鐵官方時刻表查詢 `https://www.thsrc.com.tw/TimeTable/Search` 產生的當日快照；若快照暫時失效，先直接查詢台灣高鐵官方網站，再使用 TDX `Rail/THSR/DailyTimetable/Today` 備援。前端只顯示官方每日資料中尚未開出的最近 2 班，點選車次時展開同一筆資料的停靠站，不使用估算或虛構班次。

`.github/workflows/update-hsr-timetable.yml` 在台北時間 12:05、18:05、23:05、00:05、01:05、02:05、03:05 重試抓取台灣高鐵官方班表與桃捷官方各站時刻表頁面，驗證日期、車次與時刻後更新 `data/hsr-timetable.json`、`data/mrt-timetable.json`；任一來源失敗時仍會先發布另一個成功快照，推送前會同步最新 `main` 並自動重試。Worker 平常讀取當日快照，高鐵快照過期時直接查詢台灣高鐵官方網站，最後才使用 TDX 備援。

`/api/health` 的 `mrtSnapshot.status` 應為 `current`；若為 `stale` 或 `unavailable`，表示快照監控已偵測到問題，但使用者查詢仍會優先回退桃捷官方即時頁面，再以 TDX 作最後備援。

完整結果請見 [MRT_TEST_REPORT.md](MRT_TEST_REPORT.md)。
