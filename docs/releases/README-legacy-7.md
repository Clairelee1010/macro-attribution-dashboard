# Claire’s Web3 Intelligence · Cross-Market Research

**Can 16 positive comments tell you what an entire market thinks?**

This learning platform helps Web3 beginners check financial claims. Explore a market snapshot, practice reading a headline, or build an island by solving short challenges. The city map and island lessons support English and Traditional Chinese. The news exercise is in Traditional Chinese.

[Explore the city](https://clairelee1010.github.io/macro-attribution-dashboard/) · [Play Island School](https://clairelee1010.github.io/macro-attribution-dashboard/islands.html) · [Try the news exercise](https://clairelee1010.github.io/macro-attribution-dashboard/pulse.html) · [繁體中文](#中文導覽)

## A two-minute walkthrough

1. Open **Island School** and select **Stable Market**. A token targeting one dollar trades at $0.96. Decide what the quote proves and what remains unknown.
2. Answer correctly to earn two materials. Switch to **3D town** and build a windmill. Revisit the question to see how the app handles repeat attempts.
3. Open **News practice**. In a fictional example, 16 of 20 comments ask for broader merchant adoption. The exercise asks whose views the sample represents, then invites a prediction before revealing the outcome.

## Product decisions

| Design question | Implementation | How to evaluate it |
| --- | --- | --- |
| Can a beginner find a starting point? | Four city menus group daily news, research, learning and supporting tools. | Observe whether a first-time visitor reaches a lesson without hints. |
| Does the building mechanic encourage learning? | Each of six islands grants materials once. Incorrect answers get an explanation and a retry. | Ask learners to apply the concept to a different example the next day. |
| Can readers tell evidence from inference? | Source timestamps, sample sizes and event deadlines appear in separate research and learning activities. | Ask learners to distinguish a comment share from the probability of an event. |

These are proposed evaluation methods. No learner outcomes or investment returns are claimed.

## Research and learning

| Destination | What to investigate |
| --- | --- |
| [Daily intelligence](https://clairelee1010.github.io/macro-attribution-dashboard/daily/) · [Macro indicators](https://clairelee1010.github.io/macro-attribution-dashboard/p01/) | Compare a headline with the observation date and source of a market indicator. |
| [Prediction markets](https://clairelee1010.github.io/macro-attribution-dashboard/p02/) | Inspect Polymarket and Kalshi questions. Check deadlines and resolution rules before comparing prices. |
| [Cross-market analysis](https://clairelee1010.github.io/macro-attribution-dashboard/intelligence/) · [Tokenized assets](https://clairelee1010.github.io/macro-attribution-dashboard/p03/) | Review related assets and the limits of the available evidence. |
| [Blockchain basics](https://clairelee1010.github.io/macro-attribution-dashboard/school.html) · [Research desk](https://clairelee1010.github.io/macro-attribution-dashboard/play.html#/workbench) | Explore block concepts and record observations in a [local journal](https://clairelee1010.github.io/macro-attribution-dashboard/play.html#/journal). |

## 中文導覽

**一個社群裡有八成留言希望更多商家接受穩定幣，能推論整個市場都看好嗎？** 這個網站讓初學者練習判斷資料能支持哪些結論，再用不同情境檢查自己的理解。

- **今日情報**　讀新聞時，先確認來源、發布時間與行情的觀測時間。
- **市場研究**　比較總經指標、預測市場與代幣化資產。同一主題若有不同到期日，兩個機率可能回答不同問題。
- **Web3 學堂**　從[築島學堂](https://clairelee1010.github.io/macro-attribution-dashboard/islands.html)任選一關。六座島涵蓋區塊鏈、錢包、穩定幣、流動性、輿情與預測。首次答對獲得兩份建材，可配置花園、風車或小屋。像素地圖與 3D 建設共用進度。
- **更多**　查看筆記、產品案例與網站導覽。早期模擬交易僅供研究操作流程，平台不連接真實交易帳戶或執行訂單。

[輿情判讀練習](https://clairelee1010.github.io/macro-attribution-dashboard/pulse.html)使用虛構案例和預寫解說。即時 AI 輿情分析仍待驗證。建材和徽章沒有金錢價值，學習進度保存在同一瀏覽器、同一網站來源。私人預覽和 GitHub Pages 的進度分開保存。

## Data and implementation

Python jobs run through GitHub Actions and write JSON snapshots. GitHub Pages serves the HTML, CSS and JavaScript. The core lessons require no account, wallet or API key.

| Data | Source in this repository | Update behavior |
| --- | --- | --- |
| Macro indicators and watchlist | [Daily workflow](.github/workflows/daily_update.yml) · [Watchlist script](multi_asset_watchlist.py) | Scheduled daily at 09:00 Taipei time. The visible homepage checks for saved snapshots every five minutes. |
| Prediction markets | [Polymarket workflow](.github/workflows/p02_polymarket.yml) · [Kalshi workflow](.github/workflows/p02_kalshi.yml) | Scheduled every six hours. Collection times can differ. |
| News exercise | [Lesson source](pulse.html) | Handwritten educational scenario. No live sentiment model is required. |

A scheduled run can fail. Check observation times and missing values before drawing conclusions. The city animation is decorative. The island map uses Canvas and Three.js with an SVG fallback. The Three.js MIT license is embedded in [islands.html](islands.html).

## Run locally

From the complete repository root, start a static server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local city](http://127.0.0.1:8000/) or [the island map](http://127.0.0.1:8000/islands.html). The root-level update relies on the existing repository assets and data.

### Verification

```sh
npm ci
npm run test:fieldwork
```

For the 2026-12-14 root-level update, 59 of 60 existing tests passed locally. One [route test](tests/product/routes.test.cjs) expects an external reference to `assets/home007-neon-city.js`. This edition embeds the animation code in `index.html`. A separate local Chromium check found 18 animation elements and verified navigation from the city to the six-island map, 3D mode and the news exercise. Production deployment and physical-device testing remain unverified.

## Project owner

**Claire Lee** · [LinkedIn](https://www.linkedin.com/in/claire-lee10/) · [Claire Lee’s Web3 Lens](https://medium.com/@claireli_79034)

I chose the learning goals, defined the product scope and guided the shift from simulated trading toward evidence literacy. I used Codex to help implement the interface, test workflows and prepare documentation.
