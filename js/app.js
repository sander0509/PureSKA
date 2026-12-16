/* ==========================================================================
   PureSKA – interactie
   - Scènes: op desktop één scherm tegelijk (wiel, pijltjes, swipe, stipjes)
   - Op mobiel/tablet: scherm-voor-scherm scrollen met animaties
   - Bewegende (en prikbare) bubbels
   - Shop-paneel met zoeken, filteren en sorteren
   - Productkaarten: hover = andere foto + ingrediënten
   - Winkelwagen met teller tot gratis verzending (€ 70)
   ========================================================================== */
(() => {
  'use strict';

  const IMG_BASE = 'https://primary.jwwb.nl/public/m/n/k/temp-oujpaouzzttwcrmkzzig/';
  const FREE_SHIPPING = 70;
  const SHIPPING = 4.5; // verzendkosten op pureska.nl onder de € 70
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const img = (file, w = 600) => IMG_BASE + file + '?enable-io=true&width=' + w;
  const euro = n => '€ ' + n.toFixed(2).replace('.', ',');
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PRODUCTS = window.PRODUCTS || [];
  const BY_ID = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));

  /* ---------- Categorieën (namen en teksten van pureska.nl) ---------- */
  const CATS = {
    raam:        { name: 'Raamreiniging', group: 'hara', intro: 'Met enkel water en een druppel verzorgingsmiddel een glashelder resultaat zonder strepen.' },
    vloer:       { name: 'Vloerreiniging', group: 'hara', intro: 'Het doordachte Ha-Ra vloersysteem reinigt tot diep in de poriën van de vloer, met minimale toevoeging van water.' },
    doeken:      { name: 'Doeken & handschoenen', group: 'hara', intro: 'Microvezels van topkwaliteit: neem vuil, vet en stof moeiteloos op zonder agressieve chemicaliën.' },
    middelen:    { name: 'Schoonmaakmiddelen', group: 'hara', intro: 'Geconcentreerde, milieuvriendelijke middelen: met slechts enkele druppels zuiver en streeploos schoon. Eén fles gaat maanden mee.' },
    matten:      { name: 'Deurmatten', group: 'hara', intro: 'Houd vuil en vocht buiten de deur. De speciale vezelstructuur neemt zand, vuil en vocht direct op bij de entree.' },
    sets:        { name: 'Sets & starterssets', group: 'hara', intro: 'Perfect op elkaar afgestemde vezels en reinigers, samengesteld op basis van jarenlange ervaring. Zo begin je direct goed.' },
    shampoo:     { name: 'Shampoo bars', group: 'care', area: 'Haar', intro: 'Sulfaatvrij, vegan en met de hand gemaakt in Nederland. Eén bar van 65 g vervangt 2 tot 3 flessen shampoo.' },
    conditioner: { name: 'Conditioner bars', group: 'care', area: 'Haar', intro: 'Sheaboter en kokosolie als voedende basis, plantaardige keratine voor herstel en vitamine B5 voor hydratatie.' },
    haarmasker:  { name: 'Haarmaskers', group: 'care', area: 'Haar', intro: 'Diepe voeding, glans en herstel. Vrij van siliconen en parabenen.' },
    proef:       { name: 'Proefpakketten', group: 'care', area: 'Haar', intro: 'Een mini shampoo bar en mini conditioner bar: ontdek op je eigen tempo welke geur bij je past.' },
    body:        { name: 'Body bars', group: 'care', area: 'Lichaam', intro: 'Vaste douchezeep met sheaboter, mangoboter en cacaoboter. Elke bar (120 g) vervangt 3 flessen douchegel.' },
    zeep:        { name: 'Ambachtelijke zeep', group: 'care', area: 'Lichaam', intro: 'Seizoenszepen, met liefde en vakmanschap handgemaakt.' },
    deo:         { name: 'Deodorant', group: 'care', area: 'Lichaam', intro: 'Aluminiumvrij en zacht voor de huid. Eén natuurlijke deodorantcrème gaat maandenlang mee.' },
    masker:      { name: 'Kleimaskers', group: 'care', area: 'Gezicht', intro: 'Pure klei die onzuiverheden mild verwijdert. Geen synthetische parfums, parabenen of microplastics.' },
    konjac:      { name: 'Konjac sponzen', group: 'care', area: 'Gezicht', intro: '100% plantaardig, van de vezels van de konjacwortel. Reinigt mild en exfolieert zachtjes.' },
    lip:         { name: 'Lippenbalsem', group: 'care', area: 'Gezicht', intro: 'Voedende plantaardige boters en oliën. Geen paraffine en geen minerale oliën.' },
    olie:        { name: 'Etherische oliën', group: 'care', area: 'Rust', intro: 'De pure essentie van planten, voor in de diffuser, in bad of op je huid.' },
    accessoires: { name: 'Accessoires', group: 'care', area: 'Extra', intro: 'Zeepplankjes en zeepzakjes houden je bars droog, zodat ze langer meegaan.' },
    pakketten:   { name: 'Advies & pakketten', group: 'pakketten', intro: 'Zorgvuldig samengestelde pakketten: ideaal om cadeau te doen of om zelf te proberen.' },
  };
  const GROUPS = {
    hara: { name: 'Ha-Ra producten', eyebrow: 'Schoon huis', intro: 'Kies voor Ha-Ra en je kiest niet voor nóg een schoonmaakmiddel, maar voor een compleet andere manier van schoonmaken.', cats: ['raam', 'vloer', 'doeken', 'middelen', 'matten', 'sets'] },
    care: { name: 'Natuurlijke verzorging', eyebrow: 'Verzorging', intro: 'Handgemaakte bars en pure verzorging, met ingrediënten die je begrijpt.', cats: ['shampoo', 'conditioner', 'haarmasker', 'proef', 'body', 'zeep', 'deo', 'masker', 'konjac', 'lip', 'olie', 'accessoires'] },
    pakketten: { name: 'Advies & pakketten', eyebrow: 'Pakketten', intro: CATS.pakketten.intro, cats: ['pakketten'] },
    all: { name: 'Het hele assortiment', eyebrow: 'Assortiment', intro: 'Alles van PureSKA op één plek. Zoek op productnaam, geur of ingrediënt.', cats: [] },
    sale: { name: 'Pure voordeeltjes', eyebrow: 'Aanbiedingen', intro: 'Wisselende aanbiedingen op zorgvuldig geselecteerde producten.', cats: [] },
  };
  const inCat = (p, c) => p.c.includes(c);
  const inGroup = (p, g) => g === 'all' || (g === 'sale' ? !!p.o : GROUPS[g].cats.some(c => inCat(p, c)));
  const productsIn = key => PRODUCTS.filter(p => CATS[key] ? inCat(p, key) : inGroup(p, key));

  /* ==========================================================================
     Scènes
     ========================================================================== */
  const scenes = $$('.scene');
  const desktopMQ = matchMedia('(min-width: 961px) and (min-height: 600px)');
  let current = 0, lock = false, mode = '';
  const overlayOpen = () => !!document.querySelector('.shop.show, .modal.show, .cart.show');
  let profile = {};
  try { profile = JSON.parse(localStorage.getItem('pureska-profile')) || {}; } catch (_) { profile = {}; }
  const saveProfile = () => localStorage.setItem('pureska-profile', JSON.stringify(profile));

  function setTheme(i) {
    const theme = scenes[i].dataset.theme;
    document.body.className = document.body.className.replace(/theme-\S+/g, '').trim() + ' theme-' + theme;
    $$('.dots button').forEach((b, j) => b.classList.toggle('is-active', j === i));
    $$('.mainnav a').forEach(a => a.classList.toggle('is-active', +a.dataset.goto === i));
    bubbles.setTheme(theme);
  }

  function go(i, fromHash) {
    i = Math.max(0, Math.min(scenes.length - 1, i));
    if (mode === 'flow') {
      scenes[i].scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      return;
    }
    if (i === current && scenes[i].classList.contains('is-active')) return;
    current = i;
    scenes.forEach((s, j) => {
      s.classList.toggle('is-active', j === i);
      s.classList.toggle('is-above', j < i);
      s.setAttribute('aria-hidden', j === i ? 'false' : 'true');
      if (j === i) $('.scene-inner', s).scrollTop = 0;
    });
    setTheme(i);
    if (!fromHash) history.replaceState(null, '', '#' + scenes[i].id);
    lock = true;
    setTimeout(() => (lock = false), 950);
  }

  function setMode() {
    const next = desktopMQ.matches ? 'scenes' : 'flow';
    if (next === mode) return;
    mode = next;
    document.documentElement.classList.toggle('mode-scenes', mode === 'scenes');
    document.documentElement.classList.toggle('mode-flow', mode === 'flow');
    if (mode === 'scenes') {
      scenes.forEach(s => s.setAttribute('aria-hidden', 'true'));
      const c = current; current = -1; go(c, true);
    } else {
      scenes.forEach(s => { s.classList.remove('is-above'); s.removeAttribute('aria-hidden'); });
    }
  }

  // Wiel: wissel van scène, tenzij de scène zelf nog kan scrollen
  let wheelAcc = 0, wheelTimer;
  addEventListener('wheel', e => {
    if (mode !== 'scenes' || overlayOpen()) return;
    if (e.target.closest('.car-track') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const inner = $('.scene-inner', scenes[current]);
    const canDown = inner.scrollTop + inner.clientHeight < inner.scrollHeight - 2;
    const canUp = inner.scrollTop > 2;
    if ((e.deltaY > 0 && canDown) || (e.deltaY < 0 && canUp)) return;
    e.preventDefault();
    if (lock) return;
    wheelAcc += e.deltaY;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => (wheelAcc = 0), 200);
    if (Math.abs(wheelAcc) > 40) { go(current + Math.sign(wheelAcc)); wheelAcc = 0; }
  }, { passive: false });

  addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeAll(); return; }
    if (mode !== 'scenes' || overlayOpen() || e.target.closest('input, select, textarea')) return;
    const next = ['ArrowDown', 'PageDown', ' '].includes(e.key), prev = ['ArrowUp', 'PageUp'].includes(e.key);
    if (e.key === ' ' && e.target.closest('button, a')) return;
    if (next || prev) { e.preventDefault(); if (!lock) go(current + (next ? 1 : -1)); }
    if (e.key === 'Home') go(0);
    if (e.key === 'End') go(scenes.length - 1);
  });

  let touchY = null;
  addEventListener('touchstart', e => { touchY = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', e => {
    if (mode !== 'scenes' || touchY === null || overlayOpen()) return;
    const dy = touchY - e.changedTouches[0].clientY;
    const inner = $('.scene-inner', scenes[current]);
    const atEnd = dy > 0 ? inner.scrollTop + inner.clientHeight >= inner.scrollHeight - 2 : inner.scrollTop <= 2;
    if (Math.abs(dy) > 60 && atEnd && !lock) go(current + Math.sign(dy));
    touchY = null;
  }, { passive: true });

  // Mobiel: scherm-voor-scherm, animatie zodra een scherm in beeld komt
  const io = new IntersectionObserver(entries => {
    if (mode !== 'flow') return;
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('is-active');
        const i = scenes.indexOf(en.target);
        if (en.intersectionRatio > .45) { current = i; setTheme(i); }
      }
    });
  }, { threshold: [.2, .45, .7] });
  scenes.forEach(s => io.observe(s));

  document.addEventListener('click', e => {
    const g = e.target.closest('[data-goto]');
    if (g) { e.preventDefault(); closeMenu(); go(+g.dataset.goto); }
  });

  /* ---------- Mobiel menu ---------- */
  const menuBtn = $('#menuBtn'), nav = $('.mainnav');
  function closeMenu() { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  /* ==========================================================================
     Bubbels
     ========================================================================== */
  const bubbles = (() => {
    const cv = $('#bubbles'), ctx = cv.getContext('2d');
    const TINTS = {
      cream: ['#9fd3c7', '#c6b6ef', '#f5c7b8'], blue: ['#8fc3d6', '#b9d8f0', '#c6b6ef'],
      blush: ['#f5b9a8', '#e8b6d8', '#f8d9a8'], sage: ['#a8d39b', '#9fd3c7', '#e3e6a0'],
      sand: ['#f0c98f', '#c6b6ef', '#9fd3c7'], green: ['#cfe3c6', '#9fd3c7', '#e3e6a0'],
    };
    let W, H, dpr, list = [], tint = TINTS.cream, mouse = { x: -999, y: -999 }, parts = [], running = true, popped = 0;
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
      const n = Math.round(Math.min(26, Math.max(10, innerWidth * innerHeight / 60000)));
      while (list.length < n) list.push(make(true));
      list.length = n;
    }
    function make(anywhere) {
      const r = (8 + Math.random() ** 2 * 46) * dpr;
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : H + r * 2, r, vy: (.15 + Math.random() * .45) * dpr,
        ph: Math.random() * 6.28, sw: .3 + Math.random() * .8, c: Math.floor(Math.random() * 3), vx: 0 };
    }
    function draw(b) {
      const { x, y, r } = b;
      const g = ctx.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,0.05)');
      g.addColorStop(.75, 'rgba(255,255,255,0.10)');
      g.addColorStop(1, hexA(tint[b.c], .45));
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fillStyle = g; ctx.fill();
      const lg = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
      lg.addColorStop(0, hexA(tint[0], .7)); lg.addColorStop(.5, hexA(tint[1], .55)); lg.addColorStop(1, hexA(tint[2], .7));
      ctx.lineWidth = Math.max(1, r * .05); ctx.strokeStyle = lg; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x - r * .38, y - r * .42, r * .22, r * .12, -.7, 0, 6.283);
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
    }
    function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
    function tick(t) {
      if (running) {
        ctx.clearRect(0, 0, W, H);
        for (const b of list) {
          b.y -= b.vy;
          b.x += Math.sin(t / 1000 * b.sw + b.ph) * .35 * dpr + b.vx;
          b.vx *= .94;
          const dx = b.x - mouse.x * dpr, dy = b.y - mouse.y * dpr, d = Math.hypot(dx, dy);
          if (d < b.r + 90 * dpr) { b.vx += dx / d * .6; b.y += dy / d * .8; }
          if (b.y < -b.r * 2) Object.assign(b, make(false));
          draw(b);
        }
        parts = parts.filter(p => (p.life -= .03) > 0);
        for (const p of parts) {
          p.x += p.vx; p.y += p.vy; p.vy += .05 * dpr;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life, 0, 6.283);
          ctx.fillStyle = hexA(tint[p.c], p.life); ctx.fill();
        }
      }
      if (!reduceMotion) requestAnimationFrame(tick);
    }
    function pop(cx, cy) {
      const x = cx * dpr, y = cy * dpr;
      const i = list.findIndex(b => Math.hypot(b.x - x, b.y - y) < b.r + 6 * dpr);
      if (i < 0) return false;
      const b = list[i];
      for (let k = 0; k < 14; k++) {
        const a = k / 14 * 6.283, s = (1.5 + Math.random() * 2.5) * dpr;
        parts.push({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: (2 + Math.random() * 3) * dpr, life: 1, c: k % 3 });
      }
      list[i] = make(false);
      popped++;
      if (popped === 5) toast('Vijf bubbels geprikt! Schoonmaken kan dus écht leuk zijn 🫧');
      return true;
    }
    addEventListener('resize', resize);
    addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    addEventListener('pointerdown', e => {
      if (overlayOpen() || e.target.closest('button, a, input, select, .card, .cat-tile, .cloud-bubble, .portal, .contact-card, .quote')) return;
      pop(e.clientX, e.clientY);
    });
    document.addEventListener('visibilitychange', () => (running = !document.hidden));
    resize();
    if (reduceMotion) { list.forEach(draw); } else requestAnimationFrame(tick);
    return { setTheme: th => (tint = TINTS[th] || TINTS.cream), pause: v => (running = !v) };
  })();

  /* ==========================================================================
     Productkaart
     ========================================================================== */
  // Wet van Weber / regel van 100: onder € 100 oogt een percentage groter, daarboven een bedrag.
  function discountLabel(p) {
    const save = p.o - p.p;
    return p.o < 100 ? `-${Math.round(save / p.o * 100)}%` : `Bespaar ${euro(save)}`;
  }
  function card(p, opts = {}) {
    const el = document.createElement('article');
    el.className = 'card';
    el.dataset.id = p.id;
    const alt = p.alt[0];
    const sale = p.o ? `<span class="badge sale">${discountLabel(p)}</span>` : '';
    const free = p.p >= FREE_SHIPPING ? `<span class="badge free">Gratis verzending</span>` : '';
    const extra = opts.badge ? `<span class="badge" style="background:#cfe3c6;color:#2f4b2c">${esc(opts.badge)}</span>` : '';
    el.innerHTML = `
      ${sale || extra}${free}
      <button class="info-btn" aria-label="Toon ingrediënten van ${esc(p.t)}">i</button>
      <button class="media" aria-label="Bekijk ${esc(p.t)}">
        <img class="main" src="${img(p.img, 500)}" alt="${esc(p.t)}" loading="lazy">
        ${alt ? `<img class="alt" src="${img(alt, 500)}" alt="" loading="lazy">` : ''}
        ${p.n ? `<span class="reveal">${esc(p.n)}${p.k ? `<small>Ingrediënten &amp; kenmerken</small>${esc(p.k)}` : ''}</span>` : ''}
      </button>
      <div class="body">
        <button class="name">${esc(p.t)}</button>
        <div class="foot">
          <span class="price">${euro(p.p)}${p.o ? `<s>${euro(p.o)}</s>` : ''}</span>
          <button class="add" aria-label="${esc(p.t)} in winkelwagen">+</button>
        </div>
      </div>`;
    return el;
  }
  document.addEventListener('click', e => {
    const c = e.target.closest('.card');
    if (!c) return;
    const p = BY_ID[c.dataset.id];
    if (e.target.closest('.add')) { addToCart(p.id, 1, e.target.closest('.add')); return; }
    if (e.target.closest('.info-btn')) { c.classList.toggle('show-info'); c.classList.toggle('show-alt'); return; }
    if (e.target.closest('.media, .name')) openProduct(p.id);
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-product]');
    if (b) openProduct(+b.dataset.product);
    const s = e.target.closest('[data-shop]');
    if (s) openShop(s.dataset.shop, e);
  });

  /* ---------- Scène 1: Ha-Ra categorieën ---------- */
  const HARA_TILES = [
    ['raam', 'image-high-9cc3rh.png', 'img_8038-standard.jpg'],
    ['vloer', 'image-high-9gj7gc.png', 'img_8375-standard.jpg'],
    ['doeken', '749d83c4-5de9-4485-bb4a-928da51faefc-standard.png', 'img_5766-standard.png'],
    ['middelen', '0675325e-d5ec-4cf8-84bc-bd5398566426-standard-ukj5tq.png', '94c9c668-73a6-48e8-8991-86a54049baa8-standard.png'],
    ['matten', 'img_8137-standard.jpg', '5d2a2dcf-7507-480c-8a88-e314b8bd3af0-standard.png'],
    ['sets', '23806b80-fe2b-4572-a85e-5299292f6ed9-standard.png', 'c65fa902-b7de-486c-b56f-5d6201d80cbc-standard.png'],
  ];
  const fromPrice = key => Math.min(...productsIn(key).map(p => p.p));
  $('#haraCats').innerHTML = HARA_TILES.map(([k, a, b]) => `
    <button class="cat-tile" data-shop="${k}">
      <img class="main" src="${img(a, 500)}" alt="" loading="lazy">
      <img class="alt" src="${img(b, 500)}" alt="" loading="lazy">
      <span class="label"><b>${CATS[k].name}</b><small>${productsIn(k).length} producten · vanaf ${euro(fromPrice(k))}</small></span>
    </button>`).join('');

  /* ---------- Scène 2: bubbelwolk verzorging ---------- */
  const CLOUD = [
    // key, foto, grootte (% van de breedte), x, y
    ['shampoo', 'shampoo-bar-kokos-standard.png', 28, 2, 2],
    ['conditioner', 'conditioner-bar-lavendel-standard.png', 20, 36, 0],
    ['body', 'body-bar-frangipani-standard.png', 24, 64, 4],
    ['deo', 'deodorant-promo-jasmijn-standard.png', 21, 34, 30],
    ['proef', '53665b0f-fdf9-41f7-b6d5-b333008b3a92-standard.png', 16, 80, 38],
    ['haarmasker', 'img_8430-standard.jpg', 17, 6, 42],
    ['zeep', 'acaacbca-7bbf-476b-a274-9288c6bb335e-standard.png', 19, 59, 49],
    ['konjac', 'img_7805-standard.jpg', 15, 28, 62],
    ['masker', 'groene-klei-standard.png', 14, 3, 74],
    ['lip', 'foto-promo-lipbalm-vanille-standard.png', 13, 46, 72],
    ['olie', 'img_6743-standard.jpg', 15, 82, 70],
    ['accessoires', 'img_8443-standard.jpg', 12, 64, 84],
  ];
  $('#careCloud').innerHTML = CLOUD.map(([k, f, s, x, y], i) => `
    <button class="cloud-bubble" data-shop="${k}" style="--s:${s}%;--x:${x}%;--y:${y}%;--d:${6 + (i % 4)}s;--dl:-${i * .7}s;--bx:${i % 2 ? -6 : 6}px">
      <span class="img"><img src="${img(f, 400)}" alt="" loading="lazy"></span>
      <span class="tag">${CATS[k].name}<small>${CATS[k].area} · ${productsIn(k).length} producten</small></span>
    </button>`).join('');


  /* ---------- Scène 3: geurenbar ---------- */
  const BAR_TAGS = {
    etherisch: [24419091, 24419390, 24419486, 24419655, 24419725, 24419887],
    puur: [24419719, 24419888],
    grijs: [24419268, 24419655],
    gevoelig: [24419719, 24419725, 24419573],
    premium: [24418045, 24418766, 24419324, 24419888],
  };
  const FIRST = [24419574, 24418045, 24419655, 24419390, 24419657, 24419170, 24419268, 24419091];
  const bars = productsIn('shampoo').sort((a, b) => {
    const ia = FIRST.indexOf(a.id), ib = FIRST.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  const track = $('#barTrack');
  bars.forEach(p => track.appendChild(card(p, { badge: p.id === 24419574 ? 'Populairste geur' : p.id === 24426669 ? 'Voor hond & paard' : '' })));
  $('#barFilters').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#barFilters button').forEach(x => x.classList.toggle('is-on', x === b));
    const f = b.dataset.f;
    $$('.card', track).forEach((c, i) => {
      const show = f === 'all' || BAR_TAGS[f].includes(+c.dataset.id);
      c.classList.toggle('is-hidden', !show);
      if (show) { c.style.animation = 'none'; c.offsetWidth; c.style.animation = `pop .5s ${i * 0.02}s var(--bounce) both`; }
    });
    track.scrollTo({ left: 0 });
  });
  $('.car-btn.prev').addEventListener('click', () => track.scrollBy({ left: -track.clientWidth * .8 }));
  $('.car-btn.next').addEventListener('click', () => track.scrollBy({ left: track.clientWidth * .8 }));
  // slepen met de muis
  (() => {
    let down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; });
    addEventListener('pointermove', e => {
      if (!down) return;
      if (Math.abs(e.clientX - sx) > 5) { moved = true; track.classList.add('dragging'); }
      track.scrollLeft = sl - (e.clientX - sx);
    });
    addEventListener('pointerup', () => { down = false; track.classList.remove('dragging'); });
    track.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  })();

  /* ---------- Scène 4: pakketten ---------- */
  // Drie keuzes, anker eerst (hoogste prijs), het aanbevolen pakket in het midden en een
  // laagdrempelige instap. "Los samenstellen" is het lokkertje (decoy): dezelfde inhoud, duurder.
  (() => {
    const pack = BY_ID[22929905], bar = BY_ID[24419574], cond = BY_ID[24431350], soap = BY_ID[24453026];
    const los = bar.p + cond.p + soap.p;
    const tiers = [
      { cls: 'anchor', label: 'Los samenstellen', price: euro(los), list: [`Shampoo bar ${euro(bar.p)}`, `Conditioner bar ${euro(cond.p)}`, `Zeep ${euro(soap.p)}`], note: 'Alles los gekocht', btn: `<button class="btn btn-ghost btn-small" data-shop="shampoo">Zelf kiezen</button>` },
      { cls: 'best', ribbon: 'Aanbevolen', label: pack.t, price: euro(pack.p), was: euro(pack.o), img: pack.img, list: ['Shampoo bar', 'Conditioner bar', 'Natuurlijke zeep', 'Kies zelf je geuren, of laat mij kiezen'], note: `Je bespaart ${euro(los - pack.p)} t.o.v. los kopen`, btn: `<button class="btn btn-cta" data-add="${pack.id}">In mandje</button>` },
      { cls: 'entry', label: 'Eerst proberen', price: euro(6.95), list: ['Mini shampoo bar', 'Mini conditioner bar', 'Samen 10 tot 15 wasbeurten'], note: 'Kies je geur uit 8 duo\'s', btn: `<button class="btn btn-ghost btn-small" data-shop="proef">Kies je proefpakket</button>` },
    ];
    $('#tiers').innerHTML = tiers.map(t => `
      <div class="tier ${t.cls}">
        ${t.ribbon ? `<span class="ribbon">${t.ribbon}</span>` : ''}
        ${t.img ? `<button class="tier-img" data-product="${pack.id}" aria-label="Bekijk ${esc(t.label)}"><img src="${img(t.img, 400)}" alt="" loading="lazy"></button>` : ''}
        <b class="tier-name">${esc(t.label)}</b>
        <p class="tier-price">${t.price}${t.was ? ` <s>${t.was}</s>` : ''}</p>
        <ul>${t.list.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
        <p class="tier-note">${esc(t.note)}</p>
        ${t.btn}
      </div>`).join('');
  })();
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-add]');
    if (a) addToCart(+a.dataset.add, 1, a);
  });

  /* ---------- Scène 5: reacties (letterlijk van pureska.nl) ---------- */
  const QUOTES = [
    ['Echt een aanrader! Wat ben ik blij dat ik deze producten heb ontdekt. De producten zijn heerlijk in gebruik en de geuren zijn echt bijzonder en sterk. Vooral de Jasmijn geur is echt mijn favoriet geworden.', 'Nova Jacoba'],
    ['Eerst geprobeerd en nu al fan! Ik twijfelde eerst of deze shampoo bars en conditioner bars wel lekker zouden zijn, daarom besloot ik eerst een proefpakketje te bestellen. Ik ben helemaal overtuigd en mijn vervolgbestelling is gedaan.', 'Eveline Hendriks'],
    ['Ik kan niet genoeg zeggen over de uitstekende service die ik van PureSKA heb ontvangen. Angelique deed haar uiterste best om aan onze behoeften te voldoen en overtrof onze verwachtingen.', 'Een tevreden klant'],
    ['Wat een heerlijke producten! De zeep ruikt fantastisch, voelt zacht aan op mijn huid en gaat verrassend lang mee. Je merkt dat er aandacht is besteed aan de kwaliteit.', 'Eva Groen'],
    ['De producten van PureSKA hebben mijn dagelijkse routine volledig veranderd. Ik ben zo blij met de natuurlijke schoonmaakmiddelen en de heerlijke huidverzorging. Een echte aanrader!', 'Lisa Martens'],
  ];
  let qi = 0;
  const qBox = $('#quoteBox');
  function showQuote() {
    qBox.classList.add('fade');
    setTimeout(() => {
      $('#quoteText').textContent = QUOTES[qi][0];
      $('#quoteName').textContent = '— ' + QUOTES[qi][1];
      qBox.classList.remove('fade');
      qi = (qi + 1) % QUOTES.length;
    }, 450);
  }
  showQuote();
  setInterval(() => { if (!document.hidden) showQuote(); }, 7000);
  // PureSKA-naamspel: even "uitklappen" als de scène in beeld komt
  new MutationObserver(() => {
    const ng = $('.name-game');
    if (scenes[5].classList.contains('is-active') && !ng.dataset.played) {
      ng.dataset.played = 1;
      setTimeout(() => ng.classList.add('play'), 900);
      setTimeout(() => ng.classList.remove('play'), 3800);
    }
  }).observe(scenes[5], { attributes: true, attributeFilter: ['class'] });

  /* ==========================================================================
     Shop-paneel
     ========================================================================== */
  const shop = $('#shop'), grid = $('#shopGrid'), search = $('#shopSearch'), sortSel = $('#shopSort'), tabs = $('#shopTabs');
  const state = { group: 'all', cat: null, q: '', sort: 'rec' };

  function openShop(key, ev, focusSearch) {
    closeSimple();
    const isCat = !!CATS[key];
    state.group = isCat ? CATS[key].group : key;
    state.cat = isCat && CATS[key].group !== 'pakketten' ? key : null;
    state.q = ''; search.value = '';
    if (ev && ev.clientX) { shop.style.setProperty('--cx', ev.clientX + 'px'); shop.style.setProperty('--cy', ev.clientY + 'px'); }
    else { shop.style.setProperty('--cx', '100%'); shop.style.setProperty('--cy', '0%'); }
    renderTabs(); renderShop();
    shop.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => shop.classList.add('show')));
    bubbles.pause(true);
    history.replaceState(null, '', '#shop/' + key);
    if (focusSearch) setTimeout(() => search.focus(), 400);
  }
  function renderTabs() {
    const g = GROUPS[state.group];
    const keys = state.group === 'all' ? ['hara', 'care', 'pakketten'] : g.cats.length > 1 ? g.cats : [];
    tabs.innerHTML = keys.length ? `<button data-tab="" class="${!state.cat ? 'is-on' : ''}">Alles</button>` +
      keys.map(k => `<button data-tab="${k}" class="${state.cat === k ? 'is-on' : ''}">${(CATS[k] || GROUPS[k]).name}</button>`).join('') : '';
  }
  tabs.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.tab;
    if (state.group === 'all' && k) { state.group = k; state.cat = null; renderTabs(); }
    else state.cat = k || null;
    $$('button', tabs).forEach(x => x.classList.toggle('is-on', x.dataset.tab === (state.cat || '')));
    renderShop();
  });
  function renderShop() {
    const g = GROUPS[state.group], c = state.cat && CATS[state.cat];
    $('#shopEyebrow').textContent = c ? g.name : g.eyebrow;
    $('#shopTitle').textContent = c ? c.name : g.name;
    $('#shopIntro').textContent = c ? c.intro : g.intro;
    const q = norm(state.q.trim());
    let list = PRODUCTS.filter(p => state.cat ? inCat(p, state.cat) : inGroup(p, state.group));
    if (q) {
      const words = q.split(/\s+/);
      list = PRODUCTS.filter(p => {
        const hay = norm([p.t, p.n, p.k, ...p.c.map(k => CATS[k]?.name || '')].join(' '));
        return words.every(w => hay.includes(w));
      });
      $('#shopTitle').textContent = `Zoeken: “${state.q.trim()}”`;
      $('#shopIntro').textContent = `${list.length} ${list.length === 1 ? 'resultaat' : 'resultaten'} in het hele assortiment`;
    }
    const s = state.sort;
    if (s === 'asc') list.sort((a, b) => a.p - b.p);
    if (s === 'desc') list.sort((a, b) => b.p - a.p);
    if (s === 'az') list.sort((a, b) => a.t.localeCompare(b.t, 'nl'));
    if (s === 'sale') list.sort((a, b) => (b.o ? 1 : 0) - (a.o ? 1 : 0));
    grid.innerHTML = '';
    list.forEach((p, i) => { const el = card(p); el.style.animationDelay = Math.min(i, 16) * 30 + 'ms'; grid.appendChild(el); });
    $('#shopEmpty').hidden = list.length > 0;
    $('.shop-body').scrollTop = 0;
  }
  let st;
  search.addEventListener('input', () => { clearTimeout(st); st = setTimeout(() => { state.q = search.value; renderShop(); }, 140); });
  sortSel.addEventListener('change', () => { state.sort = sortSel.value; renderShop(); });
  $('#openSearch').addEventListener('click', e => openShop('all', e, true));
  $('#openShopAll').addEventListener('click', e => openShop('all', e));

  /* ==========================================================================
     Productdetail
     ========================================================================== */
  const modal = $('#product');
  let modalId = null;
  function catLabel(p) { return p.c.map(k => CATS[k]?.name).filter(Boolean)[0] || ''; }
  function openProduct(id) {
    const p = BY_ID[id]; if (!p) return;
    closeSimple();
    modalId = id;
    const imgs = [p.img, ...p.alt];
    $('#pImg').src = img(p.img, 900); $('#pImg').alt = p.t;
    $('#pThumbs').innerHTML = imgs.length > 1 ? imgs.map((f, i) => `<button class="${i ? '' : 'is-on'}" data-f="${f}"><img src="${img(f, 160)}" alt=""></button>`).join('') : '';
    $('#pCat').textContent = catLabel(p);
    $('#pTitle').textContent = p.t;
    $('#pPrice').innerHTML = euro(p.p) + (p.o ? `<s>${euro(p.o)}</s>` : '');
    $('#pNote').textContent = p.n;
    $('#pIng').textContent = p.k || '';
    const isBar = p.c.some(c => ['shampoo', 'conditioner', 'proef'].includes(c));
    const extra = p.c.includes('shampoo') ? 'Een bar van ± 65 g is goed voor 70 tot 80 wasbeurten en vervangt ongeveer 3 flessen shampoo. Sulfaatvrij, vegan en handgemaakt in Nederland.'
      : p.c.includes('body') ? 'Elke body bar (120 g) vervangt 3 flessen douchegel.'
      : p.c.includes('deo') ? 'Aluminiumvrij. Eén pot natuurlijke deodorantcrème gaat maandenlang mee.'
      : '';
    $('#pExtra').textContent = extra; $('#pExtra').hidden = !extra;
    $('#pHow').hidden = !p.c.includes('shampoo') && !p.c.includes('proef');
    $('#pHow').open = false;
    const q = isBar ? QUOTES[1] : p.c.some(c => ['body', 'zeep'].includes(c)) ? QUOTES[3] : p.c.includes('deo') ? QUOTES[0] : CATS[p.c[0]]?.group === 'hara' ? QUOTES[4] : null;
    $('#pQuote').hidden = !q;
    if (q) { $('#pQuote blockquote').textContent = '“' + q[0] + '”'; $('#pQuote figcaption').textContent = q[1]; }
    $('#pQty').value = 1;
    updateShipHint();
    modal.hidden = false; showScrim();
    requestAnimationFrame(() => modal.classList.add('show'));
    setTimeout(() => $('.modal-card > .close').focus(), 50);
  }
  $('#pThumbs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $('#pImg').src = img(b.dataset.f, 900);
    $$('#pThumbs button').forEach(x => x.classList.toggle('is-on', x === b));
  });
  $('.p-buy .qty').addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    const q = $('#pQty'); q.value = Math.max(1, (parseInt(q.value) || 1) + +b.dataset.q);
  });
  $('#pAdd').addEventListener('click', e => addToCart(modalId, Math.max(1, parseInt($('#pQty').value) || 1), e.currentTarget));
  function updateShipHint() {
    const p = BY_ID[modalId]; if (!p) return;
    const left = FREE_SHIPPING - cartTotal() - (cart[modalId] ? 0 : p.p);
    $('#pShip').innerHTML = (p.p >= FREE_SHIPPING || left <= 0 ? '🫧 <b>Gratis verzending</b>' : `🫧 Verzending ${euro(SHIPPING)} · met dit product nog <b>${euro(left)}</b> tot gratis verzending`) + '<br>Voor 17:00 besteld, volgende dag verzonden (mits op voorraad).';
  }

  /* ==========================================================================
     Winkelwagen
     ========================================================================== */
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem('pureska-cart')) || {}; } catch (_) { cart = {}; }
  const cartEl = $('#cart');
  const cartTotal = () => Object.entries(cart).reduce((s, [id, q]) => s + (BY_ID[id]?.p || 0) * q, 0);
  function saveCart() { localStorage.setItem('pureska-cart', JSON.stringify(cart)); renderCart(); }
  function addToCart(id, q, from) {
    cart[id] = (cart[id] || 0) + q;
    saveCart();
    flyBubble(from);
    if (from && from.classList.contains('add')) { from.classList.add('done'); from.textContent = '✓'; setTimeout(() => { from.classList.remove('done'); from.textContent = '+'; }, 1400); }
    const left = FREE_SHIPPING - cartTotal();
    toast(left > 0 ? `In je mandje! Nog ${euro(left)} tot gratis verzending.` : 'In je mandje! Je bestelling wordt gratis verzonden 🎉');
    updateShipHint();
  }
  function renderCart() {
    const n = Object.values(cart).reduce((a, b) => a + b, 0), total = cartTotal();
    const cc = $('#cartCount'); cc.textContent = n; cc.classList.toggle('has', n > 0);
    const left = FREE_SHIPPING - total;
    $('#shipText').innerHTML = total === 0 ? `Gratis verzending vanaf <b>${euro(FREE_SHIPPING)}</b>` : left > 0 ? `Nog <b>${euro(left)}</b> tot gratis verzending` : '🎉 Je bestelling wordt <b>gratis verzonden</b>';
    $('#shipBar').style.width = Math.min(100, total / FREE_SHIPPING * 100) + '%';
    const ship = total === 0 || total >= FREE_SHIPPING ? 0 : SHIPPING;
    $('#cartSub').textContent = euro(total);
    $('#cartShip').textContent = total === 0 ? '—' : ship ? euro(ship) : 'Gratis';
    $('#cartTotal').textContent = euro(total + ship);
    renderUpsell(total);
    const items = Object.entries(cart).filter(([id]) => BY_ID[id]);
    $('#cartItems').innerHTML = items.length ? items.map(([id, q]) => {
      const p = BY_ID[id];
      return `<li data-id="${id}"><img src="${img(p.img, 160)}" alt=""><div><div class="t">${esc(p.t)}</div>
        <div class="qty"><button data-cq="-1" aria-label="Minder">−</button><input value="${q}" readonly aria-label="Aantal"><button data-cq="1" aria-label="Meer">+</button></div></div>
        <span class="lp">${euro(p.p * q)}</span></li>`;
    }).join('') : `<li class="empty-cart">Je mandje is nog leeg.<br>Tijd voor iets puurs 🫧</li>`;
  }
  // Beloning: laat zien welk product de klant net over de drempel voor gratis verzending helpt.
  function renderUpsell(total) {
    const box = $('#upsell'), left = FREE_SHIPPING - total;
    if (total === 0 || left <= 0 || left > 25) { box.hidden = true; return; }
    const inCart = Object.keys(cart).map(Number);
    const groups = new Set(inCart.flatMap(id => (BY_ID[id]?.c || []).map(c => CATS[c]?.group)));
    const pick = PRODUCTS.filter(p => !inCart.includes(p.id) && p.p >= left && p.p < left + 15 && p.c.some(c => groups.has(CATS[c]?.group)))
      .sort((a, b) => a.p - b.p).slice(0, 3);
    if (!pick.length) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = `<p>Met één van deze bespaar je ${euro(SHIPPING)} verzendkosten:</p>` + pick.map(p =>
      `<button class="up" data-add="${p.id}"><img src="${img(p.img, 120)}" alt=""><span>${esc(p.t)}</span><b>${euro(p.p)}</b></button>`).join('');
  }
  $('#cartItems').addEventListener('click', e => {
    const b = e.target.closest('[data-cq]'); if (!b) return;
    const id = b.closest('li').dataset.id;
    cart[id] = (cart[id] || 0) + +b.dataset.cq;
    if (cart[id] <= 0) delete cart[id];
    saveCart();
  });
  $('#openCart').addEventListener('click', () => { cartEl.hidden = false; showScrim(); requestAnimationFrame(() => cartEl.classList.add('show')); });
  $('#checkout').addEventListener('click', () => {
    if (!cartTotal()) { toast('Je mandje is nog leeg.'); return; }
    closeAll('cart');
    $('#thanksName').textContent = profile.name ? ', ' + profile.name : '';
    const hasBar = Object.keys(cart).some(id => BY_ID[id]?.c.some(c => ['shampoo', 'proef'].includes(c)));
    $('#thanksTip').textContent = hasBar ? 'Tip voor je eerste wasbeurt: geef je haar 2 tot 4 weken om te wennen aan een bar zonder siliconen. Na een paar weken vraag ik je graag hoe het bevalt.'
      : 'Over een paar weken vraag ik je graag hoe het bevalt. Jouw ervaring helpt andere klanten kiezen.';
    openModal('thanks');
  });
  function flyBubble(from) {
    if (!from || reduceMotion) return;
    const a = from.getBoundingClientRect(), b = $('#openCart').getBoundingClientRect();
    const f = document.createElement('span'); f.className = 'fly';
    f.style.left = a.left + a.width / 2 - 17 + 'px'; f.style.top = a.top + a.height / 2 - 17 + 'px';
    document.body.appendChild(f);
    f.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: `translate(${(b.left - a.left) / 2}px, ${(b.top - a.top) / 2 - 80}px) scale(1.3)`, offset: .5 },
      { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(.4)`, opacity: .4 },
    ], { duration: 800, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => { f.remove(); const c = $('#openCart'); c.classList.remove('pulse'); c.offsetWidth; c.classList.add('pulse'); };
  }

  /* ---------- Eenvoudige modals: keuzehulp, gids, bedankt ---------- */
  const SIMPLE = ['quiz', 'guide', 'thanks'];
  function closeSimple() { SIMPLE.forEach(m => $('#' + m).classList.contains('show') && hide($('#' + m))); }
  function openModal(id) {
    SIMPLE.forEach(m => m !== id && $('#' + m).classList.contains('show') && hide($('#' + m)));
    const m = $('#' + id); m.hidden = false; showScrim();
    requestAnimationFrame(() => m.classList.add('show'));
    setTimeout(() => $('.close', m).focus(), 50);
  }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-guide]')) { openModal('guide'); return; }
    const q = e.target.closest('[data-quiz]');
    if (q) { closeMenu(); startQuiz(q.dataset.quiz); }
  });
  SIMPLE.forEach(id => $('#' + id).addEventListener('click', e => { if (e.target.id === id) closeAll(id); }));

  /* ==========================================================================
     Keuzehulp: kleine stappen (commitment), persoonlijk advies, onthoudt je naam
     ========================================================================== */
  const QUIZ = {
    start: { q: 'Waar wil je mee beginnen?', sub: 'Eén klik per vraag. Je zit nergens aan vast.', opts: [
      ['🏠', 'Een schoon huis', 'Sneller klaar, zonder strepen', 'huis'],
      ['🫧', 'Mijn haar', 'Shampoo & conditioner bars', 'haar'],
      ['🌿', 'Mijn huid & lichaam', 'Douchen, deo, gezicht, lippen', 'huid'],
    ] },
    huis: { q: 'Waar wil je vanaf?', sub: 'Kies wat je nu het meest ergert.', opts: [
      ['🪟', 'Strepen op mijn ramen', '', { id: 24711495, why: 'De meest verkochte Ha-Ra raamreiniger. Je hebt enkel water en een druppel verzorgingsmiddel nodig.', alt: 'raam' }],
      ['🧽', 'Vloeren die niet echt schoon worden', '', { id: 22929818, why: 'Het doordachte Ha-Ra vloersysteem reinigt tot diep in de poriën van de vloer, met minimale toevoeging van water.', alt: 'vloer' }],
      ['🚿', 'Kalk en vuil in de badkamer', '', { id: 23689748, why: 'Perfect op elkaar afgestemde vezels en reinigers voor de badkamer. Zo begin je direct goed.', alt: 'sets' }],
      ['✨', 'Doffe kranen, spiegels en kookplaat', '', { id: 23422967, why: 'Onmisbaar voor glanzende kranen, kookplaten en spiegels. Neemt vuil, vet en stof op zonder agressieve chemicaliën.', alt: 'doeken' }],
      ['🚽', 'Een frisse wc zonder gedoe', '', { id: 23705020, why: 'Gewoon een tab in de wc. Een set van 52 stuks.', alt: 'middelen' }],
    ] },
    haar: { q: 'Wat wil je vooral voor je haar?', sub: 'Er is geen fout antwoord.', opts: [
      ['💧', 'Droog of beschadigd haar herstellen', '', { id: 24418045, trial: 24464589, why: 'Hydrate & Repair: intensieve hydratatie met arganolie en drie plantaardige proteïnen.', alt: 'shampoo' }],
      ['🌸', 'Meer volume', '', { id: 24419488, trial: 24465557, why: 'Bloemig-romige frangipanigeur voor volume, met rijst- en tarweproteïne.', alt: 'shampoo' }],
      ['🤍', 'Mooi grijs of blond haar, zonder gele tonen', '', { id: 24419655, trial: 24464694, why: 'Echte lavendel en paarse pigmenten voor grijs en blond haar.', alt: 'shampoo' }],
      ['🌱', 'Een gevoelige hoofdhuid', '', { id: 24419725, trial: 24464822, why: 'Voor een gevoelige hoofdhuid die niet zonder geur wil. CAPB-vrij, met kamillepoeder.', alt: 'shampoo' }],
      ['💪', 'Haar dat dunner of zwakker wordt', '', { id: 24419324, trial: 24464589, why: 'Restore & Strength: castorolie, ghassoul klei en drie plantaardige proteïnen.', alt: 'shampoo' }],
      ['🍃', 'Zo puur mogelijk, zonder parfum', '', { id: 24419719, trial: 24464822, why: 'De puurste bar: geen parfum, geen kleurstoffen, geen CAPB.', alt: 'shampoo' }],
      ['🥥', 'Gewoon heerlijk ruiken', '', { id: 24419574, trial: 24464589, why: 'De populairste geur: tropisch en romig.', alt: 'shampoo' }],
    ], next: 'ervaring' },
    ervaring: { q: 'Heb je al eens een shampoo bar gebruikt?', sub: 'Dan weet ik waar je het beste kunt beginnen.', opts: [
      ['👍', 'Ja, ik ben al om', 'Geef me meteen een hele bar', 'ja'],
      ['🙂', 'Nee, nog nooit', 'Ik wil het eerst proberen', 'nee'],
    ] },
    huid: { q: 'Waar ben je naar op zoek?', sub: 'Kies wat het beste past.', opts: [
      ['🧼', 'Douchen zonder plastic flessen', '', { id: 24454058, why: 'Zo voedend dat je bodylotion overbodig wordt. Elke body bar vervangt 3 flessen douchegel.', alt: 'body' }],
      ['🌾', 'Iets heel milds voor een gevoelige huid', '', { id: 24463340, why: 'De mildste body bar: zonder parfum en kleurstoffen.', alt: 'body' }],
      ['🌬️', 'Een deodorant zonder aluminium', '', { id: 24498957, why: 'Aluminiumvrije deodorantcrème. Eén pot gaat maandenlang mee.', alt: 'deo' }],
      ['🍵', 'Mijn gezicht zuiveren', '', { id: 24540225, why: 'Pure klei die onzuiverheden mild verwijdert. Geen synthetische parfums, parabenen of microplastics.', alt: 'masker' }],
      ['💋', 'Zachte lippen', '', { id: 24517762, why: 'Voedende plantaardige boters en oliën. Geen paraffine en geen minerale oliën.', alt: 'lip' }],
    ] },
  };
  let qState = {};
  function startQuiz(path) {
    qState = { step: 0, hist: [], path: QUIZ[path] ? path : 'start' };
    renderQuiz(qState.path);
    openModal('quiz');
  }
  function renderQuiz(key) {
    const s = QUIZ[key], body = $('#quizBody');
    qState.key = key; qState.step++; qState.hist.push(key);
    $('#quizBar').style.width = Math.min(90, qState.step * 28) + '%';
    body.innerHTML = `
      <p class="eyebrow">Keuzehulp · vraag ${qState.step}</p>
      <h3 id="quizTitle">${s.q}</h3><p class="muted">${s.sub}</p>
      <div class="quiz-opts">${s.opts.map((o, i) => `<button class="qopt" data-i="${i}"><span class="qi">${o[0]}</span><b>${o[1]}</b>${o[2] ? `<small>${o[2]}</small>` : ''}</button>`).join('')}</div>
      ${qState.step > 1 ? '<button class="link back" data-back>← Terug</button>' : ''}`;
    body.classList.remove('in'); body.offsetWidth; body.classList.add('in');
  }
  $('#quizBody').addEventListener('click', e => {
    if (e.target.closest('[data-back]')) { qState.hist.pop(); qState.step -= 2; renderQuiz(qState.hist.pop()); return; }
    const b = e.target.closest('.qopt'); if (!b) return;
    const o = QUIZ[qState.key].opts[+b.dataset.i][3];
    if (typeof o === 'string' && QUIZ[o]) { qState.path = o; renderQuiz(o); return; }
    if (typeof o === 'object') qState.pick = o;
    if (QUIZ[qState.key].next) { renderQuiz(QUIZ[qState.key].next); return; }
    if (qState.key === 'ervaring') qState.trial = o === 'nee';
    askName();
  });
  function askName() {
    qState.step++;
    $('#quizBar').style.width = '95%';
    $('#quizBody').innerHTML = `
      <p class="eyebrow">Laatste stap</p>
      <h3 id="quizTitle">Hoe mag ik je noemen?</h3>
      <p class="muted">Dan spreek ik je de volgende keer persoonlijk aan. Mag ook leeg blijven.</p>
      <form class="quiz-name"><label class="sr" for="qName">Je voornaam</label><input id="qName" autocomplete="given-name" placeholder="Je voornaam (optioneel)" value="${esc(profile.name || '')}" maxlength="30">
      <button class="btn btn-cta">Toon mijn advies</button></form>`;
    $('.quiz-name').addEventListener('submit', e => {
      e.preventDefault();
      const n = $('#qName').value.trim();
      if (n) profile.name = n.charAt(0).toUpperCase() + n.slice(1);
      showResult();
    });
    setTimeout(() => $('#qName').focus(), 60);
  }
  function showResult() {
    const pick = qState.pick, main = BY_ID[pick.id];
    const rec = qState.trial && pick.trial ? BY_ID[pick.trial] : main;
    profile.advice = rec.id; profile.alt = pick.alt; saveProfile(); renderResume();
    $('#quizBar').style.width = '100%';
    const hi = profile.name ? `${esc(profile.name)}, dit` : 'Dit';
    $('#quizBody').innerHTML = `
      <p class="eyebrow">Jouw persoonlijke advies</p>
      <h3 id="quizTitle">${hi} past bij jou.</h3>
      <div class="q-result">
        <button class="q-img" data-product="${rec.id}"><img src="${img(rec.img, 500)}" alt="${esc(rec.t)}"></button>
        <div>
          <b class="q-name">${esc(rec.t)}</b>
          <p class="q-price">${euro(rec.p)}${rec.o ? ` <s>${euro(rec.o)}</s>` : ''}</p>
          <p>${esc(rec === main ? pick.why : 'Nog nooit een bar gebruikt? Begin met dit proefpakket: een mini shampoo bar én mini conditioner bar, samen 10 tot 15 wasbeurten. Bevalt het? Dan kies je daarna de hele bar.')}</p>
          ${rec !== main ? `<p class="muted">Daarna aan te raden: <button class="link" data-product="${main.id}">${esc(main.t)}</button>. ${esc(pick.why)}</p>` : ''}
          <div class="row"><button class="btn btn-cta" data-add="${rec.id}">In mandje</button>
          <button class="btn-plus" data-shop="${pick.alt}">Bekijk <b>alternatieven</b></button></div>
          <p class="q-ship">${rec.p >= FREE_SHIPPING ? '🫧 Gratis verzending' : `🫧 Verzending ${euro(SHIPPING)}, gratis vanaf ${euro(FREE_SHIPPING)}`} · <a href="https://wa.me/31611372902" target="_blank" rel="noopener">Twijfel? App me</a></p>
        </div>
      </div>`;
  }
  function renderResume() {
    const p = BY_ID[profile.advice], box = $('#quizResume');
    if (profile.name) $('#heroEyebrow').textContent = `Welkom terug, ${profile.name} 🫧`;
    if (!p) return;
    box.hidden = false;
    box.innerHTML = `<img src="${img(p.img, 120)}" alt=""><span><small>Jouw advies</small>${esc(p.t)} · ${euro(p.p)}</span><button class="btn btn-cta btn-small" data-add="${p.id}">In mandje</button>`;
  }
  renderResume();

  /* ---------- Overlays sluiten ---------- */
  const scrim = $('#scrim');
  function showScrim() { scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add('show')); }
  function hide(el) { el.classList.remove('show'); setTimeout(() => { if (!el.classList.contains('show')) el.hidden = true; }, 600); }
  function closeAll(which) {
    if (SIMPLE.includes(which)) { hide($('#' + which)); maybeHideScrim(); return; }
    if (!which) SIMPLE.forEach(m => $('#' + m).classList.contains('show') && hide($('#' + m)));
    if (!which || which === 'product') { if (modal.classList.contains('show')) { hide(modal); if (which) { maybeHideScrim(); return; } } }
    if (!which || which === 'cart') hide(cartEl);
    if (!which || which === 'shop') {
      if (shop.classList.contains('show') && !which && (modal.classList.contains('show') || cartEl.classList.contains('show'))) return;
      if (shop.classList.contains('show')) { hide(shop); bubbles.pause(false); history.replaceState(null, '', '#' + scenes[current].id); }
    }
    maybeHideScrim();
  }
  function maybeHideScrim() {
    setTimeout(() => { if (!document.querySelector('.modal.show') && !cartEl.classList.contains('show')) { scrim.classList.remove('show'); setTimeout(() => (scrim.hidden = !scrim.classList.contains('show') ? true : scrim.hidden), 400); } }, 0);
  }
  document.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c) closeAll(c.dataset.close); });
  scrim.addEventListener('click', () => { closeAll('product'); closeAll('cart'); SIMPLE.forEach(m => closeAll(m)); });
  modal.addEventListener('click', e => { if (e.target === modal) closeAll('product'); });

  /* ---------- Toast ---------- */
  let tt;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2800);
  }

  /* ---------- Start ---------- */
  renderCart();
  setMode();
  desktopMQ.addEventListener('change', setMode);
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('shop/')) openShop(h.slice(5));
  else {
    const i = scenes.findIndex(s => s.id === h);
    if (i > 0) { if (mode === 'scenes') go(i, true); else setTimeout(() => scenes[i].scrollIntoView(), 50); }
    else if (mode === 'scenes') go(0, true);
  }
  if (mode === 'flow') scenes[0].classList.add('is-active');
})();
