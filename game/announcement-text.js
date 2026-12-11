/* 公告保留純文字，只將 HTTP(S) 與 www 網址轉成連結。 */
(function () {
  'use strict';
  window.renderAnnouncementText = function (element, value) {
    var text = String(value || ''), fragment = document.createDocumentFragment();
    var pattern = /\b(?:https?:\/\/|www\.)[^\s<>"'`，。！？；：、（）【】「」『』]+/gi;
    var match, offset = 0;
    while ((match = pattern.exec(text))) {
      var url = match[0].replace(/[.,!?;:]+$/, '');
      // 保留網址內成對括號，排除句尾用來包住網址的右括號。
      while (/[)\]}]$/.test(url)) {
        var end = url.slice(-1), start = { ')':'(', ']':'[', '}':'{' }[end];
        if (url.split(end).length <= url.split(start).length) break;
        url = url.slice(0, -1);
      }
      fragment.appendChild(document.createTextNode(text.slice(offset, match.index)));
      var href = /^www\./i.test(url) ? 'https://' + url : url;
      try {
        var parsed = new URL(href);
        if (!/^https?:$/.test(parsed.protocol) || !parsed.hostname) throw new Error('invalid URL');
        var link = document.createElement('a');
        link.href = href; link.textContent = url;
        link.target = '_blank'; link.rel = 'noopener noreferrer';
        fragment.appendChild(link);
      } catch (e) { fragment.appendChild(document.createTextNode(url)); }
      offset = match.index + url.length;
    }
    fragment.appendChild(document.createTextNode(text.slice(offset)));
    element.replaceChildren(fragment);
  };
})();
