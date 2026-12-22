// 문의를 화면 이동 없이 보낸다. 실패하면 쓴 내용이 그대로 남는다.
(function () {
  var form = document.getElementById('form'), say = document.getElementById('say'), done = document.getElementById('done');
  if (!form || !window.fetch || !window.AbortController) return;
  var button = form.querySelector('button'), label = button.textContent, busy = false;

  // 같은 문의를 다시 눌러도 메일이 두 통 가지 않게 하는 표. 내용을 고치면 새로 만든다.
  function newToken() {
    var bytes = crypto.getRandomValues(new Uint8Array(16));
    form.elements.token.value = Array.from(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  newToken();
  form.addEventListener('input', function () { if (!busy) newToken(); });

  function fail(message) {
    say.textContent = message + ' 쓰신 내용은 그대로 있습니다.';
    say.hidden = false;
    say.scrollIntoView({ block: 'nearest' });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (busy) return;
    var body = new FormData(form), stop = new AbortController();
    var timer = setTimeout(function () { stop.abort(); }, 80000);
    busy = true; button.disabled = true; button.textContent = '보내는 중입니다'; say.hidden = true;
    form.querySelectorAll('input,textarea,select').forEach(function (el) { el.disabled = true; });
    fetch(form.getAttribute('action'), { method: 'POST', body: body, headers: { Accept: 'application/json' }, signal: stop.signal })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data.ok !== true || !data.number) { fail(data.message || '보내지 못했습니다.'); return; }
        document.getElementById('number').textContent = data.number;
        form.reset(); newToken(); form.hidden = true; done.hidden = false; done.focus();
      })
      .catch(function () { fail('접수됐는지 확인하지 못했습니다. 다시 보내기를 눌러주세요. 이미 접수됐다면 두 번 가지 않습니다.'); })
      .finally(function () {
        clearTimeout(timer); busy = false; button.disabled = false; button.textContent = say.hidden ? label : '다시 보내기';
        form.querySelectorAll('input,textarea,select').forEach(function (el) { el.disabled = false; });
      });
  });
  document.getElementById('again').addEventListener('click', function () { done.hidden = true; form.hidden = false; form.elements.name.focus(); });
})();

// 오늘 상 고르기. 요일과 찌개, 인원을 고르면 3D 상이 차려지고 예약 양식에 적힌다. 3D가 없어도 쓸 수 있다.
(function () {
  var MOST = 4;   // 3D 평상에 앉는 사람은 넷까지다. 마지막 단추는 네 명이 넘는 모임이다.
  var root = document.documentElement, $ = function (id) { return document.getElementById(id); };
  var message = document.querySelector('[name=message]'), scene = null, people = 2, stew = 1, day = 0, filled = '';
  day = Math.max(0, new Date().getDay() - 1);   // 오늘 요일. 쉬는 일요일에는 월요일을 보여준다.

  function days() { return Array.prototype.map.call(document.querySelectorAll('#week li'), function (li) { return { name: li.querySelector('b').textContent, sides: li.querySelector('span').textContent.split(',').map(function (s) { return s.trim(); }).filter(Boolean) }; }); }
  function item(n) { return document.querySelector('#stews [data-photo="' + n + '"]'); }
  function open(n) { return item(n) && !item(n).classList.contains('out'); }
  function press(box, on) { box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.n) === on)); }); }
  function count() { return people > MOST ? '5명 이상' : people + '명'; }
  function draw() {
    var all = days(), one = all[day], price = item(stew) ? item(stew).querySelector('.p').textContent : '', each = /^[\d,]+원$/.test(price) ? Number(price.replace(/[,원]/g, '')) : null;
    press($('day'), day); press($('stew'), stew); press($('who'), people);
    $('sides').textContent = one ? one.sides.map(function (s) { return s.replace(/ /g, '\u00a0'); }).join(', ') : '';
    $('sum').textContent = each === null ? '가게에 문의' : people > MOST ? '각 ' + price : (each * people).toLocaleString('ko-KR') + '원';
    if (scene && one) scene.set(Math.min(people, MOST), stew - 1, one.sides, one.name.charAt(0));
  }
  function button(box, n, text, pick) { var b = document.createElement('button'); b.type = 'button'; b.dataset.n = n; b.textContent = text; b.addEventListener('click', function () { pick(n); draw(); }); box.appendChild(b); return b; }
  // 차림이 바뀐 뒤에도 부른다. 품절된 찌개는 고를 수 없다.
  window.refreshTable = function () {
    $('day').textContent = $('stew').textContent = ''; day = Math.min(day, Math.max(0, days().length - 1));
    days().forEach(function (d, i) { button($('day'), i, d.name.charAt(0), function (n) { day = n; }).setAttribute('aria-label', d.name); });
    for (var n = 1; n <= 4; n++) if (item(n)) button($('stew'), n, item(n).querySelector('h3').textContent, function (k) { stew = k; }).disabled = !open(n);
    if (!open(stew)) stew = [1, 2, 3, 4].filter(open)[0] || 1;
    draw();
  };
  for (var i = 1; i <= MOST + 1; i++) button($('who'), i, i > MOST ? '5명 이상' : i + '명', function (n) { people = n; });
  $('book').addEventListener('click', function () {
    var one = days()[day], text = '요일: ' + (one ? one.name : '') + '\n찌개: ' + (item(stew) ? item(stew).querySelector('h3').textContent : '') + '\n인원: ' + count() + '\n날짜와 시간: ';
    if (!message.value || message.value === filled) { message.value = filled = text; message.dispatchEvent(new Event('input', { bubbles: true })); }
    $('kind').value = people > MOST ? '단체 식사' : '자리 예약'; $('ask').scrollIntoView();
  });
  // 미리 채운 글에 날짜와 시간을 적지 않으면 보내지 않는다.
  function check() { message.setCustomValidity(/날짜와 시간:\s*$/.test(message.value) ? '날짜와 시간을 적어 주세요.' : ''); }
  message.addEventListener('input', check); message.form.addEventListener('reset', function () { setTimeout(check); });
  $('see').querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { $('see').querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); scene.look(b.dataset.see); }); });
  function flat() { scene = null; root.classList.remove('d3'); $('see').hidden = true; }
  $('pick').hidden = false; window.refreshTable();
  if (!root.classList.contains('d3')) return;
  function load() {
    var font = document.fonts ? Promise.race([document.fonts.load('40px "Jua"', '수북식당월화수목금토요일과일채소곡식방앗간생선참기름떡집이발문구').catch(function () {}), new Promise(function (r) { setTimeout(r, 2500); })]) : null;
    Promise.all([import('./scene.js'), font]).then(function (all) { return all[0].start($('cv'), { still: matchMedia('(prefers-reduced-motion: reduce)').matches, onLost: flat, shop: '수북식당' }); }).then(function (s) { scene = s; draw(); $('cv').classList.add('on'); $('see').hidden = false; }).catch(flat);
  }
  if (document.readyState === 'complete') load(); else addEventListener('load', load);
})();

