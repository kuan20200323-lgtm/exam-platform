# 運算思維程式演算法教學平台

台師大全國科技教育創意實作競賽【資訊科技組】的教學平台鏡像。

- 首頁：班級登入（班級代碼 + 座號 + 4 位數密碼）
- 教師端：`教師管理.html`（管理班級、出題、發佈測驗、成績）
- 題庫編輯器：`question-bank-editor.html`
- 模擬器：`python/simulator.html`、`cpp/simulator.html`
- 教材：`操作講義.html`、`教師手冊_出題與成績.html`、`lesson/index.html`

## 本鏡像的改動（2026-12-11）

依需求**移除「申請教師帳號 / 查詢申請進度」與其核准流程**：

1. `教師管理.html`
   - 移除「申請教師帳號」「查詢申請進度」兩個分頁按鈕
   - 移除 `aApply`（申請表單）與 `aStatus`（查詢申請進度）兩個區塊
   - 加入一段保險 shim：`doApply()` / `doStatus()` 覆寫為提示、`authTab('apply'|'status')` 直接擋下、並移除殘留 DOM 節點（避免 UI 移除後仍能透過 JS 觸發）
2. `index.html`：「👩‍🏫 教師登入／申請」改為「👩‍🏫 教師登入」，副標改為「登入管理班級」
3. `教師手冊_出題與成績.html`：PART D 改為「教師帳號登入」，移除申請/審核步驟；文中「核准過的老師」→「已開通的老師」

## 資料來源

原始站：https://exam.xingyimaster.workers.dev/（鏡像自該站抓取，2026-12-11）
API 後端：`https://exam-qb.xingyimaster.workers.dev/`（憑證只送到該站，不在本 repo）

本 repo 不含任何 API 金鑰或學生個資。

## 本機執行

```sh
python3 -m http.server 8899 --bind 127.0.0.1
# 開 http://127.0.0.1:8899/
```
