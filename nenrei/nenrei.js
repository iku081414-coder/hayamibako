(function () {
  'use strict';
  const K = window.Koyomi;
  const $ = (id) => document.getElementById(id);
  const now = new Date();
  const today = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
  const YOUBI = '日月火水木金土';
  let year = today.m === 12 ? today.y + 1 : today.y; // 12月は来年の表を探す人が多い
  let mine = null; // 入力された生まれ年（どこにも保存・送信しない）

  // ---- 早見表 ----
  function drawTable() {
    const w = K.warekiOfYear(year).join('・');
    $('hyoTitle').textContent = `${year}年（${w}）の年齢早見表`;
    $('gradeHead').textContent = `${year}年4月からの学年`;
    $('hyoBody').innerHTML = K.rowsHtml(year);
    $('celebTitle').textContent = `${year}年に長寿のお祝いを迎える人`;
    $('celebBody').innerHTML = K.celebHtml(year);
    document.querySelectorAll('[data-off]').forEach((b) => {
      const y = today.y + Number(b.dataset.off);
      b.textContent = `${y}年`;
      b.classList.toggle('on', y === year);
      b.setAttribute('aria-pressed', String(y === year));
    });
    mark();
  }
  function mark() {
    document.querySelectorAll('#hyoBody .me').forEach((r) => r.classList.remove('me'));
    const r = mine && $(`y${mine}`);
    if (r) r.classList.add('me');
  }
  document.querySelectorAll('[data-off]').forEach((b) => b.addEventListener('click', () => { year = today.y + Number(b.dataset.off); drawTable(); }));
  $('print').addEventListener('click', () => window.print());

  // ---- 生年月日から調べる ----
  const opts = (sel, n, unit) => { for (let i = 1; i <= n; i++) sel.add(new Option(`${i}${unit}`, i)); };
  opts($('m'), 12, '月');
  opts($('d'), 31, '日');

  function fact(dl, label, value) {
    const div = document.createElement('div');
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = value;
    div.append(dt, dd);
    dl.append(div);
  }
  function show(msg) {
    $('err').textContent = msg || '';
    $('err').hidden = !msg;
  }
  function calc() {
    const era = document.querySelector('[name=era]:checked').value;
    const raw = $('y').value.normalize('NFKC').replace(/元/, '1').trim();
    const m = Number($('m').value);
    const d = Number($('d').value);
    $('out').hidden = true;
    mine = null;
    mark();
    show('');
    if (!raw) return;
    if (!/^\d+$/.test(raw)) return show('年は数字で入れてください');
    if (era === '西暦' && raw.length < 4) return; // まだ入力の途中
    const n = Number(raw);
    if (n < 1) return show('年は1以上で入れてください');
    if (era !== '西暦' && n > K.lastYearOf(era)) return show(`${era}は${K.lastYearOf(era)}年までです`);
    const y = K.toSeireki(era, n);
    if (y < K.MIN_YEAR) return show('1873年（明治6年）より前は、暦がちがうため調べられません');
    if (y > today.y) return show('まだ来ていない年です');
    if ((m && !d) || (!m && d)) return; // 月だけ・日だけのときは待つ
    if (m && !K.isDate(y, m, d)) return show(`${y}年${m}月${d}日はありません`);
    const b = m ? { y, m, d } : null;
    if (b && K.days(b, today) < 0) return show('まだ来ていない日です');
    if (b && era !== '西暦') {
      const right = K.warekiOfDate(y, m, d);
      if (!right.startsWith(era)) show(`${m}月${d}日は、${era}ではなく「${right}」です`);
    }
    render(y, b);
    mine = y;
    mark();
  }
  function render(y, b) {
    const e = K.eto(y);
    const dl = $('facts');
    dl.textContent = '';
    if (b) {
      const a = K.age(b, today);
      const next = K.nextBirthday(b, today);
      const left = K.days(today, next);
      const isToday = K.age(b, today) > 0 && left >= 365 && b.m === today.m && b.d === today.d;
      $('bigPre').textContent = '今日で満';
      $('bigNum').textContent = a;
      $('bigPost').textContent = isToday ? '歳 お誕生日おめでとうございます' : '歳';
      $('born').textContent = `${y}年（${K.warekiOfDate(b.y, b.m, b.d)}）${b.m}月${b.d}日（${YOUBI[new Date(Date.UTC(b.y, b.m - 1, b.d)).getUTCDay()]}）生まれ・${e.kanji}年（${e.yomi}）`;
      const c = K.cohort(b.y, b.m, b.d);
      const g = K.gradeOf(c, K.nendo(today));
      if (g) fact(dl, '今の学年', g);
      fact(dl, '次の誕生日まで', `${left}日で${a + 1}歳`);
      fact(dl, '生まれてから', `${(K.days(b, today) + 1).toLocaleString('ja-JP')}日目`);
      fact(dl, '数え年', `${today.y - y + 1}歳`);
      schools(c, b.m * 100 + b.d < 402);
    } else {
      $('bigPre').textContent = `${today.y}年の誕生日で`;
      $('bigNum').textContent = today.y - y;
      $('bigPost').textContent = '歳';
      $('born').textContent = `${y}年（${K.warekiOfYear(y).join('・')}）生まれ・${e.kanji}年（${e.yomi}）`;
      fact(dl, '誕生日がまだなら', today.y - y > 0 ? `${today.y - y - 1}歳` : '—');
      fact(dl, '数え年', `${today.y - y + 1}歳`);
      $('schools').hidden = true;
    }
    $('out').hidden = false;
  }
  function schools(c, early) {
    $('schools').hidden = c < 1940; // 今の6・3・3制になる前に入学した人は出さない
    $('early').hidden = !early;
    const body = $('schoolBody');
    body.textContent = '';
    K.schoolYears(c).forEach((s) => {
      const tr = body.insertRow();
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = s.label;
      tr.append(th);
      tr.insertCell().textContent = `${s.y}年${s.m}月`;
      tr.insertCell().textContent = `${s.wareki}${s.m}月`;
    });
  }
  $('f').addEventListener('input', calc);
  $('f').addEventListener('submit', (e) => { e.preventDefault(); calc(); });
  $('jump').addEventListener('click', () => {
    const r = mine && $(`y${mine}`);
    if (r) r.scrollIntoView({ block: 'center' });
  });

  drawTable();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('../sw.js').catch(() => {});
})();
