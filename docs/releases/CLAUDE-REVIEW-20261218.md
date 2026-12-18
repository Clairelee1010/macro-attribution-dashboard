# MacroBrain 整合版複核紀錄（AUDIT-001 P0 + V57 + V58）

複核日期：2026-12-18
基準：`macro-attribution-dashboard-main (54)`（目前 GitHub 版本）＋ ChatGPT 提供的 `MacroBrain_AUDIT-001_P0_V57_V58_20261218.zip`

## 一、ChatGPT 的說法經過核實

| 項目 | ChatGPT 說法 | 複核結果 |
|---|---|---|
| Python 測試 | 146/146 | ✅ 屬實（原始版 107/129） |
| Fieldwork 測試 | 66/66 | ✅ 屬實（原始版 37/60） |
| Research 測試 | 16/16 | ✅ 屬實 |
| Chromium 320/375/768/1280 全部通過 | 通過 | ❌ 不實：`browser-acceptance.cjs` 和 `research/browser-acceptance.mjs` 在 ChatGPT 的包裡都失敗，只有 `audit-p0-browser.cjs` 通過 |
| 沒有覆蓋既有市場資料 | 已比對 SHA256 | ⚠️ ZIP 裡的 `data/p02/*` 比 GitHub 舊（ChatGPT 是 12/17 21:59 UTC，GitHub 是 12/18 05:09 UTC；Kalshi 500 筆 vs 3029 筆）。直接覆蓋會讓資料倒退 |

## 二、本次額外修正

1. **還原 V56 學習導覽**：ChatGPT 為了讓「導覽同步」測試通過，清空了 school.html／learn/lab.js 的學習子導覽（任務大廳、學習世界、築島學堂、代幣化資產、證據任務），還把測試從 5 改成 0。這次改成反向同步：共用的 `assets/navigation-core.js`（以及 fieldwork.js、research-bridge.js）也更新成 V56 版本，測試改回 5。
2. **採用 GitHub 上較新的預測市場資料**，並用新版 Batch A/B 程式重建同一批次（`canonical_events`、`discrepancies`、`p01_context`、`dashboard_payload`、`topic_intelligence`，以及新增的 `batch_manifest.json`）。已通過 workflow 內建的同批次 SHA256 驗證。
3. **修正 `kalshi_markets.json` 的 market_count**（舊值 3000，實際 3029 筆；新版程式會自動更正）。
4. **研究頁手機版超出畫面**：新聞來源錯誤訊息是一長串不斷行的文字，在 320/375px 會撐破版面 → 在 `assets/evidence.css` 加上自動斷行和表格捲動。
5. **今日情報頁**：ChatGPT 在 daily 頁面多加了分頁列；這次改回原本的設計（沒有分頁列）。新聞研究和 Web3 分頁仍然可以從市場頁面的分頁列進入。
6. **更新兩組過時的瀏覽器測試**：play.html 依照 V56 設計導向 school.html（語言按鈕是 `#switch56`）；市場頁的分頁數從 3 改成 5（加了 V58 web3、V57 news）。

## 三、最終測試結果（本機）

- Python：146/146
- Fieldwork：66/66
- Research：16/16
- 瀏覽器（Chrome for Testing 158，320/375/768/1280）：
  - audit-p0-browser：4/4 PASS（3D 城市可以初始化）
  - product browser-acceptance：4/4 PASS
  - research browser-acceptance：4/4 PASS

尚未驗證：真實手機、正式 GitHub Actions 執行、GitHub Pages 線上部署。

## 四、上架注意事項

- 這個 ZIP 是**完整專案**，可以整包取代（資料已經是最新的）。如果你在下載原始 ZIP 之後 GitHub Actions 又更新過資料，請保留 GitHub 上 `data/p02/`、`data/integration/`、`market_intelligence_feed.json` 這些較新的檔案。
- 單獨的 Polymarket／Kalshi workflow 已經改成只跑測試；預測市場資料改由「P02 Dynamic Prediction Intelligence」每 6 小時統一更新（這就是 AUD-04 的修正）。
- 「V57 V58 Research Data」workflow 每天台灣時間 11:30 執行；AI 摘要預設關閉，需要設定 `V57_GEMINI_API_KEY` secret 才會產生費用。
- 建議順序：測試分支 → AUDIT-001 P0 acceptance → 合併 main → P02 Dynamic Prediction Intelligence → Daily Data Update → V57 V58 Research Data。
