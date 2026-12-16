'use strict';
const english = document.documentElement.lang === 'en';
const message = (ja, en) => english ? en : ja;
document.documentElement.classList.add('js');
const menu = document.querySelector('#navigation');
const toggle = document.querySelector('#toggle');
toggle.hidden = false;
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.onclick = () => setMenu(toggle.getAttribute('aria-expanded') !== 'true');
menu.onclick = () => setMenu(false);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
const filters = document.querySelectorAll('[data-type]');
for (const filter of filters) filter.onclick = () => {
  for (const item of document.querySelectorAll('[data-kind]')) {
    item.hidden = filter.dataset.type !== 'all' && !item.dataset.kind.split(' ').includes(filter.dataset.type);
  }
  for (const tab of filters) tab.setAttribute('aria-pressed', String(tab === filter));
};
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const players = document.querySelectorAll('video[data-auto]');
for (const video of players) {
  const control = document.querySelector('[aria-controls="' + video.id + '"]');
  let visible = false;
  let manual = false;
  let stopped = false;
  function update() {
    if (!visible || document.hidden || stopped || (!manual && (motion.matches || navigator.connection?.saveData))) {
      video.pause();
      return;
    }
    if (!video.hasAttribute('src')) video.src = (innerWidth >= 1000 && video.dataset.hd) || video.dataset.sd;
    video.play().catch(() => {});
  }
  function label() {
    control.setAttribute('aria-label', video.paused ? message('映像を再生','Play film') : message('映像を一時停止','Pause film'));
    control.textContent = video.paused ? '▶' : 'Ⅱ';
  }
  control.hidden = false;
  label();
  control.onclick = () => { manual = true; stopped = !video.paused; update(); };
  video.addEventListener('play', label);
  video.addEventListener('pause', label);
  const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; update(); });
  observer.observe(video);
  document.addEventListener('visibilitychange', update);
  motion.addEventListener('change', update);
}
const montage = document.querySelector('#signature');
function caption(time) {
  const current = Math.min(2, Math.floor(time / 5));
  document.querySelectorAll('.shotname').forEach((name, index) => name.hidden = index !== current);
  document.querySelector('#roll').textContent = '0' + (current + 1) + ' / 03';
}
if ('requestVideoFrameCallback' in montage) {
  function next(_, frame) { caption(frame.mediaTime); montage.requestVideoFrameCallback(next); }
  montage.requestVideoFrameCallback(next);
} else montage.addEventListener('timeupdate', () => caption(montage.currentTime));
// Keys are Tokyo business dates. The period after midnight belongs to the preceding evening.
const serviceExceptions = {'2027-01-01': null};
function serviceInfo(instant) {
  const local = new Date(instant.getTime() + 9 * 3600000);
  const hour = local.getUTCHours();
  const date = local.toISOString().slice(0,10);
  const evening = hour < 3 ? new Date(local.getTime() - 86400000).toISOString().slice(0,10) : date;
  if (serviceExceptions[evening] === null) return 'closed';
  const range = serviceExceptions[evening] || [18,27];
  const time = hour + local.getUTCMinutes() / 60 + (hour < 3 ? 24 : 0);
  return time >= range[0] && time < range[1] ? 'within' : 'outside';
}
function updateClock() {
  const now = new Date();
  const clock = new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Tokyo'}).format(now);
  const labels = {within:message('通常の営業時間内','Within usual hours'),outside:message('通常の営業時間外','Outside usual hours'),closed:message('休業日のご案内','Scheduled closing')};
  document.querySelector('.status').textContent = 'TOKYO ' + clock + ' · ' + labels[serviceInfo(now)];
  document.querySelector('#holidays').hidden = now < new Date('2026-12-01T00:00:00+09:00') || now >= new Date('2027-01-04T03:00:00+09:00');
}
updateClock();
setInterval(updateClock, 15000);
if (location.protocol === 'https:' && location.hostname === 'eorna.info') {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){window.dataLayer.push(arguments)};
  window.gtag('js', new Date()); window.gtag('config','G-F4JBQ8GK16');
  const tag = document.createElement('script'); tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-F4JBQ8GK16'; document.head.append(tag);
  document.querySelectorAll('[data-track]').forEach(link => link.addEventListener('click', () => {
    window.gtag('event','eorna_'+link.dataset.track+'_click',{language:document.documentElement.lang});
  }));
}
