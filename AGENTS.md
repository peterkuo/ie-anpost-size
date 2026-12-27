# ie-anpost-size 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes ie-anpost-size`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- 只有本產品負責窗口可依授權改本產品。直接討論、指定文件化、疑慮、取捨與回顧依共用庫的私人工作紀錄規範辦理。先累積的事項待確認後才施工。跨案問題回報，不代改其他 App。
- 從本機總覽的本產品頁查待確認續談，換題時記下進度並主動確認是否續談。文件化要核對可從該頁找到。整理最有價值的產品特色，供公開清單徵詢。可質疑共通規範，與相關窗口及使用者討論，由使用者定案。
- App 交付內容修改後先核對 origin/main，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`、strict lint 與 smoke，確認離線檔與來源同步。

## 本專案特有需求

- **地區與分類**：**(A) 類硬法規／硬格式地區限定**（`data-region="IE"`，愛爾蘭 An Post 國內郵件尺寸與 2026 郵資試算，涵蓋 Republic of Ireland & Northern Ireland Zone 1）。
- **語言與頂列（R127）**：`v001 · Beta` 採單語 `en`（`APP_LANGS = ['en']`），依 R127 強制隱藏 `#language`（`<header>` 與「？」彈窗內皆不顯示語言選單），轉正式版前再補齊全 18 語 UI。`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明適用地區。
- **法規常數與到期機制（R130）**：`calc.js` 匯出 `LAW_META = { region: 'IE', taxYear: '2026', effectiveFrom: '2026-02-03', reviewDue: '2027-02-01', authority: 'An Post (Ireland)', officialUrl: '...' }`，以 `Date.UTC()` 比對系統日期；逾期時顯示 `#lawReviewBanner` 低調黃條並維持開放試算。
- **整數精算（R132）**：尺寸以整數 mm（`cmToMm`）、重量以整數 g、費率以整數歐分（1 EUR = 100 cents）運算，含 Box 自動排序（L ≥ W ≥ D）、Poster Tube（`L + 2×Diameter < 104 cm`）及 Parcel 材積重（`L×W×D ÷ 6000`）。
- **雙導流與列印（R110 / R053 / R161）**：`#moreApps` 僅置於「？」彈窗 `<footer>`；屬個人／家庭日常試算工具，`#share`（`data-role="share"`）置於「？」頂端；R105 限縮 `@media screen` 並於 `@media print` 獨立保護 `[hidden]`，任一分頁皆可直出乾淨 A4 表單。
