# MacroBrain｜AUDIT-001 P0 + V57 + V58 候選發布版

日期：2026-12-18（台灣時間）；基底為 AUDIT-001 P0 候選包，原始 ZIP commit f2d2852eded8e7bd0184be29ba32bae1f0844c59。
本次不部署、不修改遠端 GitHub 專案、不變更 Robi、V59、V60。保留 GTA 首頁、學堂、原有路由、研究工具及原有 JSON。

## 1. 已交付

| 功能 | 實作與證據 | 狀態 |
|---|---|---|
| AUDIT-001 P0 | 保留前次四項修正及測試 | 候選版；仍需正式 Actions / Pages |
| V57 新聞研究 | explore.html#news、news_research.py、assets/v57-v58.js；標題和 URL 去重、來源明細、來源網域分類、相關新聞、查找更正／否認連結、搜尋與主題篩選、中英 UI | 已實作；不把標題判定為已查證事實 |
| V57 AI | Gemini REST 批次摘要與反證問題，最多 8 群／次，最多 1 次請求；驗證引用 ID，錯誤保留原始證據 | 程式、模擬成功／失敗測試完成；未配置真實金鑰、未呼叫付費 AI |
| V58 穩定幣 | USDT/USDC 枚數、USD 價格（缺值不以 1 代替），六條目標鏈流通價值 | 兩組真實 API 取得成功 |
| V58 DeFi | 六條目標鏈 TVL，單位 USD | 真實 API 取得成功 |
| V58 鏈上 | Ethereum chainId=1，finalized block、時間、hash、單區塊交易筆數及 gas | 真實 RPC 取得成功 |
| V57/V58 CI | 定期更新、來源／時間／缺漏／舊快照標記，主線資料寫入隔離、測試分支不回寫 | workflow 已寫入，遠端實跑待驗收 |

V57 的來源「查證」限定來源網域辨識、URL/時間與相關報導整理；不自動讀取全文、無法保證原始內容、來源獨立性或證實／推翻事件。反證是查找方向及搜尋入口，不是已找到的反證。上游新聞已有去重，V57 不能恢復上游已捨棄的轉載證據。AI 不生成真偽評分，且可能有錯；必須人工閱讀原文核對，不可引用草稿當事實。AI 功能不串接 Robi。

## 2. 這次真實資料驗收

- 新聞：2026-12-18 12:38 台灣時間重新收集，9 則／9 群，3/13 成功，21 provider errors；Bybit、Circle、Gate 成功。屬來源覆蓋不完整，不是 9 則已查證新聞，也不代表其他來源無新聞。原始回傳保存在 data/v57/source_feed.json，群組 data/v57/news_research.json 含來源快照時間及 canonical JSON SHA-256。保留原 P0 market_intelligence_feed.json 原始 bytes；V57 初始快照是另一批資料，後續取 Daily Data Update 輸出與既有 V57 快照中較新的來源時間。
- Web3：2026-12-18 12:37 台灣時間，四組 API 全部成功：USDT/USDC 2 個資產、穩定幣 6 鏈、TVL 6 鏈、Ethereum 1 個 finalized block（#26654802，202 筆單區塊交易，區塊時間 12:19:35 台灣時間）。初次查詢曾全數不可用，重新執行成功；不偽造數據。資料存 data/v58/web3_real_data.json。價格/TVL/流通價值的時間是 API 取得時間，非供應商逐秒觀測時間。沒有全球總額、每日活躍地址、交易量或投資建議。
- API 來源規格： https://api-docs.defillama.com/ 、https://github.com/DefiLlama/api-docs/blob/main/llms-free.txt 、https://ethereum.org/developers/docs/apis/json-rpc/ 、https://ethereum.publicnode.com/ 。Public API 可能限流／改版；過期與快照狀態在 UI 顯示。

## 3. 安裝與本機驗收

在 repo 根目錄執行：

```sh
pip install -r requirements.txt
npm ci
python -m pytest -q
npm run test:fieldwork
npm run test:research
npx playwright install chromium
python -m http.server 8000
```

