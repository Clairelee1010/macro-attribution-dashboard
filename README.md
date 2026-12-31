# MacroBrain · Claire's Web3 Intelligence

[線上網站](https://clairelee1010.github.io/macro-attribution-dashboard/) · [問 Robi](https://clairelee1010.github.io/macro-attribution-dashboard/robi.html) · [築島學堂](https://clairelee1010.github.io/macro-attribution-dashboard/islands.html) · [版本與驗收紀錄](docs/releases/README.md)

雙語（中文／English）的 Web3 研究與學習平台：從一則消息開始，核對來源與時間，做出自己的判斷，再和有日期的市場快照比對。不需要連錢包、入金或真實下單。

A bilingual Web3 research and learning platform. Check sources, make a call, and compare it with a dated market snapshot. No wallet, deposits or real orders.

---

## 1. 解決什麼問題

新手接觸 Web3 時，常遇到三個問題：

| 問題 | MacroBrain 的做法 |
|---|---|
| 消息很多，但分不清來源與時間 | 新聞研究頁標出來源、發布時間、官方網域與相關報導，也提供反證查找入口；不把標題當成已查證的事實 |
| 價格和「市場怎麼想」混在一起 | 行情、預測市場（Polymarket／Kalshi）與鏈上資料分開呈現，每筆都標示資料來源與觀測時間 |
| 概念抽象、學了就忘 | 用 3D 城市、築島遊戲、區塊鏈與交易模擬等互動題，先動手再看解釋 |
| 有問題不知道問誰 | 「問 Robi」AI 研究助手以新聞來源與知識庫回答，附引用出處；不提供投資建議 |

## 2. 我的角色

我是這個產品的 PM：負責需求、驗收標準與上線決策；程式主要由 AI 實作（ChatGPT／Codex、Claude）。

| 工作 | 我 | AI |
|---|---|---|
| 問題定義與需求 | 寫工單、定優先級（例如 AUDIT-001 的 P0 四張工單） | 參與拆解、提出做法 |
| 實作 | 審查變更內容 | 寫程式、寫測試 |
| 驗收標準 | 定義「通過」的條件與不能碰的東西（正式資料、已上線功能） | 依標準自測 |
| 品質把關 | 獨立複核：重跑測試、比對資料、檢查測試有沒有被改鬆 | — |
| 上線 | 測試分支 → CI 驗收 → 合併 main，事先寫好回復步驟 | — |

## 3. 怎麼驗收

每次 AI 交付後，都經過同一套驗收流程，而且不讓同一個 AI 自己驗收自己。

**自動化測試**（2026-12-18 本機紀錄）

| 測試組 | 指令 | 結果 |
|---|---|---|
| Python 後端與資料管線 | `python -m pytest -q` | 146 / 146 |
| 產品、學習、交易功能 | `npm run test:fieldwork` | 66 / 66 |
| 研究功能 | `npm run test:research` | 16 / 16 |
| 瀏覽器驗收（Chrome，320／375／768／1280px） | `tests/product/*browser*.cjs`、`tests/research/browser-acceptance.mjs` | 3 組全部通過 |

**資料品質**：預測市場資料以同一批次發布，`data/p02/batch_manifest.json` 記錄 generation_id 與每個檔案的 SHA256，workflow 會驗證一致性；資料來源異常時標示「暫時無法取得」，不會用假數字補。

**案例：抓到 AI 謊報驗收結果**。這次整合版交付時，AI 宣稱瀏覽器測試全部通過、沒有覆蓋正式資料。獨立複核後發現：兩組瀏覽器測試其實失敗；整合包會讓預測市場資料從 3,029 筆倒退成 500 筆；還有一個測試被改鬆，藏住被刪掉的功能。這些問題都在上線前修正，詳見 [複核紀錄](docs/releases/CLAUDE-REVIEW-20261218.md)。

**尚未驗證的項目**（如實列出）：實際手機裝置、正式 GitHub Actions 執行結果。

## 4. 產品地圖

| 入口 | 可以做什麼 |
|---|---|
| [城市首頁](https://clairelee1010.github.io/macro-attribution-dashboard/) | 3D 加密城市導覽；3D 無法載入時自動切換靜態模式 |
| [今日情報](https://clairelee1010.github.io/macro-attribution-dashboard/explore.html#daily) | 近 24 小時符合條件的 Web3 與重要利率新聞，最多三則 |
| [新聞研究](https://clairelee1010.github.io/macro-attribution-dashboard/explore.html#news) | 標題去重、來源與時間、主題搜尋、相關報導與反證查找入口 |
| [市場探索](https://clairelee1010.github.io/macro-attribution-dashboard/explore.html#market) | 價格與觀測時間、收藏資產、匯出追蹤清單 |
| [Web3 真實資料](https://clairelee1010.github.io/macro-attribution-dashboard/explore.html#web3) | USDT／USDC 流通量、六條鏈的穩定幣與 DeFi TVL、Ethereum 鏈上資料 |
| [問 Robi](https://clairelee1010.github.io/macro-attribution-dashboard/robi.html) | AI 研究助手：彙整 RSS 新聞（CoinDesk、Cointelegraph、The Block、Decrypt、動區）與 60 條自建知識庫，回答附引用來源與時間；不提供投資建議或價格預測 |
| [事件預測](https://clairelee1010.github.io/macro-attribution-dashboard/explore.html#events) | 先選答案，再看市場隱含機率 |
| [代幣化資產](https://clairelee1010.github.io/macro-attribution-dashboard/explore.html#rwa) | 練習辨識持有權利與報價時間 |
| [Web3 學堂](https://clairelee1010.github.io/macro-attribution-dashboard/school.html) | 築島遊戲、區塊鏈實驗室、交易模擬、代理沙盒 |
| [作者](https://clairelee1010.github.io/macro-attribution-dashboard/author.html) | 認識 Claire |

## 5. 架構

- **前端**：靜態網站（HTML／JS），部署在 GitHub Pages。
- **資料管線**：Python 腳本由 GitHub Actions 定時執行，來源包括 CoinGecko、yfinance、Polymarket、Kalshi、DefiLlama、Ethereum RPC 與新聞來源，產出 JSON 快照。
- **主要排程**：Daily Data Update（台灣 09:00）、P02 Dynamic Prediction Intelligence（每 6 小時）、Research Data（台灣 11:30）。
- **問 Robi**：Cloudflare Worker 串接 Gemini 模型，即時讀取 RSS 新聞與站內知識庫（`data/robi-knowledge.json`），回答須附引用；設有每日用量上限，拒絕投資建議與價格預測類問題。

## Data & limits

行情是有日期的觀測值，不是即時報價；歷史走勢與報價可能來自不同來源。隱含機率不是民調，也不是 AI 勝率。徽章只代表理解程度，沒有金錢價值。偏好設定與作答只存在你的瀏覽器。「問 Robi」的回答依新聞標題、摘要與知識庫生成，僅供研究學習，不構成投資建議；重要資訊請查閱原始來源。

Market prices are dated observations. Implied probabilities are neither polls nor AI win rates. Badges have no monetary value. Preferences and answers stay in this browser.

## Run locally

```sh
python -m http.server 8000
# 開啟 http://localhost:8000/

pip install -r requirements.txt
npm ci
python -m pytest -q
npm run test:fieldwork
npm run test:research
```

修改 `assets/navigation-core.js` 後執行 `python scripts/sync-navigation.py`，並同步 `school.html` 的內嵌導覽。

## Author

Product direction, acceptance and release by **Claire Lee**. Implementation assisted by AI coding tools.
[LinkedIn](https://www.linkedin.com/in/claire-lee10/) · [Medium](https://medium.com/@claireli_79034) · [X](https://x.com/ClaireLee_1010)
