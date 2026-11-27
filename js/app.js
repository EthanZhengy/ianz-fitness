'use strict';
/* Shell: navigation, rendering, boot. */

let currentView = 'home';
const TABS = [['home', '训练', 'train'], ['challenge', '计划', 'challenge'], ['library', '动作', 'library'], ['friends', '社区', 'square'], ['history', '历史', 'history'], ['me', '我的', 'me']];
const RENDER = { home: renderHome, challenge: renderChallenge, library: renderLibrary, history: renderHistory, me: renderMe, goals: renderGoals, workout: renderWorkout, friends: renderFriends, market: renderMarket };

function render() {
  registerCustomPrograms(state);
  applyTheme();
  if (!state.onboarded && !wiz) { startWizard(false); return; }
  const mode = wiz ? 'wizard' : currentView;
  document.body.dataset.mode = mode;
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${mode}`));
  $('.tabbar').innerHTML = TABS.map(([k, label, icon]) => `<button data-view="${k}" class="${currentView === k ? 'active' : ''}">${ICONS[icon]}<span>${label}</span>${k === 'friends' && social.incoming.length ? `<i class="dot-badge">${social.incoming.length}</i>` : ''}</button>`).join('');
  drawWkBubble();
  if (wiz) return renderWizard();
  try { RENDER[currentView](); } catch (err) {
    // never leave a blank page: show what happened and a way back
    console.error(err);
    const el = $(`#view-${currentView}`);
    if (el) el.innerHTML = `<div class="card center pad"><h2>这个页面出了点问题 😵</h2><p class="muted">数据没有丢，先回首页看看。如果一直这样，把这句发给我们：<br><code>${esc(String(err && err.message || err)).slice(0, 160)}</code></p>
      <button class="btn block" data-recover>回到训练首页</button></div>`;
  }
  if (restTimer) drawRest();
  syncWorkoutHistory();
  saveSession();
  updateBadge();
}

$('.tabbar').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-view]');
  if (!b) return;
  if (b.dataset.view === 'me' || b.dataset.view !== currentView) meSub = null;
  if (b.dataset.view === 'friends') return openFriends();
  currentView = b.dataset.view;
  render(); window.scrollTo(0, 0);
});
$('[data-fab]').addEventListener('click', openFabMenu);
document.addEventListener('click', (e) => {
  if (!e.target.closest('[data-recover]')) return;
  wkMode = 'plan'; currentView = 'home'; homeTab = 'today'; render(); window.scrollTo(0, 0);
});

bindCloud(); bindWizard(); bindHome(); bindSheet(); bindWorkout(); bindFree(); bindChallenge(); bindLibrary(); bindHistory(); bindNutrition(); bindSettings(); bindMe(); bindFriends(); bindCommunity(); bindMarket(); bindStories(); bindQuotes(); bindPush(); bindPhotos(); bindExHistory(); bindPlanImport(); bindGoals();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    reg.update();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update(); });
  }).catch(() => {});
  // A new version took over: reload once so the page runs the new code
  let reloaded = false;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } });
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    saveSession();
    if (restTimer && restTimer.unsent) { restTimer.unsent = false; syncRestAlert(); } // left the app in the last seconds
  }
  else if (!wiz) { scheduleReminders(); render(); }
});
addEventListener('pagehide', saveSession);
captureInvite();

// Launch screen stays ~1.3 s from page start, then fades out
(function hideSplash() {
  const el = document.getElementById('splash');
  if (!el) return;
  const off = (state.appearance || {}).splash === false;
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 450); }, off ? 0 : Math.max(0, 1300 - performance.now()));
})();
startI18n();
cloudInit();
restoreSession();
render();
handleDeepLink();
setTimeout(syncPushSoon, 4000); // refresh the server's reminder schedule on every launch
scheduleReminders();
