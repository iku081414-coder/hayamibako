require('./koyomi.js'); const K = globalThis.Koyomi; const eq = require('node:assert').deepStrictEqual;
const D = (y, m, d) => ({ y, m, d });
// 元号の境目
eq(K.warekiOfDate(2019, 4, 30), '平成31年'); eq(K.warekiOfDate(2019, 5, 1), '令和元年');
eq(K.warekiOfDate(1989, 1, 7), '昭和64年'); eq(K.warekiOfDate(1989, 1, 8), '平成元年');
eq(K.warekiOfDate(1926, 12, 24), '大正15年'); eq(K.warekiOfDate(1926, 12, 25), '昭和元年');
eq(K.warekiOfDate(1912, 7, 29), '明治45年'); eq(K.warekiOfDate(1912, 7, 30), '大正元年');
eq(K.warekiOfYear(1989), ['昭和64年', '平成元年']); eq(K.warekiOfYear(2027), ['令和9年']); eq(K.warekiOfYear(1912), ['明治45年', '大正元年']);
eq(K.toSeireki('昭和', 50), 1975); eq(K.toSeireki('令和', 9), 2027); eq(K.lastYearOf('昭和'), 64); eq(K.lastYearOf('平成'), 31); eq(K.lastYearOf('大正'), 15); eq(K.lastYearOf('明治'), 45);
// 干支
eq(K.eto(2026).kanji, '午'); eq(K.eto(2027).kanji, '未'); eq(K.eto(2020).kanji, '子'); eq(K.eto(1900).kanji, '子');
// 年齢
eq(K.age(D(2000, 5, 3), D(2027, 5, 2)), 26); eq(K.age(D(2000, 5, 3), D(2027, 5, 3)), 27);
eq(K.age(D(2004, 2, 29), D(2027, 2, 28)), 22); eq(K.age(D(2004, 2, 29), D(2027, 3, 1)), 23);
eq(K.nextBirthday(D(2004, 2, 29), D(2026, 12, 26)), D(2027, 3, 1)); eq(K.nextBirthday(D(2004, 2, 29), D(2027, 12, 26)), D(2028, 2, 29));
eq(K.nextBirthday(D(2000, 12, 26), D(2026, 12, 26)), D(2027, 12, 26)); eq(K.days(D(2026, 12, 26), D(2027, 1, 1)), 6);
eq(K.isDate(2023, 2, 29), false); eq(K.isDate(2024, 2, 29), true);
// 学年：2020/4/2〜2021/4/1 生まれが 2027年4月に小1
eq(K.gradeOf(K.cohort(2020, 4, 2), 2027), '小学1年'); eq(K.gradeOf(K.cohort(2021, 4, 1), 2027), '小学1年');
eq(K.gradeOf(K.cohort(2020, 4, 1), 2027), '小学2年'); eq(K.gradeOf(K.cohort(2021, 4, 2), 2027), '年長');
eq(K.gradeOf(2023, 2027), '年少'); eq(K.gradeOf(2024, 2027), '2歳児クラス'); eq(K.gradeOf(2026, 2027), '0歳児クラス'); eq(K.gradeOf(2027, 2027), '');
eq(K.gradeOf(2011, 2027), '高校1年'); eq(K.gradeOf(2008, 2027), '大学1年'); eq(K.gradeOf(2004, 2027), '');
eq(K.nendo(D(2027, 3, 31)), 2026); eq(K.nendo(D(2027, 4, 1)), 2027);
// 1990/5/3 生まれ：高校卒業 2009年3月、大学卒業 2013年3月
const s = K.schoolYears(K.cohort(1990, 5, 3)); eq([s[0].y, s[5].y, s[5].wareki, s[8].y], [1997, 2009, '平成21年', 2013]);
// お祝い：2027年の還暦は1967年生まれ、数えの米寿は1940年生まれ
const c = K.celebrations(2027); eq([c[0].birthMan, c[0].birthKazoe, c[4].birthMan, c[4].birthKazoe], [1967, 1967, 1939, 1940]);
console.log('全部合格');
