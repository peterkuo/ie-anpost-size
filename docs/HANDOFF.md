# ie-anpost-size 接手紀錄

## 專案定位與發布狀態

- **顯示名稱**：An Post Size & Rate Calc（中文：愛爾蘭 An Post 尺寸郵資）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，`data-region="IE"`（Republic of Ireland & Northern Ireland domestic Zone 1）
- **目前版本**：`v001 · Beta`（單語 `en`，依 R127 隱藏 `#language`；摘除 `Beta` 轉正式版前須補齊全 18 語 UI）
- **發布狀態**：已完成本機 `main` 乾淨提交，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**（依 R181 單線解耦原則，本對話不執行 `gh repo create` 或 `git push`）。

## 驗收與評審團 2.1 紀錄（2026-12-27）

- **硬防線結果**：
  - `node tools/prepare-preview.mjs`：`Preview v001`（`offline.html` 同步）
  - `node --test tools/verify.mjs`：**20 / 20 PASS**（含 `LAW_META`、`Date.UTC()` `reviewDue`、Letter/Large Envelope/Packet/Tube/Parcel 整數邊界與材積重、18 語 `directory-names.json`、離線白名單與孤兒控件）
  - `node ../webapp-kit/tools/stability-lint.mjs ie-anpost-size --strict`：**0 error / 0 warning**
  - `node ../webapp-kit/tools/stability-smoke.mjs ie-anpost-size`：**8 / 8 gates PASS**
- **雙端實機量測（隔離 Context，CDP 禁下載 R115）**：
  - 桌機 `1280×800`：`shRatio = 1.00`，`<header>` 高 `44px`，`0` 水平溢位
  - 手機 `390×844`：輸入分頁 `shRatio = 1.00`，結果分頁 `shRatio = 1.12`，`<header>` 高 `44px`，`0` 水平溢位
- **獨立唯讀「評審團 2.1」閉環紀錄**：
  - 第 1 輪：**88 / 100**（指出 1 項 P1 `#undoBtn` 36px 高度、P2 手機結果分頁重複 `.mobile-summary` 與單欄 `.checks-grid` 擠出操作列、P2 `.preset-row` 第 5 顆 `Tube` 單獨撐滿整列）
  - 第 2 輪複驗：**93 / 100（放行，0 P0 / 0 P1）** — 已修繕 `#undoBtn` 44×44px、5 欄對等 `.preset-row`、手機結果分頁維持 2 欄 `.checks-grid` 並隱藏重複 `.mobile-summary`、新增 `dialog form` sticky 關閉鈕與全零 `empty` 中性態。

## 18 語系一句話自然簡介草稿（R040）

- `en`: Check Ireland An Post domestic Letter, Large Envelope, Packet & Parcel size limits and 2026 postage rates offline.
- `zh-TW`: 離線查詢愛爾蘭 An Post 國內信件、大信封、小包與包裹尺寸重量門檻及 2026 年郵資費率。
- `zh-CN`: 离线查询爱尔兰 An Post 国内信件、大信封、小包与包裹尺寸重量限制及 2026 年资费。
- `ja`: アイルランド An Post 国内郵便（定形・大型・パケット・小包）のサイズ上限と2026年料金をオフラインで確認。
- `ko`: 아일랜드 An Post 국내 우편(편지·대형봉투·패킷·소포) 규격·무게 제한과 2026년 요금을 오프라인으로 확인하세요.
- `es`: Consulta sin conexión los límites de tamaño, peso y tarifas nacionales 2026 de An Post en Irlanda.
- `pt`: Consulte offline os limites de tamanho, peso e tarifas postais domésticas de 2026 do An Post na Irlanda.
- `fr`: Vérifiez hors ligne les limites de format, de poids et les tarifs postaux 2026 d’An Post en Irlande.
- `de`: Prüfen Sie irische An-Post-Inlandsformate, Gewichtsgrenzen und die Portotarife 2026 komplett offline.
- `it`: Verifica offline i limiti di formato, peso e le tariffe nazionali 2026 di An Post in Irlanda.
- `ru`: Офлайн-проверка габаритов, веса и внутренних почтовых тарифов An Post (Ирландия) на 2026 год.
- `tr`: İrlanda An Post yurt içi gönderi boyut, ağırlık sınırlarını ve 2026 posta tarifelerini çevrimdışı kontrol edin.
- `ar`: تحقّق دون اتصال من حدود المقاس والوزن وأسعار البريد الداخلي لمؤسسة An Post في أيرلندا لعام 2026.
- `hi`: आयरलैंड An Post घरेलू पत्र, बड़े लिफाफे, पैकेट और पार्सल की आकार-वजन सीमा और 2026 डाक दरें ऑफलाइन जांचें।
- `bn`: আয়ারল্যান্ড An Post অভ্যন্তরীণ চিঠি, বড় খাম, প্যাকেট ও পার্সেলের মাপ, ওজন সীমা এবং ২০২৬ সালের ডাক মাশুল অফলাইনে যাচাই করুন।
- `id`: Cek batas ukuran, berat, dan tarif pos domestik An Post Irlandia 2026 secara offline.
- `vi`: Tra cứu kích thước, trọng lượng và cước bưu chính nội địa An Post (Ireland) năm 2026 hoàn toàn ngoại tuyến.
- `th`: ตรวจสอบขนาด น้ำหนัก และอัตราค่าส่งไปรษณีย์ในประเทศ An Post ไอร์แลนด์ ปี 2026 แบบออฟไลน์

## 更新與離線運作

- 瀏覽器分頁與已安裝版本快取隔離；已安裝版於「？」→「Check for updates and install」手動更新，且有未重設輸入時（`isCalculatorDirty()`）不強制重載。
- 歷史版本選單（`versions.js` / `history/index.json`）首發為空陣列，後續由 `publish.mjs` 自動補入。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T14:40:36.461Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ie-anpost-size（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ie-anpost-size/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ie-anpost-size --sync --queue` 投遞至 `webApps` 待合批收錄。
