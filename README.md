# CampusFest Sponsor Desk

**[Open the live reviewer demo](https://biswajit-09.github.io/campusfest-sponsor-desk/)** · No sign-in required.

**Biswajit Das · RISA Labs Growth APM · Challenge B: Sponsorship Growth**

CampusFest is a hypothetical two-day Bengaluru college festival on 10–11 April 2027. The primary KPI is **sponsorship cash cleared by end of 9 April 2027 IST (D-1)**, excluding in-kind value and tax. The cutoff is 00:00 IST on event day, 10 April. On 20 March there are 21 available collection dates, counting 20 March and 9 April. The base target is **₹19,58,750** and the stretch target is **₹29,25,500**.

## Submission at a glance

I chose **Challenge B: Sponsorship Growth**. The goal is to maximize sponsorship cash cleared before a hypothetical Bengaluru college festival. The submission covers the three-slide growth strategy, the Growth Center dashboard, campaign execution, and an analyst that answers questions from the current scenario.

| What to review | Where to find it |
|---|---|
| Growth strategy, three slides | [Strategy PDF](submission/Biswajit_Das_RISA_Growth_Strategy.pdf) |
| Interactive dashboard and analyst | [Open the public demo](https://biswajit-09.github.io/campusfest-sponsor-desk/) |
| Offline delivery and source bundle | [Download the submission ZIP](submission/CampusFest_Sponsor_Desk.zip) |
| Dashboard source | [HTML](dist/index.html), [application logic](dist/app.js), [forecast and analyst engine](dist/engine.js), [styles](dist/style.css) |
| Historical sponsor data | [Original workbook](dist/Sponsor_Dataset.xlsx), [browser data](dist/history.js) |
| Automated checks and optional hosted LLM | [Analyst regression tests](tests/analyst.test.cjs), [Vercel function](api/interpret.mjs) |

## Run the demo

1. Open the live demo above, or unzip the delivery and open the standalone `index.html`. The standalone file contains the styling, scripts, historical data and workbook download. It can render offline.
2. For reliable persistence in the offline copy, extract the ZIP or clone this repository, then run `python -m http.server 8000` inside the extracted folder and visit `http://localhost:8000`. Use the same browser profile and URL on return visits.
3. `dist/` contains the site source and byte-identical historical workbook. The original workbook is also downloadable from **Historical data**.

### Five-minute reviewer workflow

| Action | Expected result from a fresh copy |
|---|---|
| Open **Growth overview**. | The simulation starts on 20 March with ₹4,00,000 cleared, ₹13,60,000 signed, and ₹19,42,500 forecast versus ₹19,58,750 goal. |
| Open **Growth Analyst** and ask “Why is cold outbound underperforming?” | It identifies 5/30 conversations and 0/2 proposal closes. Two proposals are below the closing-rate sample gate. |
| Ask “And what is its spend?” then “Draft a task for that campaign to revisit targeting.” | It uses the prior campaign, reports ₹4,200 spend and drafts “Rewrite the pitch and cap the next cold batch.” Confirm to save it. Edit the assignee, due date, or status in **Execution board**. Reload and find the task again. |
| In **Campaigns & receipts**, record a ₹25,000 cleared receipt dated 20 March for Warm introductions using a unique reference. | Cleared cash increases to ₹4,25,000. The forecast can stay flat because the payment moves expected cash into received cash. Ask “How much cash was collected?” to check the update. |
| Switch to **Historical data** and ask “Which campaign had the most confirmed deals?” | Creator Network Referrals leads with nine by 11 April 2025. The date control or an explicit ISO date changes the snapshot. |
| Ask “Show Beardo as of 2025-03-10”, then “And on 2025-02-01?” Ask “How much cash was collected in 2025?” | The brand lookup retains context across dates. The assistant says historical cash is unavailable and identifies the reported cash-type deal value as supporting context. |

Try “Compare Warm introductions and Creator referrals by close rate” and “What if collections fall to 70% for Warm introductions?” The second question changes the base collection assumption for the calculation and leaves the saved data intact. For a specific task title, put the desired title in quotation marks.

### Answer checks and edit tests

All starting values refer to a fresh Base simulation as of 20 March 2027. The assistant asks for clarification or declines queries it cannot map to a supported calculation.

| Question | Starting result | Edit to verify |
|---|---|---|
| How much more to hit the stretch target? | ₹25,25,500 more cleared cash. Current forecast is ₹9,83,000 below stretch. | Change the Warm receipt from ₹2,20,000 to ₹2,45,000. The cleared-cash gap falls to ₹25,00,500. |
| Cost per signed deal for creator referrals? | ₹4,000 (₹12,000 ÷ 3). | Edit Creator signed deals from 3 to 4. Cost falls to ₹3,000. |
| Best ROI per rupee spent? | Warm leads on forecast cash per ₹1 spent at ₹51.62. Profit ROI is unavailable. | Edit Warm spend to alter the ratio. Forecast itself is not driven by spend. |
| Which campaign is most likely to miss its goal? | Cold is 3.75% below plan. Warm has the largest rupee gap (₹22,500). No probability is estimated. | Edit a campaign’s signed deals or signed cash value and rerun the ranking. |
| Days left? / Average deal size? / Overall health? | 21 collection dates through D-1. ₹1,13,333 average signed value. Base forecast is ₹16,250 short. | After the four-deal Creator edit, average signed value becomes ₹1,04,615. |
| Move ₹20k from cold to warm? | Blocked. Cold has ₹1,800 unspent. | Edit Cold budget to ₹26,000. The request now previews Cold ₹26,000 → ₹6,000 and Warm ₹44,000 → ₹64,000. Only confirmation applies it. |
| What is the retention rate by spend? | Unsupported. The assistant does not substitute total spend. | No edit is required. |

The dashboard displays five calculated signals: warm close rate versus its threshold after the minimum proposal count, Creator spend per signed deal versus budget per base deal, anchor signed value still uncleared (flag if less than half has cleared), and inbound and cold conversation rates versus their scale thresholds after the minimum prospect count. Each active signal can draft a campaign task. We have neither PO dates nor ageing data, so the finance task is based on the signed-to-cleared gap.

## Why Bengaluru and what the evidence supports

The [IIM Bangalore Unmaad festival recap](https://www.iimb.ac.in/unmaad-2026) confirms a local college festival drawing students and performers from multiple institutions. Its [2026 sponsor roster](https://www.unmaad.co.in/pages/sponsor-alley) shows sponsorship across quick commerce, financial services, mobility, personal care, beverages and connectivity. These are examples of category fit. The roster gives no verified cash amounts or collection rates.

The supplied **Sponsor Dataset.xlsx** is a fictional historical calibration set. As of 11 April 2025:

| Metric | Observed |
|---|---:|
| Brands in scope | 180 |
| Unique brands with a positive reply or held meeting | 74 |
| Brands whose latest qualification state is qualified | 60 |
| Opportunities that reached proposal sent | 46 |
| Opportunities whose latest stage is confirmed | 24 |
| Cash-type confirmed opportunities | 20 |
| Confirmed value across cash-type opportunities | ₹20,00,000 |
| Cleared sponsorship cash | Unavailable |

Warm introductions, creator referrals and inbound have 8, 9 and 7 confirmed opportunities respectively, including in-kind. Discovery email and LinkedIn have zero confirmed opportunities on that snapshot. Origin is an observational association. Do not sum campaign-level unique brands to a total. The historical view joins brand, interaction, qualification and opportunity records by stable ID, deduplicates interaction IDs, and uses the latest eligible full-state version at end of day IST. A historical deal value is never used as a receipt. The 2027 simulation treats its five prospect pools as mutually exclusive.

Historical stage-count ratios are 74/180 (41%), 46/74 (62%), and 24/46 (52%). The plan shows 44%, 62%, and 49%. Historical denominators move between distinct brands and opportunity records, so these are aggregate comparisons.

| Channel | Historical cash deals | Historical average | Base average | Planning rationale |
|---|---:|---:|---:|---|
| Warm introductions | 6 | ₹1.07L | ₹1.25L | Test a richer on-site activation with a named buyer. |
| Creator referrals | 8 | ₹0.91L | ₹1.00L | Test a bundle that pairs a creator placement with event exposure. |
| Inbound | 6 | ₹1.06L | ₹0.75L | The lower value and three-deal base are conservative assumptions. |

## Target model

Planning estimate: six sponsor categories × 40 candidates plus 40 local businesses gives 280 raw candidates. Assume about 225 after deduplication and screen down to 150. The pools are 40 warm, 32 creator, 20 anchor, 28 inbound and 30 cold. Warm assumes 20 alumni connectors able to contribute two distinct introductions each. If W2 yields fewer than 12 warm prospects, reduce the warm pipeline estimate and shift the next outreach block to creator or inbound only if their gates pass. Give fit, buyer access and payment feasibility 40, 30 and 30 points. Prioritise accounts scoring at least 70 out of 100 with a named approver and a viable purchase-order path. Use a single owner and a single originating motion per brand. Prioritise youth reach for brands that want trial, sampling, account sign-ups or visibility. The stretch uses the same account pool and assumes stronger warm access, better packages and faster approvals.

| Motion | Base P / C / Pr / S | Base value × collection | Base cash | Stretch P / C / Pr / S | Stretch value × collection | Stretch cash |
|---|---|---|---:|---|---|---:|
| Warm introductions | 40 / 24 / 16 / 8 | ₹1,25,000 × 90% | ₹9,00,000 | 40 / 28 / 20 / 10 | ₹1,35,000 × 95% | ₹12,82,500 |
| Creator referrals | 32 / 16 / 10 / 5 | ₹1,00,000 × 85% | ₹4,25,000 | 32 / 20 / 14 / 7 | ₹1,10,000 × 90% | ₹6,93,000 |
| Category anchors | 20 / 10 / 6 / 3 | ₹1,50,000 × 85% | ₹3,82,500 | 20 / 12 / 8 / 4 | ₹1,65,000 × 90% | ₹5,94,000 |
| Inbound packages | 28 / 10 / 6 / 3 | ₹75,000 × 85% | ₹1,91,250 | 28 / 13 / 8 / 4 | ₹80,000 × 90% | ₹2,88,000 |
| Cold outbound | 30 / 6 / 3 / 1 | ₹75,000 × 80% | ₹60,000 | 30 / 8 / 4 / 1 | ₹80,000 × 85% | ₹68,000 |
| **Total** | **150 / 66 / 41 / 20** | **₹22,50,000 signed** | **₹19,58,750** | **150 / 81 / 54 / 26** | **₹31,80,000 signed** | **₹29,25,500** |

P = distinct screened prospects, C = prospects with a positive reply or held call, Pr = prospects receiving a proposal, S = signed cash deals. New plan assumes one proposal/contract per brand for counting. Cash = signed count × mean cash contract value × expected share cleared by the deadline. Collection rates are value-weighted timing and payment assumptions, not historical measurements. A 10-percentage-point uniform shortfall in collection cuts base cash by ₹2,25,000, all else held constant.

- **Capacity:** 26 saleable packages across four exclusive category anchors, eight zone or programme rights and fourteen booths or sampling packages. Hold a single inventory register. Check conflicts at proposal and release stale holds. Stretch uses all 26 slots. Additional cash requires higher cash per slot, a higher fraction cleared by D-1, or venue approval for extra inventory.
- **Budget and staffing:** ₹1,25,000 assigned plus ₹25,000 reserve. Three core sellers flex across campaigns. Ananya and Arjun support inbound and cold operations. A finance approver handles invoicing and receipt checks. The budget covers outreach tools, pitch material, partner or creator coordination and meetings. It excludes festival delivery and activation fulfilment. No sponsor incentives or payment commitments are implied by the simulation.
- **Calendar:** W1–2 validate fit and buyer access, W3–5 pitch and negotiate, W6–7 sign and invoice, W8 collect. Target signature by D-14, 50% advance within seven days, balance due by D-3 and bank confirmation by D-1. Finance starts PO/vendor onboarding alongside proposal and does not treat a PO or emailed remittance advice as cleared cash.
- **Experiment:** Match or randomise within category and size where practical, assign brands once, keep equal outreach windows, and report raw denominators. Read conversation signals after the minimum prospect cohort and apply close thresholds only after three proposals. Prioritise an extra tranche only when projected cash per additional rupee, dates and inventory support it.

## Prioritisation

Each criterion receives 1–5 points. Weights are 40% cash potential, 25% confidence, 20% speed to cash and 15% execution ease. Confidence reflects relevance of historical outcomes to the tactic and how directly the team can test it. Effort and budget are campaign costs, separate from contracted cash.

| Motion | Cash | Confidence | Speed | Ease | Weighted |
|---|---:|---:|---:|---:|---:|
| Warm introductions | 5 | 5 | 5 | 3 | 4.70 |
| Creator referrals | 4 | 4 | 4 | 3 | 3.85 |
| Category anchors | 4 | 3 | 3 | 3 | 3.40 |
| Inbound packages | 2 | 4 | 3 | 3 | 2.85 |
| Cold outbound | 1 | 1 | 3 | 4 | 1.85 |

## Live forecast and state

The product uses an editable snapshot as the current operating state. It calculates cleared receipts through the selected date, up to and including D-1. Each campaign forecast is:

```text
cleared receipts
+ max(0, signed cash value × collection rate − cleared receipts)
+ expected future signed deals × mean deal value × collection rate
```

Open proposals, open conversations and the remaining prospect pool are weighted using the scenario's downstream conversion. I use 0.65 for conversations and 0.35 for prospects because earlier stages have more steps left before signing. The figures and the deadline factors below are judgement-based discounts. The historical workbook has no receipts to fit a collection model. Future deal weights are multiplied by a deadline factor of 1.00 at 28+ days, 0.75 at 14–27, 0.40 at 7–13 and 0 below 7. Expected future signed deals are capped at remaining scenario wins by campaign. On event day, forecast equals previously cleared cash. This heuristic is a planning aid and assumes no backdated values in the current funnel totals. Adjusting the simulation reporting date changes receipt inclusion and forecast timing. Historical records support distinct as-of snapshots.

| Base forecast sensitivity at the starting snapshot | Forecast | Change |
|---|---:|---:|
| Default 0.65 conversation, 0.35 prospect, 0.75 deadline | ₹19,42,500 | — |
| Earlier stages weighted 0.50 and 0.20 | ₹19,33,500 | −₹9,000 |
| Earlier stages weighted 0.80 and 0.50 | ₹19,44,750 | +₹2,250 |
| Deadline factor 0.40 instead of 0.75 | ₹18,05,566 | −₹1,36,934 |
| Deadline factor 1.00 instead of 0.75 | ₹19,44,750 | +₹2,250 |

The cap on modeled wins explains why stronger assumptions add little in this seed state, while weaker timing reduces cash more substantially. For a real festival I would log stage-entry, signature, invoice and clearing dates, then compare forecast errors by stage and time remaining.

Campaign updates, budget/goal edits, receipt changes and tasks persist in browser storage. Changes recalculate the dashboard and inform subsequent queries. Distinct browser profiles and URLs hold separate demo copies. This build assumes one operator and has no shared database, sign-in, bank connection, or invoice aging. Dates, target values and campaign ownership are simulated, and capacity is a planning assumption rather than a live booking system.

## Tools used

- **ChatGPT Plus, Codex Work Mode:** drafted the PDF and README, wrote the first dashboard and analyst, and implemented the revised query matcher, derived metrics, budget confirmation and tests. Reused the initial dashboard, forecast and historical parser. Biswajit independently checked the model, workbook, application code and original walkthrough, and supplied the failing questions and revision priorities.
- **OpenAI Responses API (optional):** `api/interpret.mjs` is a Vercel Function. It uses a strict schema to select a supported metric, campaign and ordering from an unfamiliar question. The engine then computes the answer. The function sends only the question to the model. The original parser handles supported questions directly.
- **Other tools:** JavaScript, HTML and CSS for the product, Python/openpyxl for workbook extraction, ReportLab for the PDF and Node's assertion library for regression checks. The public demo runs on GitHub Pages. The repository contains the standalone dashboard, including the demo data and rule-based analyst.

The public demo does not have an OpenAI API key. Its deterministic analyst is active. For an optional Vercel build, deploy the extracted project root with `vercel --prod`, set `OPENAI_API_KEY` as a server-side environment variable, and optionally set `OPENAI_MODEL` (default `gpt-4.1-mini`). The API is separately billed. Set an appropriate spend limit before publicly enabling the endpoint. Provider docs: [Vercel Functions](https://vercel.com/docs/functions), [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=responses).

### Verification

I ran `node tests/analyst.test.cjs` from the extracted package root. It checks the starting answers, edits to receipts and campaign figures, a budget preview and commit, stale preview protection, the event-day cutoff, historical lookups and unsupported questions. I re-asked the stretch and cost questions after live receipt and signed-deal edits. I checked the rejected transfer, increased the source budget, confirmed the new transfer and verified the updated campaign budgets. I restored starting values in the test browser. I ran a local mocked request through the optional serverless route and checked its no-key response. I also confirmed that the reviewer URL returned the dashboard in a cookie-free HTTP request, reviewed the three rendered PDF pages, and compared the packaged workbook byte-for-byte with the earlier submission.
