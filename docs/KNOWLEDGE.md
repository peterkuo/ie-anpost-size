# ie-anpost-size 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `ie-anpost-size` 專案專屬知識（純標準 Markdown、隨專案 Git 保存；壓縮後維持 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 讓寄件人在愛爾蘭（Republic of Ireland & Northern Ireland）去郵局前 1 秒看懂尺寸與重量會落在 An Post 哪一級（Letter / Large Envelope / Packet / Parcel）與實際郵資，並看清為什麼被升檔或怎麼微調厚度省錢。

### 🏛️ 不可動憲法原則
- 屬 **(A) 類硬法規／硬格式地區限定 App**（`data-region="IE"`），費率與尺寸門檻綁定 An Post 官方國內公告（2026-02-03 生效），`calc.js` 導出 `LAW_META` 且過 `reviewDue` 須顯示低調黃條並維持開放試算。
- 全尺寸以整數 mm、重量以整數 g、費率以整數歐分運算，杜絕浮點尾差。
- 依 R127 單語 `en` 隱藏 `#language`；依 R110 將 `#moreApps` 只放「？」底部；依 R053 純個人試算工具將 `#share` 放「？」頂端，守住主頁極簡。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「真人比評審團更貴。減少真人的介入」（出廠前先完成硬防線與獨立評審團 2.1 ≥ 90 分閉環）。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜**為何 Parcel 輕箱也會算比較貴**｜An Post 國內 Parcel 除了實體重量，還會檢查材積重 `L×W×D ÷ 6,000`（取兩者較大值計費），因此在 `calc.js` 預設開啟材積重檢查，並於進階抽屜保留切換開關供對照。
- `2026-12-27`｜**為何 Registered / Express 部分重量標註 `from €...`**｜An Post 2026-02-03 公開價目明確列出 Standard Post 全部級距（€1.85 / €3.50 / €4.40–€9.00 / €9.00–€16.00）與 Express/Registered 起價及 2kg/20kg 價格；部分中間公斤段於未取得完整官方對照前採 `from` 實話標示，不推測未驗證數字。
- `2026-12-27`｜**Beta 單語與轉正式版條件**｜目前 `v001 · Beta` 為省維護成本先採單語 `en`（R127 隱藏語系選單），若未來摘除 `Beta` 轉正式版，必須將 `locales.js` 補齊全部 18 語系 UI。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜**支援 Box / Flat 與 Poster Tube 雙幾何模式**｜An Post Packet 針對圓筒海報管有專屬公式（`L + 2×Diameter < 104 cm`、最長邊 ≤ `90 cm`），獨立出「Box / Flat」與「Poster Tube」切換，在管狀模式下隱藏厚度欄並即時算給寄海報使用者看。
- `2026-12-27`｜**手機結果分頁隱藏重複 `.mobile-summary`**｜在結果分頁頂部與 Hero Card 重複顯示類別和價格會多占約 54px 且將操作列擠出首屏；切換至結果分頁時加上 `.is-results-tab` 隱藏重複摘要，並維持 `.checks-grid` 雙欄，讓 `shRatio` 壓至 `1.12`。

### 踩坑與解法
- `2026-12-27`｜**`tools/new.mjs` 鎖重入卡死**｜先手動 `lock.mjs acquire` 再跑 `new.mjs` 時，須設定 `WEBAPP_LOCK_TOKEN` 環境變數讓 `withWriter` 繼承外層鎖，否則會等 30 秒逾時失敗。
- `2026-12-27`｜**`#feedback` 靜態 URL 格式與 `verify.mjs`**｜`verify.mjs` 固定比對 `index.html` 內 `href="https://peterkuo.github.io/webApps/feedback/?app=...&amp;lang=en"`，若於靜態 HTML 中間插入 `&amp;v=v001` 會使正則不匹配；應保留靜態標準格式並由 `app.js` 執行期補上 `v` 參數。

### 🚫 故意不做／已否決方案
- `2026-12-27`｜不做國際區（Zone 2–5）與海關報關稅則估算｜本工具聚焦愛爾蘭國內（ROI & NI）日常尺寸核對，避免混入國際關稅與多國分區表稀釋首屏直覺度。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無未壓縮項目）
