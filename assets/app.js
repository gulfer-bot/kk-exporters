/* KK EXPORTERS site behaviour. No data is sent anywhere by this script. */
(function () {
  'use strict';
  var EMAIL = 'kushwahakaran872007@gmail.com', WA = 'https://wa.me/918368245973';
  var SPA = document.body.dataset.mode === 'spa';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var on = function (el, ev, fn) { if (el) el.addEventListener(ev, fn); };
  function load(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }
  function save(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  function go(page) {
    if (SPA) location.hash = page;
    else location.href = page === 'why' ? 'why-choose-us.html' : page + '.html';
  }

  /* menu */
  var menu = $('.menu'), nav = $('#nav');
  function closeMenu() { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
  on(menu, 'click', function () { menu.setAttribute('aria-expanded', nav.classList.toggle('open')); });
  on(nav, 'click', function (e) { if (e.target.closest('a')) closeMenu(); });
  on(document, 'keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* enquiry list */
  var list = load('kk-list') || [];
  var drawer = $('#drawer');
  function renderList() {
    $('#count').textContent = list.length;
    $$('.add').forEach(function (b) {
      var has = list.indexOf(b.dataset.add) > -1;
      b.setAttribute('aria-pressed', has); b.textContent = has ? 'Added' : 'Add';
      b.setAttribute('aria-label', (has ? 'Remove ' : 'Add ') + b.dataset.add + (has ? ' from enquiry' : ' to enquiry'));
    });
    var items = function (ul, chip) {
      if (!ul) return;
      ul.textContent = '';
      list.forEach(function (name) {
        var li = document.createElement('li'), btn = document.createElement('button');
        btn.type = 'button'; btn.dataset.remove = name;
        if (chip) { btn.textContent = name + '  ×'; btn.setAttribute('aria-label', 'Remove ' + name); }
        else { var s = document.createElement('span'); s.textContent = name; li.appendChild(s); btn.textContent = 'Remove'; }
        li.appendChild(btn); ul.appendChild(li);
      });
    };
    items($('#drawer ul')); items($('#picked ul'), true);
    $('#drawer-empty').hidden = list.length > 0;
    if ($('#picked')) $('#picked').hidden = !list.length;
    save('kk-list', list); compose();
  }
  function toggle(name) {
    var i = list.indexOf(name);
    if (i > -1) list.splice(i, 1); else list.push(name);
    renderList();
  }
  on(document, 'click', function (e) {
    var a = e.target.closest('.add'); if (a) toggle(a.dataset.add);
    var r = e.target.closest('[data-remove]'); if (r) toggle(r.dataset.remove);
    var f = e.target.closest('[data-filter-link]');
    if (f) { save('kk-filter', f.dataset.filterLink); setFilter(f.dataset.filterLink); }
  });
  on($('#open-list'), 'click', function () { drawer.showModal(); });
  on($('#close-list'), 'click', function () { drawer.close(); });
  on(drawer, 'click', function (e) { if (e.target === drawer) drawer.close(); });
  on($('#drawer-go'), 'click', function () { drawer.close(); go('contact'); });

  /* category showcase */
  function show(k) {
    $$('.show-tab').forEach(function (t) { t.setAttribute('aria-pressed', t.dataset.show === k); });
    $$('.show-img').forEach(function (f) { f.classList.toggle('on', f.dataset.img === k); });
  }
  $$('.show-tab').forEach(function (t) {
    ['click', 'focus', 'mouseenter'].forEach(function (ev) { on(t, ev, function () { show(t.dataset.show); }); });
  });

  /* product filter + search */
  var filter = 'all';
  function setFilter(k) {
    if (!$('[data-filter]')) return;
    filter = k;
    var q = $('#search').value.trim().toLowerCase(), total = 0;
    $$('[data-filter]').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.filter === k); });
    $$('.cat').forEach(function (cat) {
      var n = 0;
      $$('.prod', cat).forEach(function (p) {
        var ok = p.dataset.text.indexOf(q) > -1; p.hidden = !ok; if (ok) n++;
      });
      cat.hidden = (k !== 'all' && cat.dataset.cat !== k) || !n;
      if (!cat.hidden) total += n;
    });
    $('#noresult').hidden = total > 0;
  }
  $$('[data-filter]').forEach(function (c) { on(c, 'click', function () { setFilter(c.dataset.filter); }); });
  on($('#search'), 'input', function () { setFilter($('#search').value ? 'all' : filter); });
  if (load('kk-filter')) { setFilter(load('kk-filter')); if (!SPA) save('kk-filter', null); }

  /* trade terms */
  var stages = ['Export packing', 'Loading at origin', 'Inland transport in India', 'Indian export clearance', 'Loading on the vessel', 'Main freight', 'Cargo insurance', 'Import clearance and duties'];
  var terms = {
    EXW: [[1,0,0,0,0,0,0,0], 'Ex Works. The buyer collects from the seller’s premises and arranges almost everything, including export clearance.'],
    FCA: [[1,1,1,1,0,0,0,0], 'Free Carrier. The seller clears the goods for export and hands them to the buyer’s carrier at a named place. Shown here for a named terminal in India.'],
    FOB: [[1,1,1,1,1,0,0,0], 'Free On Board. The seller delivers the goods on board at the Indian port. For sea and inland waterway freight.'],
    CFR: [[1,1,1,1,1,1,0,0], 'Cost and Freight. The seller also pays freight to the destination port. Risk passes once goods are on board. Sea freight only.'],
    CIF: [[1,1,1,1,1,1,1,0], 'Cost, Insurance and Freight. As CFR, and the seller also buys minimum cargo insurance. Sea freight only.']
  };
  var chips = $('.terms .chips');
  if (chips) {
    var pick = function (k) {
      $$('button', chips).forEach(function (b) { b.setAttribute('aria-pressed', b.textContent === k); });
      $('#term-note').textContent = terms[k][1];
      $$('#term-track li').forEach(function (li, i) {
        var s = terms[k][0][i]; li.classList.toggle('s', !!s); $('small', li).textContent = s ? 'Seller' : 'Buyer';
      });
    };
    stages.forEach(function (s) { var li = document.createElement('li'); li.innerHTML = '<span></span><small></small>'; li.firstChild.textContent = s; $('#term-track').appendChild(li); });
    Object.keys(terms).forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = k;
      on(b, 'click', function () { pick(k); }); chips.appendChild(b);
    });
    pick('FOB');
  }

  /* time planner */
  var tz = $('#tz');
  if (tz) {
    var zones = [['Dubai', 'Asia/Dubai'], ['Riyadh', 'Asia/Riyadh'], ['London', 'Europe/London'], ['Frankfurt', 'Europe/Berlin'], ['Johannesburg', 'Africa/Johannesburg'], ['Lagos', 'Africa/Lagos'], ['Singapore', 'Asia/Singapore'], ['Tokyo', 'Asia/Tokyo'], ['Sydney', 'Australia/Sydney'], ['New York', 'America/New_York'], ['Toronto', 'America/Toronto'], ['Los Angeles', 'America/Los_Angeles'], ['São Paulo', 'America/Sao_Paulo']];
    zones.forEach(function (z) { tz.add(new Option(z[0], z[1])); });
    var offset = function (zone, d) {
      var p = {};
      new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
        .formatToParts(d).forEach(function (x) { p[x.type] = +x.value; });
      return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - d.getTime()) / 60000);
    };
    var hm = function (m) { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
    var paint = function (el, spans, color) {
      var stops = [], at = 0;
      spans.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (s) {
        var a = s[0] / 14.4, b = s[1] / 14.4;
        stops.push('#ffffff1c ' + at + '% ' + a + '%', color + ' ' + a + '% ' + b + '%'); at = b;
      });
      stops.push('#ffffff1c ' + at + '% 100%');
      el.style.background = 'linear-gradient(90deg,' + stops.join(',') + ')';
    };
    var tick = function () {
      var d = new Date(), utc = d.getUTCHours() * 60 + d.getUTCMinutes();
      var you = offset(tz.value, d), india = 330;
      $('#t-you').textContent = hm(utc + you); $('#t-in').textContent = hm(utc + india);
      /* India 09:00-18:00 expressed on the visitor's clock */
      var s = ((540 - india + you) % 1440 + 1440) % 1440, e = s + 540;
      var spans = e <= 1440 ? [[s, e]] : [[s, 1440], [0, e - 1440]];
      paint($('#bar-you'), [[540, 1080]], '#e5a524'); paint($('#bar-in'), spans.slice(), '#8fa4e8');
      var common = spans.map(function (x) { return [Math.max(x[0], 540), Math.min(x[1], 1080)]; }).filter(function (x) { return x[1] > x[0]; });
      $('#overlap').textContent = common.length
        ? 'Shared hours on your clock: ' + common.map(function (x) { return hm(x[0]) + ' to ' + hm(x[1]); }).join(' and ') + '.'
        : 'There is no overlap between these two working days. A WhatsApp message or email is the easiest way to start.';
    };
    var mine = Intl.DateTimeFormat().resolvedOptions().timeZone;
    tz.value = zones.some(function (z) { return z[1] === mine; }) ? mine : 'Asia/Dubai';
    on(tz, 'change', tick); tick(); setInterval(tick, 30000);
  }

  /* quick enquiry on home */
  var form = $('#enquiry'), draft = load('kk-draft') || {};
  on($('#quick'), 'submit', function (e) {
    e.preventDefault();
    var p = $('#q-product').value.trim(), d = $('#q-dest').value.trim();
    if (p) draft.product = p; if (d) draft.dest = d;
    save('kk-draft', draft);
    if (form) { if (p) form.elements.product.value = p; if (d) form.elements.dest.value = d; compose(); }
    go('contact');
  });

  /* enquiry form */
  var labels = [['name', 'Name'], ['company', 'Company'], ['country', 'Country'], ['email', 'Email'], ['buyer', 'Business type'], ['category', 'Category'], ['product', 'Requirement'], ['qty', 'Quantity'], ['packing', 'Packing'], ['dest', 'Destination'], ['term', 'Trade term'], ['notes', 'Notes']];
  function message() {
    var lines = ['Hello KK EXPORTERS, I have a sourcing enquiry.', ''];
    if (list.length) lines.push('Products of interest: ' + list.join(', '));
    labels.forEach(function (l) {
      var v = form.elements[l[0]].value.trim(); if (v) lines.push(l[1] + ': ' + v);
    });
    return lines.join('\n');
  }
  function compose() {
    if (!form) return;
    var m = message();
    $('#preview').textContent = m;
    $('#send-wa').href = WA + '?text=' + encodeURIComponent(m);
    $('#send-mail').href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Sourcing enquiry' + (form.elements.country.value ? ' from ' + form.elements.country.value : '')) + '&body=' + encodeURIComponent(m);
  }
  function validate() {
    var first = null;
    ['name', 'country', 'product', 'email'].forEach(function (id) {
      var el = form.elements[id], v = el.value.trim(), msg = '';
      if (id === 'email') { if (v && !el.validity.valid) msg = 'Check the email address, for example name@company.com.'; }
      else if (id === 'product') { if (!v && !list.length) msg = 'Describe the product, or add one from the Products page.'; }
      else if (!v) msg = id === 'name' ? 'Enter your name.' : 'Enter your country.';
      $('#' + id + '-err').textContent = msg;
      el.setAttribute('aria-invalid', !!msg);
      if (msg && !first) first = el;
    });
    if (first) { first.focus(); $('#status').textContent = 'Please complete the highlighted fields.'; }
    return !first;
  }
  if (form) {
    Object.keys(draft).forEach(function (k) { if (form.elements[k]) form.elements[k].value = draft[k]; });
    on(form, 'submit', function (e) { e.preventDefault(); });
    ['input', 'change'].forEach(function (ev) {
      on(form, ev, function (e) {
        if (e.target.name) draft[e.target.name] = e.target.value;
        save('kk-draft', draft);
        if (e.target.getAttribute('aria-invalid') === 'true') { e.target.setAttribute('aria-invalid', 'false'); $('#' + e.target.id + '-err').textContent = ''; }
        compose();
      });
    });
    [['#send-wa', 'WhatsApp'], ['#send-mail', 'your email app']].forEach(function (x) {
      on($(x[0]), 'click', function (e) {
        compose();
        if (!validate()) { e.preventDefault(); return; }
        $('#status').textContent = 'Opening ' + x[1] + '. Press send there to deliver your enquiry. If nothing opens, use Copy message.';
      });
    });
    on($('#copy'), 'click', function () {
      if (!validate()) return;
      var done = function () { $('#status').textContent = 'Message copied. Paste it into WhatsApp (+91 8368245973) or an email to ' + EMAIL + '.'; };
      var fail = function () {
        var r = document.createRange(); r.selectNodeContents($('#preview'));
        var s = getSelection(); s.removeAllRanges(); s.addRange(r);
        $('#status').textContent = 'The preview is selected. Copy it with Ctrl+C or your device’s copy option.';
      };
      if (navigator.clipboard) navigator.clipboard.writeText(message()).then(done, fail); else fail();
    });
  }

  /* single-file preview: hash routing */
  if (SPA) {
    var route = function () {
      var key = location.hash.slice(1) || 'home';
      if (!$('#page-' + key)) key = 'home';
      $$('.page').forEach(function (p) { p.hidden = p.id !== 'page-' + key; });
      $$('#nav a').forEach(function (a) { if (a.getAttribute('href') === '#' + key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      closeMenu(); window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', route); route();
    on($('.skip'), 'click', function (e) { e.preventDefault(); $('#main').focus(); });
  }
  renderList();
})();
