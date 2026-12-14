# Claire’s Web3 Intelligence · Cross-Market Research

[城市首頁](https://clairelee1010.github.io/macro-attribution-dashboard/) · [區塊鏈小學堂](https://clairelee1010.github.io/chain-schoolhouse-play/) · [築島學堂](https://clairelee1010.github.io/macro-attribution-dashboard/islands.html)

Claire Lee 的雙語 Web3 學習與市場觀察作品。從一則消息開始，核對時間與來源，試著做出自己的判斷，再用互動題檢查理解。

A bilingual Web3 learning project by Claire Lee. Check sources, make a prediction and compare it with a dated market snapshot. No wallet, deposits or real orders.

## Explore

| 入口 | 可以做什麼 |
|---|---|
| [今日情報](https://clairelee1010.github.io/macro-attribution-dashboard/explore.html#daily) | 查看近 24 小時符合條件的 Web3 與重要利率新聞，最多三則。|
| [市場探索](https://clairelee1010.github.io/macro-attribution-dashboard/explore.html#market) | 查看價格與觀測時間、收藏資產、匯出歷史追蹤清單。|
| [事件預測](https://clairelee1010.github.io/macro-attribution-dashboard/explore.html#events) | 先選答案，再看市場隱含機率。完成判讀題可獲得學習徽章。|
| [代幣化資產](https://clairelee1010.github.io/macro-attribution-dashboard/explore.html#rwa) | 用兩個例子練習辨識持有權利與報價時間。|
| [產品作品集](https://clairelee1010.github.io/macro-attribution-dashboard/explore.html#portfolio) | 產品案例、歷史研究方法、系統架構、個人筆記與證據任務。|

## Data & limits

行情來自 live_market_data.json 與 data/integration/multi_asset_watchlist.json。歷史走勢與報價可能來自不同來源。新聞使用 market_intelligence_feed.json，由標題規則篩選。事件取自 data/p02/topic_intelligence.json，按主題擇一，合約問題與新聞標題可能保留原文。

Market prices reflect dated observations. Implied probabilities are neither polls nor AI win rates. The news exercise uses sample content. No live social sentiment model is connected to this flow. Badges reward comprehension, with no monetary value or automatic settlement. Preferences and answers stay in this browser.

## Run locally

保留資料夾結構，在專案根目錄執行以下指令，並開啟 http://localhost:8000/ 。

```sh
python -m http.server 8000
```

既有研究資料保留供查核。舊 daily、p01、p02、intelligence、p03 網址由共用導覽腳本導向新頁。修改 assets/navigation-core.js 後執行 python scripts/sync-navigation.py，另同步根目錄 school.html 的內嵌導覽。

## Author

Product direction and deployment by Claire Lee. Implementation assisted by Codex. [LinkedIn](https://www.linkedin.com/in/claire-lee10/) · [Medium](https://medium.com/@claireli_79034)
