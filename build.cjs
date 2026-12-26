// 使い方：node build.cjs 2027 … 早見表のページを、その年の表が入った状態で作り直す（毎年1月に1回）
const fs = require('node:fs');
const path = require('node:path');
require('./koyomi.js');
const K = globalThis.Koyomi;
const Y = Number(process.argv[2]);
if (!Y) throw new Error('年を付けて実行してください（例：node build.cjs 2027）');
const W = K.warekiOfYear(Y).join('・');
const E = K.eto(Y);
const t = fs.readFileSync(path.join(__dirname, 'nenrei/template.html'), 'utf8');
const vars = { Y, W, ETO: `${E.kanji}（${E.yomi}）`, ROWS: K.rowsHtml(Y), CELEB: K.celebHtml(Y), PREV: Y - 1, NEXT: Y + 1 };
const out = t.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in vars)) throw new Error(`知らない印：${k}`); return vars[k]; });
fs.writeFileSync(path.join(__dirname, 'nenrei/index.html'), out);
console.log(`nenrei/index.html を ${Y}年版で作りました（${(out.length / 1024).toFixed(0)}KB）`);