// 엑셀 파일이나 구글 시트에 적은 차림과 소식을 보여준다. 읽지 못하면 index.html 에 적힌 내용이 그대로 남는다.
(function () {
  if (!window.fetch) return;
  var last = '';
  // 시트에 적힌 글은 태그로 해석하지 않고 글자로만 넣는다.
  function add(parent, tag, text, name) {
    var el = document.createElement(tag);
    if (text) el.textContent = text;
    if (name) el.className = name;
    parent.appendChild(el);
    return el;
  }
  function drawMenu(items) {
    var stews = document.getElementById('stews'), rest = document.getElementById('rest'), week = document.getElementById('week'), sides = items.filter(function (item) { return item.group === '요일 반찬'; });
    if (sides.length) { week.textContent = ''; sides.slice(0, 7).forEach(function (item) { var li = add(week, 'li'); add(li, 'b', item.name); add(li, 'span', item.text); }); }
    stews.textContent = rest.textContent = '';
    items.forEach(function (item) {
      if (item.group === '요일 반찬') return;
      var price = item.soldout ? '품절' : /^[\d,]+$/.test(item.price) ? Number(item.price.replace(/,/g, '')).toLocaleString('ko-KR') + '원' : item.price;
      if (item.photo) {
        var one = add(stews, 'article'), img = add(one, 'img'); one.dataset.photo = item.photo; if (item.soldout) one.className = 'out';
        img.alt = item.name; img.width = 900; img.height = 675; img.loading = 'lazy'; img.onerror = function () { img.remove(); }; img.src = 'menu-' + item.photo + '.jpg';
        add(one, 'h3', item.name); add(one, 'p', item.text); add(one, 'span', price, 'p'); return;
      }
      var li = add(rest, 'li'); add(li, 'b', item.name); add(li, 'span', item.text); add(li, 'i', price);
    });
    window.refreshTable();
  }
  function drawNews(items) {
    var section = document.getElementById('news'), box = section.querySelector('.two > div'), notice = document.getElementById('notice'), top = null;
    box.textContent = ''; section.hidden = !items.length;
    document.querySelector('header nav a[href="#news"]').hidden = !items.length;
    items.forEach(function (item) {
      var one = add(box, 'details'), head = add(one, 'summary', item.title);
      if (item.date) add(head, 'span', item.date);
      if (item.text) add(one, 'p', item.text);
      if (item.top && !top) top = { title: item.title, one: one };
    });
    notice.hidden = !top;
    if (top) { notice.textContent = top.title; notice.onclick = function () { top.one.open = true; }; }
  }
  function draw(data) {
    var now = JSON.stringify([data.menu, data.news]);
    if (now !== last) { last = now; if (data.menu) drawMenu(data.menu); if (data.news) drawNews(data.news); }
    return data;
  }
  function read(url) { return fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(draw); }
  // 읽어 둔 내용을 먼저 보여준다. 구글 시트를 쓰고 1분이 지난 것이면 시트를 다시 읽는다.
  read('content.php').then(function (data) { if (data.more) return read('content.php?refresh=1'); }).catch(function () {});
})();
