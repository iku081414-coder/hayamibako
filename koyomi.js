// 和暦・年齢・干支・学年の計算だけをまとめたもの（画面には触らない。テストは test.cjs）
(function (root) {
  'use strict';

  // 改元の当日は、新しい元号として数える
  const ERAS = [
    { name: '令和', y: 2019, m: 5, d: 1 },
    { name: '平成', y: 1989, m: 1, d: 8 },
    { name: '昭和', y: 1926, m: 12, d: 25 },
    { name: '大正', y: 1912, m: 7, d: 30 },
    { name: '明治', y: 1868, m: 1, d: 25 },
  ];
  const ETO = [
    ['子', 'ねずみ'], ['丑', 'うし'], ['寅', 'とら'], ['卯', 'うさぎ'], ['辰', 'たつ'], ['巳', 'へび'],
    ['午', 'うま'], ['未', 'ひつじ'], ['申', 'さる'], ['酉', 'とり'], ['戌', 'いぬ'], ['亥', 'いのしし'],
  ];
  const MIN_YEAR = 1873; // これより前は旧暦なので扱わない

  const key = (y, m, d) => y * 10000 + m * 100 + d;
  const nen = (n) => (n === 1 ? '元' : String(n));

  function eraOf(y, m, d) {
    const e = ERAS.find((x) => key(y, m, d) >= key(x.y, x.m, x.d));
    return e ? { name: e.name, n: y - e.y + 1 } : null;
  }
  function warekiOfDate(y, m, d) {
    const e = eraOf(y, m, d);
    return e ? `${e.name}${nen(e.n)}年` : '';
  }
  // 年だけ。改元のあった年は両方返す（例：1989 → 昭和64年／平成元年）
  function warekiOfYear(y) {
    const a = warekiOfDate(y, 1, 1);
    const b = warekiOfDate(y, 12, 31);
    return !a || a === b ? [b] : [a, b];
  }
  function toSeireki(eraName, n) {
    const e = ERAS.find((x) => x.name === eraName);
    return e ? e.y + n - 1 : n;
  }
  function lastYearOf(eraName) {
    const i = ERAS.findIndex((x) => x.name === eraName);
    return i <= 0 ? Infinity : ERAS[i - 1].y - ERAS[i].y + 1;
  }
  function eto(y) {
    const [kanji, yomi] = ETO[(((y - 4) % 12) + 12) % 12];
    return { kanji, yomi };
  }
  function isDate(y, m, d) {
    const t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
  }
  // 満年齢（b, t は {y,m,d}）。2月29日生まれは、うるう年でない年は3月1日に1つ増える
  function age(b, t) {
    return t.y - b.y - (t.m * 100 + t.d < b.m * 100 + b.d ? 1 : 0);
  }
  function days(a, b) {
    return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000);
  }
  function nextBirthday(b, t) {
    const at = (y) => (isDate(y, b.m, b.d) ? { y, m: b.m, d: b.d } : { y, m: 3, d: 1 });
    const c = at(t.y);
    return days(t, c) > 0 ? c : at(t.y + 1);
  }

  // 学年の区切り：4月2日〜翌年4月1日生まれが同じ学年。その「4月2日側の年」を返す
  const cohort = (y, m, d) => (m * 100 + d >= 402 ? y : y - 1);
  const nendo = (t) => (t.m >= 4 ? t.y : t.y - 1);
  // cohort の人の、fy 年度の学年（留年・浪人なし）。大学4年より上は ''
  function gradeOf(c, fy) {
    const n = fy - c - 6;
    if (n < -6) return '';
    if (n === -6) return '';
    if (n <= -3) return `${n + 5}歳児クラス`;
    if (n <= 0) return ['年少', '年中', '年長'][n + 2];
    if (n <= 6) return `小学${n}年`;
    if (n <= 9) return `中学${n - 6}年`;
    if (n <= 12) return `高校${n - 9}年`;
    if (n <= 16) return `大学${n - 12}年`;
    return '';
  }
  // 入学・卒業の年月
  function schoolYears(c) {
    return [
      ['小学校 入学', c + 7, 4], ['小学校 卒業', c + 13, 3],
      ['中学校 入学', c + 13, 4], ['中学校 卒業', c + 16, 3],
      ['高校 入学', c + 16, 4], ['高校 卒業', c + 19, 3],
      ['大学・専門 入学', c + 19, 4], ['2年制 卒業', c + 21, 3],
      ['4年制大学 卒業', c + 23, 3],
    ].map(([label, y, m]) => ({ label, y, m, wareki: warekiOfDate(y, m, 1) }));
  }
  // 早見表の1行（year 年に、birth 年生まれの人）
  function row(birth, year) {
    const g1 = gradeOf(birth, year);
    const g2 = gradeOf(birth - 1, year);
    return { birth, wareki: warekiOfYear(birth), age: year - birth, eto: eto(birth), grade: g1, gradeEarly: g2 };
  }
  // 長寿のお祝い。man＝満年齢で祝う場合の生まれ年、kazoe＝数え年で祝う場合
  function celebrations(year) {
    return [['還暦', 60, 61], ['古希', 70, 70], ['喜寿', 77, 77], ['傘寿', 80, 80], ['米寿', 88, 88],
      ['卒寿', 90, 90], ['白寿', 99, 99], ['百寿', 100, 100]]
      .map(([name, man, kazoe]) => ({ name, man, kazoe, birthMan: year - man, birthKazoe: year - kazoe + 1 }));
  }

  // 早見表の中身（入力された文字は混ざらない。計算した値だけ）
  const OLDEST = 115;
  function rowsHtml(year) {
    let h = '';
    for (let b = year; b >= year - OLDEST; b--) {
      const r = row(b, year);
      const g = [r.grade, r.gradeEarly && r.gradeEarly !== r.grade ? `<small>早生まれ：${r.gradeEarly.replace('クラス', '')}</small>` : ''].filter(Boolean).join('');
      h += `<tr id="y${b}"${r.age % 10 === 0 ? ' class="ten"' : ''}><th scope="row">${b}</th><td>${r.wareki.join('<i>・</i><br>')}</td><td class="age">${r.age}</td><td>${r.eto.kanji}<small>${r.eto.yomi}</small></td><td class="gr">${g || '<span class="none">—</span>'}</td></tr>`;
    }
    return h;
  }
  function celebHtml(year) {
    return celebrations(year).map((c) => {
      const a = `${c.birthMan}年<small>${warekiOfYear(c.birthMan).join('・')}</small>`;
      const b = `${c.birthKazoe}年<small>${warekiOfYear(c.birthKazoe).join('・')}</small>`;
      return `<tr><th scope="row">${c.name}<small>${c.man}歳</small></th><td>${a}</td><td>${b}</td></tr>`;
    }).join('');
  }

  const api = { rowsHtml, celebHtml, ERAS, MIN_YEAR, eraOf, warekiOfDate, warekiOfYear, toSeireki, lastYearOf, eto, isDate, age, days, nextBirthday, cohort, nendo, gradeOf, schoolYears, row, celebrations };
  root.Koyomi = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