另開終端執行 `node tests/product/audit-p0-browser.cjs`。手動開啟 localhost:8000/explore.html#news 與 #web3，確認中英文、新聞搜尋/主題、來源狀態、資料時間及手機寬度。要重新抓 V58：`python web3_real_data.py`；V57：`python news_research.py --snapshot data/v57/source_feed.json`。如要重新抓新聞上游，先執行既有 Daily Data Update 或 `python market_intelligence.py --output market_intelligence_feed.json`（會更新該檔，務必先備份）。

## 4. GitHub 上架步驟（僅候選版，不是已部署）

1. 先備份 GitHub main，建立測試分支（例如 release/v58）。解壓本 ZIP 到 repo 根目錄，先比對 COMBINED-CHANGES.txt；若 main 已有更晚資料或程式，保留較新 JSON，人工合併修改，切勿盲目覆蓋整包。
2. 確認 .github/workflows 也上傳（隱藏資料夾）。提交測試分支，執行或等待 AUDIT-001 P0 acceptance；查核其他既有 Actions。
3. 合併 main 前先人工檢查測試結果。合併後依序手動執行 P02 Dynamic Prediction Intelligence、Daily Data Update、V57 V58 Research Data。V57/V58 只提交 data/v57 和 data/v58，排程 UTC 03:30（台灣 11:30）；GitHub Actions 可能延遲。若同時其他 bot 推送造成 rebase/push 失敗，重新執行，不 force push。
4. 到 GitHub Pages 檢查實際部署成功的 commit，開啟 explore.html#news、#web3、新舊頁面及手機，檢查資料快照是否已更新；如果 bot commit 沒觸發 Pages，請用 repo 現有發布方式重建，不能只看 Actions 綠燈。
5. AI 可選：GitHub repo Settings → Secrets and variables → Actions → New repository secret，名稱 V57_GEMINI_API_KEY。不要把 key 放入 ZIP、JS 或 commit。可選 variable V57_GEMINI_MODEL（預設 gemini-2.5-flash-lite、需確認帳戶可用模型）。手動執行 V57 V58 Research Data，勾選 enable_ai。API 可能產生費用；若明確同意每日自動呼叫，才設定 repo variable V57_ENABLE_SCHEDULED_AI=true。預設每日不呼叫 AI；新快照可能取代舊 AI 草稿。若無 key、provider 失敗或回傳引用不合法，顯示狀態，不冒充真 AI。真正的 Gemini provider 驗收及帳戶計費尚未進行。

## 5. 發布門檻

- P0 既有 JSON 不覆蓋；不得將舊 P02 generation 未驗證視為跨平台成功配對。
- V57 確認 0/部分來源、過期及無新聞情境；AI 真實呼叫需使用已取得同意的金鑰，核對輸出的事實與來源。
- V58 四個資料集有來源、取得時間、單位；0 僅代表來源真正傳回 0。來源中斷顯示 unavailable/cached，不能生成假數字。
- 遠端 Actions、正式 Pages、真實手機／GPU、AI provider、全文交叉查證及獨立反證仍待驗收或後續產品範圍。V59/V60 不包含在本次。

## 6. 本機測試記錄

- Python pytest：146/146 通過
- Fieldwork / learning / trade / product Node tests：66/66 通過
- Research Node tests：16/16 通過
- 合計 228/228 通過（含新增 16 項測試；不含 browser scripts）。
- Playwright bundled Chromium：320、375、768、1280 px 七個 Explore hash 路由（含 #news、#web3）及 GTA／築島流程通過；桌面 3D 啟動後可切換靜態模式，瀏覽器腳本 exit 0。系統 /usr/bin/chromium 啟動失敗（本機 binary 缺失），改用 bundled Chromium 成功；非產品斷言失敗。這不是實際手機或使用者 GPU 驗收。
- 本次未部署、未執行遠端 GitHub Actions，也未配置付費 AI。
