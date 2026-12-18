# AUDIT-001 P0 修正版｜2026-12-18

基線：macro-attribution-dashboard-main (53).zip，commit f2d2852eded8e7bd0184be29ba32bae1f0844c59。
目的：先修正四項 P0，再進入 V57–V60。這是可供 GitHub 比對及上傳的候選版，不是正式部署。

## 完成內容與驗收狀態
|工單|程式修正|本機證據|上線前仍待確認|
|---|---|---|---|
|AUD-01|Python 測試修正為目前入口與原研究頁真正的功能契約；舊學習單元測試改為實際 school.html 的原有實驗室；同步導航；統計 dialog 在無 showModal 時安全降級；建立統一 CI，舊嵌套 workflows 封存。|Python 131/131；Fieldwork 65/65；Research 16/16。|遠端 GitHub Actions 與瀏覽器操作。|
|AUD-02|hub53.js 分類 script 錯誤、WebGL 初始化錯誤、context lost；保留五個入口與手動重試，解析失敗不阻斷靜態頁。|jsdom 錯誤、靜態入口、成功重試、context lost 測試通過；無修改 city53.js 三維美術。|實際 GPU / Safari / Android 支援；環境阻擋 Chromium 啟動，沒有聲稱真正 3D 已修復。|
|AUD-03|來源成功/失敗/unknown/過期分流、來源明細、錯誤計數、標題去重；來源取得不全時不宣稱市場沒有新聞；每日工作流程輸出警告。|時間、缺資料、部分失敗、去重、三則上限、真實 HTML DOM 測試通過。|來源 API 真實可用性、下一次每日排程；沒有重抓新聞或捏造資料。|
|AUD-04|單一完整六小時 workflow 發布 Polymarket/Kalshi、canonical、discrepancies、top20、dashboard、SHA256 manifest；舊小批次改只讀測試，歷史流程核對 manifest；完全相同的問題、明示結算規則、具時區且相同截止時間、相同 YES 及資料品質才配對。|同批輸出測試與相同/不同期限/不同條款/缺失規則等測試通過；0 match 合法。|首次成功的正式資料更新、完整跨平台報價和權利確認。現有 53 版資料仍未經同批驗證。|

## 測試紀錄
- `python -m pytest -q`：131 通過、0 失敗（原為 107/22）。
- `npm run test:fieldwork`：65 通過、0 失敗（原為 37/23）。
- `npm run test:research`：16 通過、0 失敗。
- 新增 AUDIT-001 專用測試：來源狀態／去重、同批 manifest、嚴格合約配對、首頁 fallback 與實際 HTML DOM。
- 本機 Chromium 安裝取得部分套件，但啟動時 socket/ptrace 權限被環境阻擋，真實瀏覽器未通過啟動。新增 tests/product/audit-p0-browser.cjs 及 CI 執行步驟；既有兩套瀏覽器腳本保留、更新入口但尚未實際跑完。不可把單元測試視為手機/真實 GPU 驗收。
- 所有原始 ZIP 的 JSON 檔逐一 SHA256 對照相同，沒有覆蓋市場、新聞、歷史快照。未連線真實 API、未部署。
- 未將歷史測試當作現行 GTA 首頁斷言；研究語義（風險≠信心、來源、資料新鮮度、無交易）仍由擁有功能的 P01、P02、Explore 頁面及測試驗證。歷史研究可透過 ?historical=1 明確進入；不等於即時已驗收。

## GitHub 更新步驟（先測試分支）
1. 備份目前 GitHub repo（建立 tag 或另存 ZIP）；不要刪除 GitHub 上的更新資料。
2. 解壓本版完整 ZIP。使用 Git Desktop/CLI 比對「AUDIT-001-P0-CHANGES.txt」；只套用 MODIFIED/ADDED 程式及文件，不覆蓋 GitHub 上較新的 data/*.json、live_market_data.json 等快照。
3. 原來三個誤置 .github/workflows/.github/workflows/*.yml 已封存至 docs/archive/workflows/；以同一 commit 移除原位置。原頂層 test_frontend.yml 已由新的統一測試接管，舊版本存檔。不要將完整 ZIP 當成單一檔案上傳。
4. 先 push 新分支（不要直接 main），開啟 pull request，查看 **AUDIT-001 P0 acceptance**。待 CI/browser 結果通過並確認版本相符，才決定是否合併。
5. 合併後手動執行 **P02 Dynamic Prediction Intelligence**，等待完整工作成功（不得只執行小批次 adapter test）；檢查 data/p02/batch_manifest.json 與 topic/dashboard generation_id 相同、count 與 SHA256 驗證成功。
6. 執行 Daily Data Update，確認今日情報來源狀態。即使來源仍不可用也須顯示真實狀態，不強制取數。
7. 重新打開網站，確認城市自由探索、飛行、靜態模式；使用手機與桌面檢查五站、六島與預測回顧；無 GPU 必須保留靜態導航。
8. 確認 GitHub Pages 的 release commit，記錄真實驗收證據。此版未替你部署。

## Rollback
若 CI 或正式驗收失敗，revert 本次程式 commit（不要 revert 刷新過的 JSON 或歷史紀錄），保留基線 ZIP；回復原 workflow 和導航映射後重新驗收。切勿啟用真實交易或新增付費 API。V57–V60 仍留待下一階段。
