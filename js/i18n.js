'use strict';
/*
 * English mode. The app is written in Chinese; in English mode every piece of text that reaches the page is translated
 * on the way (text nodes, placeholders, labels, tooltips, toasts and the browser's confirm / prompt dialogs):
 *   1. patterns with numbers (第 3 周 → Week 3, 4 组 → 4 sets, 11月27日 → Nov 27 …),
 *   2. the phrase dictionary I18N_EN (js/i18n-en.js, every piece of text in the source) plus exercise names from the photo
 *      library, longest phrase first,
 *   3. a small glossary for single words, then Chinese punctuation.
 * Text people wrote themselves (posts, comments, notes) is left as written. The language is per device (localStorage).
 */
const LANG_KEY = 'ianz-lang';
const appLang = () => { try { return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'zh'; } catch { return 'zh'; } };
const isEn = () => appLang() === 'en';
function setAppLang(lang) {
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* private mode */ }
  location.reload(); // everything renders again in the new language
}

const CJK_RE = /[㐀-鿿]/;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WD_EN = { 一: 'Mon', 二: 'Tue', 三: 'Wed', 四: 'Thu', 五: 'Fri', 六: 'Sat', 日: 'Sun', 天: 'Sun' };
const CN_DIGIT = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
const I18N_PATTERNS = [
  [/(\d{1,2})\s*月\s*(\d{1,2})\s*日\s*起/g, (m, mo, d) => `from ${MONTHS[mo - 1]} ${d}`],
  [/(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/g, (m, y, mo, d) => `${MONTHS[mo - 1]} ${d}, ${y}`],
  [/(\d{1,2})\s*月\s*(\d{1,2})\s*日/g, (m, mo, d) => `${MONTHS[mo - 1]} ${d}`],
  [/(\d{4})\s*年/g, '$1'],
  [/(\d{1,2})\s*月(?!份)/g, (m, mo) => (mo >= 1 && mo <= 12 ? MONTHS[mo - 1] : m)],
  [/周([一二三四五六日天])/g, (m, d) => WD_EN[d]],
  [/星期([一二三四五六日天])/g, (m, d) => WD_EN[d]],
  [/第\s*(\d+)\s*\/\s*(\d+)\s*周/g, 'Week $1/$2'],
  [/第\s*(\d+)\s*[–-]\s*(\d+)\s*周/g, 'Weeks $1–$2'],
  [/第\s*(\d+)\s*周/g, 'Week $1'],
  [/第\s*(\d+)\s*轮/g, 'Round $1'],
  [/第\s*(\d+)\s*循环/g, 'Cycle $1'],
  [/第\s*(\d+)\s*练/g, 'Session $1'],
  [/第\s*(\d+)\s*天/g, 'Day $1'],
  [/第\s*(\d+)\s*组/g, 'Set $1'],
  [/第\s*(\d+)\s*次/g, 'Attempt $1'],
  [/循环([一二三四五六])/g, (m, d) => `Cycle ${CN_DIGIT[d]}`],
  [/一周\s*(\d+)\s*练/g, '$1×/week'],
  [/(\d+)\s*个训练日/g, '$1 training days'],
  [/(\d+)\s*个动作/g, '$1 exercises'],
  [/(\d+)\s*个循环/g, '$1 cycles'],
  [/(\d+)\s*个进行中/g, '$1 in progress'],
  [/(\d+)\s*组\s*[×x]\s*([\d.]+(?:\s*[–-]\s*[\d.]+)?)/g, '$1 × $2'],
  [/(\d+)\s*组/g, (m, n) => `${n} set${n === '1' ? '' : 's'}`],
  [/(\d+)\s*次训练/g, '$1 workouts'],
  [/(\d+)\s*次/g, '$1 reps'],
  [/(\d+)\s*周/g, (m, n) => `${n} week${n === '1' ? '' : 's'}`],
  [/(\d+)\s*轮/g, (m, n) => `${n} round${n === '1' ? '' : 's'}`],
  [/(\d+)\s*天/g, (m, n) => `${n} day${n === '1' ? '' : 's'}`],
  [/(\d+)\s*分钟/g, '$1 min'],
  [/(\d+)\s*分(\d+)\s*秒/g, '$1 min $2 s'],
  [/(\d+)\s*秒/g, '$1 s'],
  [/(\d+)\s*小时/g, '$1 h'],
  [/(\d+(?:\.\d+)?)\s*吨/g, '$1 t'],
  [/(\d+(?:\.\d+)?)\s*公里/g, '$1 km'],
  [/(\d+(?:\.\d+)?)\s*千卡/g, '$1 kcal'],
  [/(\d+(?:\.\d+)?)\s*公斤/g, '$1 kg'],
  [/(\d+)\s*个/g, '$1'],
  [/(\d+)\s*人/g, '$1 people'],
];
// single words left over after the phrase dictionary
const I18N_GLOSSARY = {
  标记: 'Mark', 加一组: 'Add set', 删一组: 'Remove set', 起: 'from', 本周: 'this week', 下周: 'next week', 上周: 'last week', 今天: 'today', 明天: 'tomorrow', 昨天: 'yesterday', 本轮: 'this round',
  循环: 'cycle', 周: 'week', 轮: 'round', 组: 'sets', 次: 'reps', 天: 'days', 练: 'session', 休: 'rest', 休息: 'Rest',
  推: 'Push', 拉: 'Pull', 腿: 'Legs', 胸: 'Chest', 背: 'Back', 肩: 'Shoulders', 手臂: 'Arms', 二头: 'Biceps', 三头: 'Triceps',
  核心: 'Core', 臀: 'Glutes', 臀部: 'Glutes', 小腿: 'Calves', 全身: 'Full body', 上肢: 'Upper body', 下肢: 'Lower body',
  主项: 'Main lift', 辅助: 'Accessory', 热身: 'Warm-up', 减载: 'Deload', 卧推: 'Bench press', 深蹲: 'Squat', 硬拉: 'Deadlift',
  推举: 'Overhead press', 窄推: 'Close-grip bench', 训练: 'Workout', 计划: 'Plan', 完成: 'Done', 未完成: 'Not done', 已完成: 'Done',
  正常: 'Normal', 疲劳: 'Tired', 测试: 'Test', 模板: 'Template', 自定义: 'Custom', 喜欢: 'Like', 不做: 'Skip', 删除: 'Delete',
  保存: 'Save', 取消: 'Cancel', 确定: 'OK', 编辑: 'Edit', 修改: 'Edit', 添加: 'Add', 分享: 'Share', 返回: 'Back', 关闭: 'Close',
  更多: 'More', 全部: 'All', 我: 'me', 和: 'and', 或: 'or', 的: '', 了: '', 吗: '?', 个: '', 约: '~', 共: 'total',
};
const I18N_PUNCT = [[/，/g, ', '], [/；/g, '; '], [/：/g, ': '], [/。/g, '. '], [/！/g, '! '], [/？/g, '? '], [/、/g, ', '],
  [/「|『|“/g, '“'], [/」|』|”/g, '”'], [/（/g, ' ('], [/）/g, ') '], [/《/g, '“'], [/》/g, '”'], [/～/g, '~'], [/—/g, '—'], [/…/g, '…']];

// whole texts that read better than the sum of their pieces
const I18N_FIX = { 本周安排: "This week", 本循环安排: "This cycle", 本轮安排: "This round", 饮食记录: 'Food log', 训练: 'Workout' };
let i18nDict = null, i18nRe = null, i18nNumRe = null, i18nGlossRe = null;
const i18nCache = new Map();
const i18nOut = new Set(); // results already on the page: never translate them again (the observer would loop)
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function buildI18n() {
  i18nDict = Object.assign({}, typeof I18N_EN !== 'undefined' ? I18N_EN : {}, I18N_FIX);
  // names shown without their note in brackets (高脚杯深蹲（哑铃） → 高脚杯深蹲)
  Object.keys(i18nDict).forEach((k) => {
    const base = k.replace(/（[^）]*）$/, '');
    if (base !== k && base.length > 1 && !i18nDict[base]) i18nDict[base] = String(i18nDict[k]).replace(/\s*\([^)]*\)\s*$/, '');
  });
  if (typeof EXDB !== 'undefined') EXDB.forEach((e) => { if (e.en && e.name && !i18nDict[e.name]) i18nDict[e.name] = e.en; });
  const keys = Object.keys(i18nDict).filter((k) => CJK_RE.test(k) && k.length > 1 && i18nDict[k] !== '').sort((a, b) => b.length - a.length);
  i18nRe = keys.length ? new RegExp(keys.map(escRe).join('|'), 'g') : null;
  // phrases with numbers inside (week names like 高难度 3 次组) go before the number patterns
  const numKeys = keys.filter((k) => /\d/.test(k));
  i18nNumRe = numKeys.length ? new RegExp(numKeys.map(escRe).join('|'), 'g') : null;
  i18nGlossRe = new RegExp(Object.keys(I18N_GLOSSARY).sort((a, b) => b.length - a.length).map(escRe).join('|'), 'g');
  i18nCache.clear();
}
/* \u0001 … \u0002 wrap each replacement so the joins between English pieces get spaces. */
const mark = (s) => `\u0001${s}\u0002`;
function tr(text) {
  if (!text || !CJK_RE.test(text) || i18nOut.has(text)) return text;
  if (i18nCache.has(text)) return i18nCache.get(text);
  if (!i18nDict) buildI18n();
  const lead = text.match(/^\s*/)[0], trail = text.match(/\s*$/)[0];
  let s = text.trim();
  if (i18nDict[s] != null) s = i18nDict[s];
  else {
    if (i18nNumRe) s = s.replace(i18nNumRe, (m) => mark(i18nDict[m]));
    I18N_PATTERNS.forEach(([re, to]) => { s = s.replace(re, (...a) => mark(typeof to === 'function' ? to(...a) : to.replace(/\$(\d)/g, (m, i) => a[i]))); });
    if (i18nRe) s = s.replace(i18nRe, (m) => mark(i18nDict[m]));
    s = s.replace(i18nGlossRe, (m) => mark(I18N_GLOSSARY[m]));
    I18N_PUNCT.forEach(([re, to]) => { s = s.replace(re, to); });
    s = s.replace(/\u0002\u0001/g, ' ').replace(/([A-Za-z0-9%)+])\u0001(?=[A-Za-z0-9(])/g, '$1 ').replace(/\u0002(?=[A-Za-z0-9(])/g, ' ')
      .replace(/[\u0001\u0002]/g, '').replace(/ {2,}/g, ' ').replace(/ ([,.;:!?)])/g, '$1').replace(/\( /g, '(').trim();
    if (s && /^[a-z]/.test(s) && !/^[a-z]+\s*[\d(]/.test(s)) s = s[0].toUpperCase() + s.slice(1);
  }
  const out = lead + s + trail;
  if (i18nCache.size > 5000) { i18nCache.clear(); i18nOut.clear(); }
  i18nCache.set(text, out);
  i18nOut.add(out);
  return out;
}

/* ---------- applying it to the page ---------- */
const I18N_ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'data-tip'];
const I18N_SKIP = 'script, style, textarea, input, [data-noi18n], .cm-body, .cm-cmt-body, .pre, .eh-note, .st-caption, .sv-caption';
function translateTree(root) {
  if (!root || !isEn()) return;
  if (root.nodeType === 3) { translateText(root); return; }
  if (root.nodeType !== 1 || root.closest && root.closest(I18N_SKIP)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (CJK_RE.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest(I18N_SKIP)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  const nodes = [];
  while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(translateText);
  [root, ...root.querySelectorAll('[placeholder], [aria-label], [title], [alt], [data-tip]')].forEach((el) => {
    if (el.closest && el.closest('[data-noi18n]')) return;
    I18N_ATTRS.forEach((a) => { const v = el.getAttribute && el.getAttribute(a); if (v && CJK_RE.test(v)) { const t = tr(v); if (t !== v) el.setAttribute(a, t); } });
  });
}
function translateText(n) {
  if (!CJK_RE.test(n.nodeValue) || (n.parentElement && n.parentElement.closest(I18N_SKIP))) return;
  const v = tr(n.nodeValue);
  if (v !== n.nodeValue) n.nodeValue = v;
}
function startI18n() {
  document.documentElement.lang = isEn() ? 'en' : 'zh-CN';
  if (!isEn()) return;
  document.title = 'Ianz Fitness · Strength training plans';
  const load = () => {
    buildI18n();
    translateTree(document.body);
    new MutationObserver((list) => list.forEach((m) => {
      if (m.type === 'characterData') translateText(m.target);
      else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); if (v && CJK_RE.test(v)) { const t = tr(v); if (t !== v) m.target.setAttribute(m.attributeName, t); } }
      else m.addedNodes.forEach(translateTree);
    })).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: I18N_ATTRS });
  };
  // native dialogs
  const c = window.confirm, p = window.prompt, a = window.alert;
  window.confirm = (msg) => c.call(window, tr(String(msg)));
  window.prompt = (msg, def) => p.call(window, tr(String(msg)), def);
  window.alert = (msg) => a.call(window, tr(String(msg)));
  if (typeof I18N_EN !== 'undefined') return load();
  const s = document.createElement('script');
  s.src = `js/i18n-en.js?v=${typeof APP_VERSION !== 'undefined' ? APP_VERSION : ''}`;
  s.onload = load;
  s.onerror = load; // offline without the dictionary: patterns and glossary still help
  document.head.appendChild(s);
}
// the photo library loads later: its exercise names join the dictionary then
function i18nRefresh() { if (isEn() && i18nDict) { buildI18n(); if (typeof render === 'function') render(); } }
// 语言 / Language buttons (我的 → 外观, and the welcome page)
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-lang]');
  if (b && b.dataset.lang !== appLang()) setAppLang(b.dataset.lang);
});
