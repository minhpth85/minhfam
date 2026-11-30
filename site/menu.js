/* Menu điều hướng chung:
   1. Thanh xổ xuống (dropdown) trên máy tính cho mục "Thư viện" (Kệ sách / Podcast yêu thích).
   2. Menu thu gọn trên điện thoại (≡) bên phải, bấm để sổ danh sách trang và nhóm con. */
(function () {
  var header = document.querySelector('.site-header') || document.querySelector('.sitebar');
  if (!header) return;
  var nav = header.querySelector('.nav');
  var tools = header.querySelector('.tools');
  if (!nav) return;

  /* ----- 1. Dropdown trên thanh menu máy tính (.nav-dd) ----- */
  var dropdowns = Array.prototype.slice.call(nav.querySelectorAll('.nav-dd'));

  function setDropdown(dd, open) {
    var dbtn = dd.querySelector('.nav-dd-btn');
    var dmenu = dd.querySelector('.nav-dd-menu');
    if (!dbtn || !dmenu) return;
    dmenu.hidden = !open;
    dbtn.setAttribute('aria-expanded', String(open));
  }

  function closeAllDropdowns(except) {
    dropdowns.forEach(function (dd) {
      if (dd !== except) setDropdown(dd, false);
    });
  }

  dropdowns.forEach(function (dd) {
    var dbtn = dd.querySelector('.nav-dd-btn');
    var dmenu = dd.querySelector('.nav-dd-menu');
    if (!dbtn || !dmenu) return;
    dbtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var willOpen = dmenu.hidden;
      closeAllDropdowns(dd);
      setDropdown(dd, willOpen);
    });
    dmenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setDropdown(dd, false);
    });
  });

  document.addEventListener('click', function (e) {
    dropdowns.forEach(function (dd) {
      if (!dd.contains(e.target)) setDropdown(dd, false);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      dropdowns.forEach(function (dd) {
        var dmenu = dd.querySelector('.nav-dd-menu');
        var dbtn = dd.querySelector('.nav-dd-btn');
        if (dmenu && !dmenu.hidden) {
          setDropdown(dd, false);
          if (dbtn) dbtn.focus();
        }
      });
    }
  });

  /* ----- 2. Menu thu gọn trên điện thoại (.site-header) ----- */
  if (!tools || !header.classList.contains('site-header')) return;

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'menu-btn';
  btn.className = 'icon-btn menu-btn';
  btn.setAttribute('aria-label', 'Mở mục lục');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'm-panel');
  btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  tools.insertBefore(btn, tools.firstChild);

  var panel = document.createElement('nav');
  panel.id = 'm-panel';
  panel.className = 'm-panel';
  panel.setAttribute('aria-label', 'Mục lục');
  panel.hidden = true;

  /* Dựng danh sách mobile từ .nav (hỗ trợ cả link đơn và nhóm xổ xuống .nav-dd) */
  Array.prototype.forEach.call(nav.children, function (child) {
    if (child.tagName === 'A') {
      panel.appendChild(child.cloneNode(true));
    } else if (child.classList.contains('nav-dd')) {
      var dbtn = child.querySelector('.nav-dd-btn');
      var dmenu = child.querySelector('.nav-dd-menu');
      if (!dbtn || !dmenu) return;
      var isActive = dbtn.getAttribute('data-active') === 'true';

      var wrap = document.createElement('div');
      wrap.className = 'm-sub-group';

      var mbtn = document.createElement('button');
      mbtn.type = 'button';
      mbtn.className = 'm-sub-btn';
      if (isActive) mbtn.setAttribute('data-active', 'true');
      mbtn.setAttribute('aria-expanded', isActive ? 'true' : 'false');
      var labelSpan = dbtn.querySelector('span');
      mbtn.innerHTML = '<span>' + (labelSpan ? labelSpan.textContent : dbtn.textContent.trim()) + '</span>' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

      var mlist = document.createElement('div');
      mlist.className = 'm-sub-list';
      mlist.hidden = !isActive;
      Array.prototype.forEach.call(dmenu.querySelectorAll('a'), function (a) {
        mlist.appendChild(a.cloneNode(true));
      });

      mbtn.addEventListener('click', function () {
        var open = mlist.hidden;
        mlist.hidden = !open;
        mbtn.setAttribute('aria-expanded', String(open));
      });

      wrap.appendChild(mbtn);
      wrap.appendChild(mlist);
      panel.appendChild(wrap);
    }
  });

  header.appendChild(panel);

  function setPanel(open) {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Đóng mục lục' : 'Mở mục lục');
  }
  btn.addEventListener('click', function () { setPanel(panel.hidden); });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) setPanel(false); });
  document.addEventListener('click', function (e) {
    if (!panel.hidden && !header.contains(e.target)) setPanel(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) { setPanel(false); btn.focus(); }
  });
})();
