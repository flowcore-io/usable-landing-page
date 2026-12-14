// Manual carousel. Keep both the public site and its primary heading usable without JS.
(() => {
  const hero = document.querySelector('.hero[data-slide]');
  if (!hero || document.documentElement.dataset.localeRedirecting) return;
  const find = (selector) => hero.querySelector(selector);
  const toggle = find('.jump'),
    slides = find('.slides'),
    pause = find('.pause');
  function show(guide) {
    hero.dataset.slide = guide ? '1' : '0';
    find('.original').inert = guide;
    find('.guide').inert = !guide;
    hero.setAttribute('aria-labelledby', guide ? 'guide-question' : 'hero-title');
    toggle.querySelector('span').textContent = guide ? toggle.dataset.back : toggle.dataset.next;
  }
  function selectSlide(guide) {
    show(guide);
    window.history.replaceState(window.history.state, '', location.pathname + location.search + (guide ? '#guide' : ''));
  }
  if (location.hash === '#guide') {
    hero.classList.add('returning');
    show(true);
    requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.remove('returning')));
  }
  window.addEventListener('hashchange', () => show(location.hash === '#guide'));
  toggle.onclick = () => selectSlide(hero.dataset.slide === '0');
  hero.addEventListener('keydown', (event) => {
    if (event.target.closest('input,select') || event.altKey || event.metaKey || event.ctrlKey) return;
    if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    toggle.focus({ preventScroll: true });
    selectSlide(event.key === 'ArrowRight');
  });
  let start;
  slides.addEventListener(
    'touchstart',
    (event) => {
      start = event.touches.length === 1 && !event.target.closest('input,select') ? event.touches[0] : null;
    },
    { passive: true },
  );
  slides.addEventListener(
    'touchend',
    (event) => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.clientX,
        dy = event.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.6) selectSlide(dx < 0);
    },
    { passive: true },
  );
  pause.onclick = () => {
    const paused = hero.classList.toggle('paused');
    pause.setAttribute('aria-label', paused ? pause.dataset.resume : pause.dataset.pause);
    pause.textContent = paused ? '▶' : 'Ⅱ';
  };
  if ('IntersectionObserver' in window)
    new IntersectionObserver(([entry]) => {
      hero.classList.toggle('offscreen', !entry.isIntersecting);
    }).observe(hero);
  const sample = find('.sample'),
    note = find('#guide-demo'),
    form = find('.field');
  const question = find('#guide-question'),
    intro = find('#guide-intro'),
    input = find('.field input');
  const levels = hero.querySelectorAll('[data-experience]');
  for (const level of levels) {
    level.onclick = () => {
      const selected = level.getAttribute('aria-pressed') !== 'true';
      for (const item of levels) item.setAttribute('aria-pressed', String(selected && item === level));
    };
  }
  for (const example of hero.querySelectorAll('[data-ask]')) {
    example.onclick = () => {
      input.value = example.dataset.ask;
      form.requestSubmit();
    };
  }
  // Recheck after Back and when another tab saves or forgets a page.
  function updateSavedLink() {
    const link = find('.open-saved');
    link.hidden = true;
    try {
      const saved = JSON.parse(localStorage.getItem('usable-page-v1-halo-' + document.documentElement.lang));
      const results = saved?.results ?? [saved?.result];
      if (saved?.until > Date.now() && Array.isArray(results) && results.length &&
          results.every(r => r?.kind === 'composed' && Array.isArray(r.pieces))) link.hidden = false;
    } catch { /* Storage is optional. */ }
  }
  updateSavedLink();
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) updateSavedLink();
  });
  window.addEventListener('storage', updateSavedLink);
  const heading = [...question.childNodes];
  const answer = find('.answer'),
    day = find('#guide-day');
  day.onchange = () => (answer.textContent = answer.dataset.prefix + day.value + answer.dataset.suffix);
  sample.onclick = () => {
    const open = note.hidden;
    note.hidden = !open;
    find('.guide-start').hidden = open;
    sample.setAttribute('aria-expanded', String(open));
    sample.title = open ? sample.dataset.backLabel : sample.dataset.openLabel;
    sample.firstElementChild.hidden = open;
    sample.lastElementChild.hidden = !open;
    intro.textContent = open ? intro.dataset.demo : intro.dataset.text;
    if (open) {
      question.textContent = intro.dataset.exampleTitle;
      day.onchange();
      day.focus({ preventScroll: true });
      day.scrollIntoView({ block: 'nearest' });
    } else {
      question.replaceChildren(...heading);
      input.focus();
    }
  };
  // A one-use handoff keeps the introduction out of URLs, analytics and referrers.
  // If storage is disabled, keep the draft on the homepage and explain the limitation.
  form.onsubmit = (event) => {
    if (!input.value.trim()) {
      event.preventDefault();
      input.focus();
      return;
    }
    const token = Array.from(crypto.getRandomValues(new Uint32Array(4)), (v) =>
      v.toString(16).padStart(8, '0'),
    ).join('');
    try {
      sessionStorage.setItem(
        'usable-intro',
        JSON.stringify({
          token,
          text: input.value.trim(),
          experience: find('[data-experience][aria-pressed=true]')?.dataset.experience,
          lang: document.documentElement.lang,
          until: Date.now() + 60000,
          paused: hero.classList.contains('paused'),
        }),
      );
    } catch {
      event.preventDefault();
      find('.storage-error').hidden = false;
      return;
    }
    event.preventDefault();
    location.assign(form.action + '#' + token);
  };

  // The light field is painted once. Two planes drift independently behind the type.
  function lights(canvas, back) {
    const w = 1600,
      h = 1000;
    const scale = Math.min(1.4, Math.max(0.55, (innerWidth * devicePixelRatio) / w));
    canvas.width = w * scale;
    canvas.height = h * scale;
    const c = canvas.getContext('2d');
    if (!c) return;
    c.scale(scale, scale);
    let seed = back ? 31022 : 156;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const dot = (x, y, r, col, a) => {
      c.globalAlpha = a;
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    };
    function glow(x, y, rx, ry, rgb, opacity) {
      c.save();
      c.translate(x, y);
      c.scale(rx, ry);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, 'rgba(' + rgb + ',1)');
      g.addColorStop(0.4, 'rgba(' + rgb + ',0.5)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      c.globalAlpha = opacity;
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    function ribbon(x, t) {
      if (back)
        return (
          800 -
          330 * Math.sin((x - 405) / 485) -
          105 * Math.sin(x / 177 + 1.1) +
          t * (120 * Math.cos((x - 270) / 245) + 43) -
          x * 0.095
        );
      return (
        788 -
        610 / (1 + Math.exp((809 - x) / 100)) +
        95 * Math.sin((x - 360) / 127) +
        t * (76 + 144 * Math.sin(x / 185 - 0.6)) +
        35 * t * t
      );
    }
    c.globalCompositeOperation = 'lighter';
    if (back) {
      glow(1160, 435, 705, 630, '18,87,160', 0.45);
      glow(770, 666, 500, 450, '20,80,148', 0.27);
      glow(1470, 310, 480, 390, '39,110,183', 0.3);
    }
    for (let i = 0; i < 112; i++) {
      let x = (i * w) / 111,
        y = ribbon(x, 0.04);
      glow(x, y, 95, 105, back ? '29,88,150' : '35,127,223', back ? 0.008 : 0.014);
    }
    const fade = c.createLinearGradient(0, 0, w, 0);
    for (const [at, color] of [
      [0, '#295d92'],
      [0.32, '#387dc2'],
      [0.48, '#65b8ff'],
      [0.62, '#347cbf'],
      [0.88, '#458ccc'],
      [1, '#80caff'],
    ])
      fade.addColorStop(at, color);
    for (let i = 0; i < 92; i++) {
      const t = (i / 91 - 0.5) * 2,
        peak = Math.exp(-9 * t * t);
      c.globalAlpha = (0.04 + 0.12 * peak) * (0.4 + rnd()) * (back ? 0.66 : 1);
      c.lineWidth = 0.45 + rnd() * 0.7;
      c.strokeStyle = fade;
      c.beginPath();
      for (let x = 0; x <= w; x += 4) c.lineTo(x, ribbon(x, t));
      c.stroke();
    }
    for (let i = 0; i < 6000; i++) {
      let x = rnd() * w,
        t = (rnd() + rnd() - 1) * 1.4,
        y = ribbon(x, t) + (rnd() - 0.5) * rnd() ** 3 * 180;
      const gold = rnd() > 0.966;
      dot(x, y, 0.2 + rnd() ** 4 * 1.2, gold ? '#fcaf2a' : '#72bfff', (back ? 0.2 : 0.45) * rnd() ** 2);
    }
    for (let i = 0; i < 40; i++) {
      let x = 280 + rnd() * 1350,
        y = ribbon(x, rnd() * 2 - 1) + rnd() * 120 - 60,
        amber = i % 4 === 0;
      glow(x, y, 12, 12, amber ? '252,162,26' : '91,169,255', 0.22);
      dot(x, y, 0.9 + rnd() * 1.5, amber ? '#fcaf2a' : '#a4d4ff', back ? 0.33 : 0.85);
    }
  }
  lights(document.querySelector('#far'), true);
  lights(document.querySelector('#near'), false);
})();
