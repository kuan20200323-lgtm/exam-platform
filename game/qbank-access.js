/* 私有題庫讀取：憑證只送到 exam-qb；其他資源照原方式載入。 */
(function () {
  'use strict';
  var BASE = 'https://exam-qb.xingyimaster.workers.dev/';
  var script = document.currentScript;
  var role = script && script.getAttribute('data-qbank-role') || '';
  var teacherPage = role === 'teacher', studentPage = role === 'student';
  // 學生答題頁：沒有登入班級、也不是老師預覽或批改檢視時，導回首頁登入（直接輸入網址也一樣）。
  if (studentPage) {
    try {
      var cst = JSON.parse(localStorage.getItem('cls_v1') || 'null');
      // 老師在「教師管理」檢視學生作答（?clsview=1，嵌在教師頁的 iframe）：只顯示作答內容、不讀題庫，有老師登入就放行。
      var teacherView = /[?&]clsview=1\b/.test(location.search) && !!localStorage.getItem('tm_tok');
      var allowed = (cst && (cst.token || cst.need)) || sessionStorage.getItem('qb_preview') === '1' || localStorage.getItem('qbe_review') || teacherView;
      if (!allowed) { location.replace(new URL('../index.html?login=1', location.href).href); return; }
    } catch (e) {}
  }
  // 「老師檢視完整結果」只給老師：從教師管理「👀 預覽學生答題介面」進來（同一分頁），或沒有學生登入（單機使用）。
  // 學生登入時，答題頁不顯示這個選項，也不產生完整測資結果（避免隱藏測資外洩）。
  function teacherDetail() {
    try {
      if (sessionStorage.getItem('qb_preview') === '1') return true;
      var st = JSON.parse(localStorage.getItem('cls_v1') || 'null');
      return !(st && (st.token || st.need));
    } catch (e) { return false; }
  }
  if (studentPage && !teacherDetail()) {
    try {
      var hideCss = document.createElement('style');
      hideCss.textContent = 'label:has(> #pyShowDetail),label:has(> #blShowDetail),label:has(> #scShowDetail),#pyGradeDetail,#blGradeDetail,#scGradeDetail{display:none!important}';
      (document.head || document.documentElement).appendChild(hideCss);
    } catch (e) {}
  }
  var nativeFetch = window.fetch.bind(window);
  function error(message, status) { var e = new Error(message); e.status = status; return e; }
  function resolve(input) {
    var u = new URL(typeof input === 'string' ? input : input.url || String(input), location.href);
    if (u.origin === new URL(BASE).origin) return u;
    var m;
    if (u.hostname === 'raw.githubusercontent.com') {
      m = /^\/xingyiteacher-coder\/(exam|exam-qbank-private)\/(?:refs\/heads\/)?main\/(.+)$/.exec(u.pathname);
    } else if (u.hostname === 'github.com') {
      m = /^\/xingyiteacher-coder\/(exam|exam-qbank-private)\/(?:blob|raw)\/(?:refs\/heads\/)?main\/(.+)$/.exec(u.pathname);
    }
    if (m) return new URL(m[2], BASE);
    return u;
  }
  function token() {
    try {
      if (teacherPage) return localStorage.getItem('tm_tok') || '';
      var st = JSON.parse(localStorage.getItem('cls_v1') || 'null');
      // 有學生登入時使用學生權限，不能因老師憑證仍在電腦上而升權。
      if (st) return st.token || '';
      // 學生答題頁：只有從教師管理「預覽學生答題介面」進來（同一分頁）才用老師憑證，避免共用電腦上學生沿用老師權限。
      if (studentPage && sessionStorage.getItem('qb_preview') !== '1') return '';
      return localStorage.getItem('tm_tok') || '';
    } catch (e) { return ''; }
  }
  function isProtected(input) { return resolve(input).origin === new URL(BASE).origin; }
  async function qbFetch(input, init) {
    var u = resolve(input);
    if (u.origin !== new URL(BASE).origin) return nativeFetch(input, init);
    var method = String(init && init.method || input && input.method || 'GET').toUpperCase();
    if (method !== 'GET') throw error('題庫服務只提供讀取', 405);
    var tok = token();
    if (!tok) throw error(teacherPage ? '請先在「教師管理」登入，再重新載入題庫' : studentPage ? '請先登入班級，再重新載入題庫（老師請從「教師管理」的「👀 預覽學生答題介面」進入）' : '請先加入班級，或在「教師管理」登入，再重新載入題庫', 401);
    var headers = new Headers(init && init.headers || input && input.headers || {});
    headers.set('Authorization', 'Bearer ' + tok);
    var options = Object.assign({}, init || {}, { method: 'GET', headers: headers,
      cache: 'no-store', credentials: 'omit', redirect: 'error' });
    if (!options.signal && input && input.signal) options.signal = input.signal;
    var response;
    try { response = await nativeFetch(u.href, options); }
    catch (e) { throw error('題庫服務連線失敗，請確認網路連線或聯絡管理員', 0); }
    // 404 保留給既有 .enc / 原檔選擇；401/403 不可回退到公開題庫。
    if (!response.ok && response.status !== 404) {
      var detail = await response.clone().json().catch(function () { return null; });
      throw error(detail && detail.error || '題庫讀取失敗（' + response.status + '）', response.status);
    }
    return response;
  }
  function catalogUrl(saved) {
    if (!saved || /^https?:\/\/(?:github\.com|raw\.githubusercontent\.com)\/xingyiteacher-coder\/(?:exam|exam-qbank-private)(?:\/|$)/.test(saved)) return BASE + 'catalog.json';
    return saved;
  }
  window.__QB = { fetch: qbFetch, resolve: resolve, isProtected: isProtected,
    catalogUrl: catalogUrl, base: BASE, teacherDetail: teacherDetail };
})();
