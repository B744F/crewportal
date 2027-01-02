# FlightDeck Crew Portal v8.3.14

正式版 FlightDeck Crew Portal。Airport MRT 優先使用桃捷官方各站時刻表快照，桃捷官方即時頁面與 TDX `StationTimeTable` 依序作備援；Airport MRT 卡片下方整合台灣高鐵每日車班，優先讀取台灣高鐵官方時刻表快照，官方即時查詢與 TDX `Rail/THSR/DailyTimetable/Today` 依序作備援，顯示所選車站北上／南下最近 2 班及停靠站。

D-ATIS 依 ICAO 機場代碼分流：美國地區（含阿拉斯加、夏威夷與美國海外地區）使用 ATIS.info API；RJAA 使用 CoffeeTeaOrMe 公開 API；RCTP 與其他全球機場使用 ATIS.guru。Worker 會回傳來源、資料時間及 90 分鐘 freshness 狀態，stale 或無法確認時不得視為目前有效 ATIS。

## 版本

- Portal Version：v8.3.14
- Worker Version：2.8.103
- Timetable Parser：`structured-official`

## 本版重點

- 桃園客機登機門以機場官方 `a_flight_v4.txt` 即時資料為主要來源，ADIP 與排程專用 TDX Airport FIDS 依序備援。
- 桃園貨機坪查詢會在「抵達 ARRIVAL／出發 DEPARTURE」後方以藍色顯示飛機註冊號，並保留貨機機型與 501–525 貨機坪資訊。
- 航班更新排程在所有官方來源失敗時會保留最後驗證快照並明確失敗，避免舊資料被誤報為成功更新。
- 新增獨立的 `/b744ai/` B747-400F 組員決策支援介面；Crew Portal 首頁尚未建立入口按鈕。
- B744 AI 以未公開連結直接使用，不設組員共用存取碼；手冊索引仍只存放在私有 D1，不提供全文下載。
- AI每日到達保護上限或服務不可用時，自動降級為只顯示受控文件來源，不產生付費用量，也不自行推測答案。
- 網頁版 B744 AI 不包含 iOS App 的 ATC 即時航空管制轉錄功能。
- AI 工具區塊以 Meta Muse 取代 Kimi K3，連結至 `https://muse.ai/`。
- Visitor Geography 新增「造訪次數」與「造訪時間」排序按鈕，可快速查看造訪最多及最近造訪的國家。
- 修正手機版高鐵車次時間與車次文字重疊，並改用去背後的台灣高鐵 Logo；北上／南下標題補上前往南港／左營方向。
- 修正手機版 AIRPORT MRT 與 TAIWAN HSR 車站下拉選單箭頭顏色，改用符合深色背景的淺藍／高鐵橘色箭頭。
- 高鐵車次展開時只顯示所選車站之後的停靠站，不再列出已經通過的站點；車次旁 stops 數量同步更新。
- 高鐵官方班表由 GitHub Actions 在台北時間 23:05 至 03:05 的午夜窗口重試更新；快照暫時過期時，Worker 會直接查詢台灣高鐵官方網站，再以 TDX 作最後備援。
- 機捷官方快照更新新增台北時間 12:05、18:05 安全時段；`/api/health` 會回報快照日期、新鮮度與過期警告。
- 機捷快照請求採用 5 分鐘分段快取版本，降低 GitHub Raw 舊邊緣快取延遲反映新快照的機率。
- 機捷快照改用 GitHub 原始檔入口，避免固定 `raw.githubusercontent.com` 分支網址在部分節點持續提供舊快照。
- Airport MRT 改為解析桃捷官方各站時刻表頁面；Worker 以同一官方頁面作即時備援，TDX `StationTimeTable` 為最後備援。
- AIRPORT MRT 卡片下方新增 TAIWAN HSR；預設高鐵桃園站，可切換 12 個高鐵車站，顯示北上／南下最近 2 班，點選車次展開停靠站。

- A1 僅顯示官方資料中的中壢方向；台北方向無有效班次時顯示 `—`。
- A22 僅顯示官方資料中的台北方向；中壢方向無有效班次時顯示 `—`。
- A2–A21 依官方結構化欄位顯示所有有效方向，並分開普通車與直達車。
- 時刻表欄位只顯示 `HH:mm` 或 `—`，移除排程備援與估算班次。
- 「生活 / 工具」新增 Watched Earth，連結至 `https://www.watched.earth/`，可查詢衛星過境及公開衛星影像。
- 「生活 / 工具」提供 `PSX NAV DATA`，下方顯示 AIRAC 2613 生效日 `Cycle Effective 24-Dec-26`，按下後直接下載 Google Drive 的 `AIRAC.zip`。
- 公開航班查詢不再觸發 TDX Airport FIDS；TDX FIDS 僅保留給排程備援，避免使用者數增加時放大 API 用量。
- 登機門查詢信任 Worker 已完成今日資料篩選，避免瀏覽器日期格式差異將有效航班誤判為查無資料。
- 登機門查詢延長官方資料等待時間，並將航班資料逾時正確顯示為暫時無法取得，不再誤報為查無航班。
- 登機門與貨機坪查詢改為先顯示已完成的來源結果，官方即時更新於背景執行，避免慢來源阻塞畫面。
- 貨機查詢在貨機坪資料完成前，不再先顯示客機來源的「未定」中間狀態。
- SYSTEM STATUS 新增 Visitor Geography 連結，顯示各國旗幟、國家名稱與累計造訪次數。
- 不存在航班或官方來源逾時時，查詢會在總時限後明確結束，不會無限停留在查詢中。
- 查詢完成後不再被先前的慢速提示計時器覆蓋，避免「查無資料」又變回「仍在查詢中」。

## 部署

請依 [DEPLOY.md](DEPLOY.md) 部署 GitHub Pages 與 Cloudflare Worker，並在部署後驗證 `/api/health` 及指定車站 API。

## 資料來源

- D-ATIS：ATIS.info API、RJAA 的 CoffeeTeaOrMe 公開 API、RCTP 與其他全球機場的 ATIS.guru 頁面，以及 freshness guard
- 桃園國際機場官方即時航班檔：`https://www.taoyuan-airport.com/uploads/flightx/a_flight_v4.txt`

- 桃園市政府／桃捷官方機捷時刻表快照（官方 XML 與 TDX `StationTimeTable` 僅作依序備援）
- 台灣高鐵官方時刻表查詢：`https://www.thsrc.com.tw/TimeTable/Search`
- TDX：官方高鐵 `Rail/THSR/DailyTimetable/Today`（官方網站查詢失敗時備援）
- 桃園市政府開放資料：官方桃園捷運站別時刻表 XML 備援
- TDX LiveBoard：已停用，避免不必要的點數消耗
- TDX Airport FIDS：僅由排程備援流程使用，不由公開航班查詢直接呼叫
