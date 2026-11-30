// Spaced Cards landing page. Motion here is functional: the hero deck shows the real review gesture
// (flip, rate, next card), and scroll reveals only sequence content as it arrives.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scroll reveals
const seen = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('[data-reveal], [data-hang]').forEach((el) => seen.observe(el));

// Hero deck
const WORDS = [
  { word: '木漏れ日', reading: 'komorebi', meaning: 'Sunlight filtering through leaves' },
  { word: 'ありがとう', reading: 'arigatō', meaning: 'Thank you' },
  { word: '積読', reading: 'tsundoku', meaning: 'Buying books and letting them pile up unread' },
  { word: '一期一会', reading: 'ichigo ichie', meaning: 'One time, one meeting' },
];
const stage = document.querySelector('[data-deck]');
const rate = document.querySelector('[data-rate]');
if (stage && rate) {
  const order = WORDS.map((w, i) => {
    const el = document.createElement('div');
    el.className = 'card';
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', `Flashcard: ${w.word}. Press to flip.`);
    el.innerHTML = `<div class="inner"><div class="face front"><span class="word" lang="ja">${w.word}</span><span class="reading">${w.reading}</span><span class="hint">Tap to flip</span></div><div class="face back"><span class="meaning">${w.meaning}</span></div></div>`;
    stage.appendChild(el);
    return el;
  });
  let touched = false, timers = [];
  const layout = () => order.forEach((c, i) => { c.dataset.pos = i < 3 ? i : 3; });
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const top = () => order[0];
  const setRate = (on) => rate.classList.toggle('on', on);

  function flip() {
    const t = top();
    if (t.classList.contains('gone')) return;
    t.classList.toggle('flipped');
    setRate(t.classList.contains('flipped'));
  }
  function next() {
    const t = top();
    if (t.classList.contains('gone')) return;
    setRate(false);
    order.push(order.shift());
    layout();
    t.classList.add('gone');
    setTimeout(() => {
      const inner = t.querySelector('.inner');
      t.style.transition = 'none'; inner.style.transition = 'none';
      t.classList.remove('gone', 'flipped');
      void t.offsetWidth;
      t.style.transition = ''; inner.style.transition = '';
    }, reduce ? 50 : 700);
  }
  order.forEach((c) => {
    c.addEventListener('click', () => { if (c === top()) { touched = true; clear(); flip(); } });
    c.addEventListener('keydown', (e) => { if (c === top() && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); touched = true; clear(); flip(); } });
  });
  rate.addEventListener('click', (e) => { if (e.target.closest('button')) { touched = true; clear(); next(); } });
  layout();

  // Gentle autoplay while the deck is visible and nobody has touched it.
  let visible = false;
  const tick = () => {
    if (touched || !visible || reduce) return;
    later(() => { if (touched) return; flip(); later(() => { if (touched) return; next(); later(tick, 600); }, 2600); }, 3000);
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; clear(); if (visible) tick(); }, { threshold: 0.5 }).observe(stage);
}

// Demo frame: hide scrollbars inside the embedded app and keep wheel scrolling from hijacking the page.
const demo = document.querySelector('.phone iframe');
if (demo) {
  const calm = () => {
    try {
      const d = demo.contentDocument;
      if (!d || d.getElementById('calm-scroll')) return;
      const s = d.createElement('style');
      s.id = 'calm-scroll';
      s.textContent = '*{scrollbar-width:none;overscroll-behavior:none}*::-webkit-scrollbar{display:none}';
      d.head.appendChild(s);
    } catch { /* cross-origin: leave as is */ }
  };
  demo.addEventListener('load', calm);
  if (demo.contentDocument?.readyState === 'complete') calm();
}
