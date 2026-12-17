/* ==========================================================================
   PureSKA – interactie (rustige versie, december 2026)
   - Gewone scrollpagina; de webshop is een eigen pagina (#shop/…)
   - Eén fotokader: de code kiest per foto "vullen" of "volledig tonen"
   - Productdetail is de enige pop-up
   - Winkelwagen met balk tot gratis verzending (€ 70)
   ========================================================================== */
(() => {
  'use strict';

  const IMG_BASE = 'https://primary.jwwb.nl/public/m/n/k/temp-oujpaouzzttwcrmkzzig/';
  const FREE_SHIPPING = 70;
  const SHIPPING = 4.5;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const img = (file, w = 600) => IMG_BASE + file + '?enable-io=true&width=' + w;
  const euro = n => '€ ' + n.toFixed(2).replace('.', ',');
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;
  const CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7"/></svg>';
  const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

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
    shampoo:     { name: 'Shampoo bars', group: 'care', intro: 'Sulfaatvrij, vegan en met de hand gemaakt in Nederland. Eén bar van 65 g vervangt 2 tot 3 flessen shampoo.' },
    conditioner: { name: 'Conditioner bars', group: 'care', intro: 'Sheaboter en kokosolie als voedende basis, plantaardige keratine voor herstel en vitamine B5 voor hydratatie.' },
    haarmasker:  { name: 'Haarmaskers', group: 'care', intro: 'Diepe voeding, glans en herstel. Vrij van siliconen en parabenen.' },
    proef:       { name: 'Proefpakketten', group: 'care', intro: 'Een mini shampoo bar en mini conditioner bar: ontdek op je eigen tempo welke geur bij je past.' },
    body:        { name: 'Body bars', group: 'care', intro: 'Vaste douchezeep met sheaboter, mangoboter en cacaoboter. Elke bar (120 g) vervangt 3 flessen douchegel.' },
    zeep:        { name: 'Ambachtelijke zeep', group: 'care', intro: 'Seizoenszepen, met liefde en vakmanschap handgemaakt.' },
    deo:         { name: 'Deodorant', group: 'care', intro: 'Aluminiumvrij en zacht voor de huid. Eén natuurlijke deodorantcrème gaat maandenlang mee.' },
    masker:      { name: 'Kleimaskers', group: 'care', intro: 'Pure klei die onzuiverheden mild verwijdert. Geen synthetische parfums, parabenen of microplastics.' },
    konjac:      { name: 'Konjac sponzen', group: 'care', intro: '100% plantaardig, van de vezels van de konjacwortel. Reinigt mild en exfolieert zachtjes.' },
    lip:         { name: 'Lippenbalsem', group: 'care', intro: 'Voedende plantaardige boters en oliën. Geen paraffine en geen minerale oliën.' },
    olie:        { name: 'Etherische oliën', group: 'care', intro: 'De pure essentie van planten, voor in de diffuser, in bad of op je huid.' },
    accessoires: { name: 'Accessoires', group: 'care', intro: 'Zeepplankjes en zeepzakjes houden je bars droog, zodat ze langer meegaan.' },
    pakketten:   { name: 'Advies & pakketten', group: 'pakketten', intro: 'Zorgvuldig samengestelde pakketten: ideaal om cadeau te doen of om zelf te proberen.' },
  };
  const GROUPS = {
    hara: { name: 'Ha-Ra producten', intro: 'Kies voor Ha-Ra en je kiest niet voor nóg een schoonmaakmiddel, maar voor een compleet andere manier van schoonmaken.', cats: ['raam', 'vloer', 'doeken', 'middelen', 'matten', 'sets'] },
    care: { name: 'Natuurlijke verzorging', intro: 'Handgemaakte bars en pure verzorging, met ingrediënten die je begrijpt.', cats: ['shampoo', 'conditioner', 'haarmasker', 'proef', 'body', 'zeep', 'deo', 'masker', 'konjac', 'lip', 'olie', 'accessoires'] },
    pakketten: { name: 'Advies & pakketten', intro: CATS.pakketten.intro, cats: ['pakketten'] },
    all: { name: 'Webshop', intro: 'Het hele assortiment van PureSKA op één plek.', cats: [] },
    sale: { name: 'Aanbiedingen', intro: 'Wisselende aanbiedingen op zorgvuldig geselecteerde producten.', cats: [] },
  };
  // Volgorde voor "Alles": per categorie, zodat dezelfde fotostijlen bij elkaar staan.
  const CAT_ORDER = [...GROUPS.hara.cats, ...GROUPS.care.cats, 'pakketten'];
  const catIndex = p => Math.min(...p.c.map(c => { const i = CAT_ORDER.indexOf(c); return i < 0 ? 99 : i; }));
  const inCat = (p, c) => p.c.includes(c);
  const inGroup = (p, g) => g === 'all' || (g === 'sale' ? !!p.o : GROUPS[g].cats.some(c => inCat(p, c)));
  const productsIn = key => PRODUCTS.filter(p => CATS[key] ? inCat(p, key) : inGroup(p, key));

  // Alleen bij deze categorieën heeft elk product een eigen, gecontroleerde tekst en ingrediëntenlijst.
  // Bij de rest staat in products.js een categorietekst; die tonen we als "Over <categorie>" en niet als productkenmerk.
  const OWN_TEXT = ['shampoo', 'conditioner', 'body', 'zeep', 'proef'];
  const hasOwnText = p => p.c.some(c => OWN_TEXT.includes(c));

  /* ---------- Klantreacties: letterlijk van pureska.nl (team-nacht/quotes-letterlijk.md) ---------- */
  const Q = {
    lisa: ['De producten van PureSKA hebben mijn dagelijkse routine volledig veranderd. Ik ben zo blij met de natuurlijke schoonmaakmiddelen en de heerlijke huidverzorging. Een echte aanrader!', 'Lisa Martens'],
    tevreden: ['Ik kan niet genoeg zeggen over de uitstekende service die ik van PureSKA heb ontvangen. Angelique deed haar uiterste best om aan onze behoeften te voldoen en overtrof onze verwachtingen.', 'Een tevreden klant'],
    eva: ['Wat een heerlijke producten! De zeep ruikt fantastisch, voelt zacht aan op mijn huid en gaat verrassend lang mee. Je merkt dat er aandacht is besteed aan de kwaliteit. Ik ben helemaal fan!', 'Eva Groen'],
    nova: ['Echt een aanrader! wat ben ik blij dat ik deze producten heb ontdekt. De producten zijn heerlijk in gebruik en de geuren zijn echt bijzonder en sterk. Vooral de Jasmijn geur zijn echt mijn favoriet geworden. Ik ga hier zeker vaker bestellen.', 'Nova Jacoba'],
    eveline: ['Eerst geprobeerd en nu al fan! Ik twijfelde eerst of deze shampoo bars en conditioner bars wel lekker zouden zijn. daarom besloot ik eerst om een proefpakketje te bestellen. Wat een fijne manier om zo producten uit te proberen voor weinig geld. Ik ben helemaal overtuigd en mijn vervolgbestelling is gedaan', 'Eveline Hendriks'],
    carola: ['Eerst sceptisch, maar helemaal overtuigd. Ik twijfelde eerlijk gezegd vanwege de prijs. Maar dit maakt echt een verschil. Voor mij is hij iedere euro waard', 'Carola J.'],
    yolanthe: ['De tiplijst die ik erbij kreeg is geweldig, wat kan je er veel mee!', 'Yolanthe W.'],
  };
  const PRODUCT_QUOTE = { 24711495: 'carola', 24804070: 'carola', 24804677: 'yolanthe', 24419574: 'nova' };
  const PRODUCT_FACT = { 24804677: 'Een fles vervangt 560 - 840 flessen commerciële huishoudelijke schoonmaakmiddelen bij zuinig gebruik en scheelt 22 kg plastic afval.' };
  function quoteFor(p) {
    if (PRODUCT_QUOTE[p.id]) return Q[PRODUCT_QUOTE[p.id]];
    if (p.c.some(c => ['shampoo', 'conditioner', 'proef'].includes(c))) return Q.eveline;
    if (p.c.some(c => ['body', 'zeep'].includes(c))) return Q.eva;
    if (p.c.includes('middelen')) return Q.lisa;
    return null;
  }

  /* ==========================================================================
     Fotokader: kies per foto "vullen" (vierkant) of "volledig tonen" (de rest)
     ========================================================================== */
  // Regels (team-professioneler/huisstijl-specificatie.md §8 + kwaliteitscontrole fase 2):
  // - productdetail en miniaturen: altijd volledig tonen, nooit bijsnijden
  // - vierkant: vullen
  // - staand (sfeerfoto, product in het midden): vullen, er valt alleen boven en onder een strook af
  // - liggend (Ha-Ra packshots, dweilen met maatlabel, uitlegfoto's met tekst): volledig tonen
  // - staat de hoofdfoto niet vierkant maar de tweede foto wel: wissel ze in de kaart om
  const ratio = el => el.naturalWidth / el.naturalHeight;
  const isSquare = r => r >= 0.9 && r <= 1.1;
  function fitImage(el) {
    if (!el.naturalWidth) return;
    const r = ratio(el);
    const always = el.closest('.p-main, .p-thumbs, [data-fit="contain"]');
    const contain = !!always || (r > 1.1 && !el.closest('[data-fit="cover"]'));
    el.classList.toggle('fit-contain', contain);
    el.classList.toggle('landscape', contain && r > 1.1);
    maybeSwap(el.closest('.photo'));
  }
  function maybeSwap(box) {
    if (!box || box.dataset.swapped || !box.closest('.card')) return;
    const main = box.querySelector('img.main'), alt = box.querySelector('img.alt');
    if (!main || !alt || !main.naturalWidth || !alt.naturalWidth) return;
    if (!isSquare(ratio(main)) && isSquare(ratio(alt))) {
      box.dataset.swapped = '1';
      const m = main.src; main.src = alt.src; alt.src = m;
    }
  }
  document.addEventListener('load', e => {
    if (e.target.tagName === 'IMG' && e.target.closest('.photo')) fitImage(e.target);
  }, true);
  // Kapotte link: probeer de basisfoto van hetzelfde product (JouwWeb zet soms "-standard-xxxxx" achter een kopie)
  document.addEventListener('error', e => {
    const el = e.target;
    if (el.tagName !== 'IMG' || !el.closest('.photo')) return;
    const m = el.src.match(/^(.*-standard)-[a-z0-9]{6}(\.\w+)(\?.*)$/);
    if (m && !el.dataset.retried) { el.dataset.retried = '1'; el.src = m[1] + m[2] + m[3]; return; }
    el.classList.add('broken');
    if (!el.classList.contains('alt')) el.closest('.photo').classList.add('no-img');
  }, true);
  const photo = (main, alt, w, label = '', fit = '') => `<span class="photo"${fit ? ` data-fit="${fit}"` : ''}>
      <img class="main" src="${img(main, w)}" alt="${esc(label)}" loading="lazy" decoding="async" width="${w}" height="${w}">
      ${alt ? `<img class="alt" src="${img(alt, w)}" alt="" loading="lazy" decoding="async" width="${w}" height="${w}">` : ''}
    </span>`;

  // Hover-wissel pas na 200 ms, zodat foto's niet flikkeren tijdens het scrollen
  if (canHover && !reduceMotion) {
    let timer, cur;
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('.card, .cat-tile');
      if (t === cur) return;
      if (cur) cur.classList.remove('hovering');
      clearTimeout(timer); cur = t;
      if (t) timer = setTimeout(() => t.classList.add('hovering'), 200);
    });
  }

  /* ==========================================================================
     Kopbalk en menu
     ========================================================================== */
  const topbar = $('#topbar');
  const onScroll = () => topbar.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const menuBtn = $('#menuBtn'), nav = $('#mainnav');
  function closeMenu() { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  /* ==========================================================================
     Bellen: alleen in de hero, achter de tekst, rustig
     ========================================================================== */
  (() => {
    const cv = $('#bubbles'), hero = $('.hero'), zones = [$('.hero-copy'), ...$$('.hero-cap')];
    if (!cv || reduceMotion) return;
    const ctx = cv.getContext('2d');
    const TINT = ['#9fd3c7', '#c6b6ef', '#cfe3c6'];
    let W, H, dpr, list = [], visible = true;
    const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
    function make(anywhere) {
      const r = (10 + Math.random() * 30) * dpr;
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : H + r * 2, r, vy: (.12 + Math.random() * .25) * dpr, ph: Math.random() * 6.28, sw: .2 + Math.random() * .5, c: Math.floor(Math.random() * 3) };
    }
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.width = hero.clientWidth * dpr; H = cv.height = hero.clientHeight * dpr;
      const n = innerWidth < 700 ? 4 : 6;
      while (list.length < n) list.push(make(true));
      list.length = n;
    }
    function draw(b) {
      const { x, y, r } = b;
      const g = ctx.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,0.04)'); g.addColorStop(.8, 'rgba(255,255,255,0.08)'); g.addColorStop(1, hexA(TINT[b.c], .35));
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = Math.max(1, r * .04); ctx.strokeStyle = hexA(TINT[b.c], .5); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x - r * .38, y - r * .42, r * .2, r * .1, -.7, 0, 6.283); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
    }
    function tick(t) {
      if (visible && !document.hidden) {
        ctx.clearRect(0, 0, W, H);
        const hr = hero.getBoundingClientRect();
        const rects = zones.map(z => { const c = z.getBoundingClientRect(); return [(c.left - hr.left) * dpr, (c.top - hr.top) * dpr, (c.right - hr.left) * dpr, (c.bottom - hr.top) * dpr]; });
        for (const b of list) {
          b.y -= b.vy; b.x += Math.sin(t / 1000 * b.sw + b.ph) * .25 * dpr;
          if (b.y < -b.r * 2) Object.assign(b, make(false));
          // Nooit over tekst of knoppen: vervaag zodra een bel de tekstkolom nadert
          const d = Math.min(...rects.map(([L, T, R, B]) => Math.hypot(Math.max(L - b.x, 0, b.x - R), Math.max(T - b.y, 0, b.y - B))));
          ctx.globalAlpha = Math.min(1, Math.max(0, (d - b.r) / (32 * dpr)));
          if (ctx.globalAlpha > 0) draw(b);
        }
        ctx.globalAlpha = 1;
      }
      requestAnimationFrame(tick);
    }
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(hero);
    addEventListener('resize', resize);
    resize(); requestAnimationFrame(tick);
  })();

  /* ==========================================================================
     Productkaart: één component, overal hetzelfde
     ========================================================================== */
  // Regel van 100: onder € 100 oogt een percentage groter, daarboven een bedrag.
  function discountLabel(p) {
    const save = p.o - p.p;
    return p.o < 100 ? `-${Math.round(save / p.o * 100)}%` : `Bespaar ${euro(save)}`;
  }
  // Uitzonderingen per categorie (kwaliteitscontrole fase 3): koord/labels nooit afsnijden, brede sfeerfoto's wel vullen
  function fitFor(p) {
    if (p.c.includes('olie') || /zeepzak/i.test(p.t)) return 'contain';
    if (p.c.includes('proef') || (p.c.includes('accessoires') && /plank/i.test(p.t))) return 'cover';
    return '';
  }
  function card(p, opts = {}) {
    const el = document.createElement('article');
    el.className = 'card';
    el.dataset.id = p.id;
    // Vloer: de tweede foto's zijn close-ups/screenshots in een andere stijl; die alleen in het productdetail.
    const alt = p.c.includes('vloer') ? null : p.alt[0];
    const badge = p.o ? `<span class="badge sale">${discountLabel(p)}</span>` : opts.badge ? `<span class="badge">${esc(opts.badge)}</span>` : '';
    el.innerHTML = `
      ${badge}
      <button class="media" aria-label="Bekijk ${esc(p.t)}">
        ${photo(p.img, alt, 600, p.t, fitFor(p))}
      </button>
      <div class="body">
        <button class="name">${esc(p.t)}</button>
        <div class="foot">
          <span class="price">${euro(p.p)}${p.o ? `<s>${euro(p.o)}</s>` : ''}</span>
          <button class="add" aria-label="${esc(p.t)} in winkelwagen"><span>${PLUS}</span></button>
        </div>
      </div>`;
    return el;
  }
  document.addEventListener('click', e => {
    const c = e.target.closest('.card');
    if (!c) return;
    const p = BY_ID[c.dataset.id];
    if (e.target.closest('.add')) { addToCart(p.id, 1, e.target.closest('.add')); return; }
    if (e.target.closest('.media, .name')) openProduct(p.id);
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-product]');
    if (b) { openProduct(+b.dataset.product); return; }
    const s = e.target.closest('[data-shop]');
    if (s) {
      e.preventDefault(); closeMenu();
      const key = 'shop/' + s.dataset.shop;
      if (history.state?.layer) { closeModals(true); history.replaceState(null, '', '#' + key); route(true); }
      else go(key);
      return;
    }
    const h = e.target.closest('[data-home]');
    if (h) { e.preventDefault(); closeMenu(); go(''); scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); return; }
    const a = e.target.closest('a[data-scroll]');
    if (a) { e.preventDefault(); closeMenu(); go(a.getAttribute('href').slice(1)); }
  });

  /* ---------- Categorietegels (foto's van pureska.nl) ---------- */
  const HARA_TILES = [
    ['raam', 'image-high-9cc3rh.png', 'img_8038-standard.jpg'],
    ['vloer', 'image-high-9gj7gc.png', 'img_8375-standard.jpg'],
    ['doeken', '749d83c4-5de9-4485-bb4a-928da51faefc-standard.png', 'img_5766-standard.png'],
    ['middelen', '0675325e-d5ec-4cf8-84bc-bd5398566426-standard-ukj5tq.png', '94c9c668-73a6-48e8-8991-86a54049baa8-standard.png'],
    ['matten', 'img_8137-standard.jpg', '5d2a2dcf-7507-480c-8a88-e314b8bd3af0-standard.png'],
    ['sets', '23806b80-fe2b-4572-a85e-5299292f6ed9-standard.png', 'c65fa902-b7de-486c-b56f-5d6201d80cbc-standard.png'],
  ];
  const CARE_TILES = [
    ['shampoo', 'shampoo-bar-kokos-standard.png'],
    ['conditioner', 'conditioner-bar-lavendel-standard.png'],
    ['body', 'body-bar-frangipani-standard.png'],
    ['deo', 'deodorant-promo-jasmijn-standard.png'],
    ['proef', '53665b0f-fdf9-41f7-b6d5-b333008b3a92-standard.png'],
    ['konjac', null],
  ];
  const fromPrice = key => Math.min(...productsIn(key).map(p => p.p));
  const tile = (k, a, b) => `
    <button class="cat-tile" data-shop="${k}">
      ${photo(a, b, 500)}
      <span><b>${CATS[k].name}</b><small>vanaf ${euro(fromPrice(k))}</small></span>
    </button>`;
  $('#haraCats').innerHTML = HARA_TILES.map(([k, a, b]) => tile(k, a, b)).join('');
  $('#careCats').innerHTML = CARE_TILES.map(([k, a]) => {
    const list = productsIn(k);
    return tile(k, a || list[0].img, list.find(p => p.img !== a && p !== list[0])?.img);
  }).join('');
  $('#countHara').textContent = `(${productsIn('hara').length})`;
  $('#countCare').textContent = `(${productsIn('care').length})`;

  /* ---------- Shampoo bars: raster in plaats van carrousel ---------- */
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
  $('#allBarsBtn').textContent = `Bekijk alle ${bars.length} shampoo bars`;
  function renderBars(f) {
    const grid = $('#barGrid');
    grid.innerHTML = '';
    bars.filter(p => f === 'all' || BAR_TAGS[f].includes(p.id)).slice(0, 8)
      .forEach(p => grid.appendChild(card(p, { badge: p.id === 24419574 ? 'Populairste geur' : '' })));
  }
  renderBars('all');
  $('#barFilters').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#barFilters button').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    renderBars(b.dataset.f);
  });

  /* ---------- Pakketten: drie keuzes ---------- */
  // Anker eerst (los samenstellen), het aanbevolen pakket in het midden, een laagdrempelige instap rechts.
  (() => {
    const pack = BY_ID[22929905], bar = BY_ID[24419574], cond = BY_ID[24431350], soap = BY_ID[24453026];
    const los = bar.p + cond.p + soap.p;
    const tiers = [
      { cls: 'anchor', label: 'Los samenstellen', price: euro(los), list: [`Shampoo bar ${euro(bar.p)}`, `Conditioner bar ${euro(cond.p)}`, `Zeep ${euro(soap.p)}`], note: 'Alles los gekocht', btn: `<button class="btn btn-secondary" data-shop="shampoo">Zelf kiezen</button>` },
      { cls: 'best', ribbon: 'Aanbevolen', label: pack.t, price: euro(pack.p), img: pack.img, list: ['Shampoo bar', 'Conditioner bar', 'Natuurlijke zeep', 'Kies zelf je geuren, of laat mij kiezen'], note: `Je bespaart ${euro(los - pack.p)} ten opzichte van los kopen`, btn: `<button class="btn btn-buy" data-add="${pack.id}">In winkelwagen</button>` },
      { cls: 'entry', label: 'Eerst proberen', price: euro(6.95), list: ['Mini shampoo bar', 'Mini conditioner bar', 'Samen 10 tot 15 wasbeurten'], note: 'Kies je geur uit 8 duo\'s', btn: `<button class="btn btn-secondary" data-shop="proef">Kies je proefpakket</button>` },
    ];
    $('#tiers').innerHTML = tiers.map(t => `
      <div class="tier ${t.cls}">
        ${t.ribbon ? `<span class="ribbon">${t.ribbon}</span>` : ''}
        <b class="tier-name">${t.img ? `<button class="link-plain tier-link" data-product="${pack.id}">${esc(t.label)}</button>` : esc(t.label)}</b>
        <p class="tier-price">${t.price}</p>
        <ul>${t.list.map(l => `<li>${CHECK}<span>${esc(l)}</span></li>`).join('')}</ul>
        <p class="tier-note">${esc(t.note)}</p>
        ${t.btn}
      </div>`).join('');
  })();
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-add]');
    if (a) addToCart(+a.dataset.add, 1, a);
  });

  /* ---------- Over mij: één vaste klantreactie ---------- */
  $('#storyQuote').textContent = '“' + Q.tevreden[0] + '”';
  $('#storyQuoteName').textContent = Q.tevreden[1];

  /* ==========================================================================
     Navigatie: home of webshop (#shop/<categorie>)
     ========================================================================== */
  const shop = $('#shop'), grid = $('#shopGrid'), search = $('#shopSearch'), sortSel = $('#shopSort');
  const state = { key: 'all', q: '', sort: 'rec' };
  function go(hash) {
    if (location.hash.slice(1) === hash) route(true);
    else location.hash = hash;
  }
  function route(force) {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith('shop/')) {
      const key = h.slice(5);
      state.key = CATS[key] || GROUPS[key] ? key : 'all';
      if (!force || !document.body.classList.contains('shop-active')) { state.q = ''; search.value = ''; }
      document.body.classList.add('shop-active'); shop.hidden = false;
      renderNav(); renderShop();
      scrollTo({ top: 0 });
      return;
    }
    const wasShop = document.body.classList.contains('shop-active');
    document.body.classList.remove('shop-active'); shop.hidden = true;
    const target = h && document.getElementById(h);
    if (target) target.scrollIntoView({ behavior: wasShop || reduceMotion ? 'auto' : 'smooth' });
    else if (wasShop) scrollTo({ top: 0 });
  }
  addEventListener('hashchange', () => route());

  const NAV = [
    [null, [['all', 'Alles'], ['sale', 'Aanbiedingen'], ['pakketten', 'Pakketten']]],
    ['Schoon huis', [['hara', 'Alle Ha-Ra'], ...GROUPS.hara.cats.map(k => [k, CATS[k].name])]],
    ['Verzorging', [['care', 'Alle verzorging'], ...GROUPS.care.cats.map(k => [k, CATS[k].name])]],
  ];
  function renderNav() {
    $('#shopNav').innerHTML = NAV.map(([h, items]) => `<div class="nav-group">${h ? `<p>${h}</p>` : ''}${items.map(([k, n]) =>
      `<button data-nav="${k}" class="${state.key === k ? 'is-on' : ''}" ${state.key === k ? 'aria-current="true"' : ''}>${n}<span>${productsIn(k).length}</span></button>`).join('')}</div>`).join('');
    const on = $('#shopNav .is-on');
    if (on && innerWidth <= 960) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  $('#shopNav').addEventListener('click', e => {
    const b = e.target.closest('[data-nav]'); if (!b) return;
    go('shop/' + b.dataset.nav);
  });
  function renderShop() {
    const c = CATS[state.key], g = c ? GROUPS[c.group] : GROUPS[state.key];
    $('#shopTitle').textContent = c ? c.name : g.name;
    $('#shopIntro').textContent = c ? c.intro : g.intro;
    $('#crumbCur').textContent = state.key === 'all' ? '' : (c ? c.name : g.name);
    $('#crumbSep').hidden = state.key === 'all';
    const q = norm(state.q.trim());
    let list = productsIn(state.key);
    if (q) {
      const words = q.split(/\s+/);
      list = PRODUCTS.filter(p => {
        const hay = norm([p.t, hasOwnText(p) ? p.n : '', hasOwnText(p) ? p.k : '', ...p.c.map(k => CATS[k]?.name || '')].join(' '));
        return words.every(w => hay.includes(w));
      });
      $('#shopTitle').textContent = `Zoeken: “${state.q.trim()}”`;
      $('#shopIntro').textContent = 'In het hele assortiment';
    }
    const s = state.sort;
    if (s === 'rec') list.sort((a, b) => catIndex(a) - catIndex(b) || b.p - a.p);
    if (s === 'asc') list.sort((a, b) => a.p - b.p);
    if (s === 'desc') list.sort((a, b) => b.p - a.p);
    if (s === 'az') list.sort((a, b) => a.t.localeCompare(b.t, 'nl'));
    if (s === 'sale') list.sort((a, b) => (b.o ? 1 : 0) - (a.o ? 1 : 0));
    $('#resultCount').textContent = `${list.length} ${list.length === 1 ? 'product' : 'producten'}`;
    grid.innerHTML = '';
    list.forEach(p => grid.appendChild(card(p)));
    $('#shopEmpty').hidden = list.length > 0;
  }
  let st;
  search.addEventListener('input', () => { clearTimeout(st); st = setTimeout(() => { state.q = search.value; renderShop(); }, 140); });
  sortSel.addEventListener('change', () => { state.sort = sortSel.value; renderShop(); });
  $('#openSearch').addEventListener('click', () => { go('shop/all'); setTimeout(() => search.focus(), 50); });

  /* ==========================================================================
     Productdetail
     ========================================================================== */
  const modal = $('#product');
  let modalId = null;
  function catLabel(p) { return p.c.map(k => CATS[k]?.name).filter(Boolean)[0] || ''; }
  function openProduct(id) {
    const p = BY_ID[id]; if (!p) return;
    modalId = id;
    const imgs = [p.img, ...p.alt];
    const main = $('#pImg');
    main.classList.remove('broken'); delete main.dataset.retried; main.closest('.photo').classList.remove('no-img');
    main.src = img(p.img, 1000); main.alt = p.t;
    $('#pThumbs').innerHTML = imgs.length > 1 ? imgs.map((f, i) => `<button class="${i ? '' : 'is-on'}" data-f="${f}" aria-label="Foto ${i + 1}"><span class="photo"><img src="${img(f, 200)}" alt="" class="fit-contain"></span></button>`).join('') : '';
    const cat = p.c.map(k => CATS[k]).find(Boolean);
    $('#pCat').textContent = catLabel(p);
    $('#pTitle').textContent = p.t;
    $('#pPrice').innerHTML = euro(p.p) + (p.o ? `<s>${euro(p.o)}</s>` : '');
    const own = hasOwnText(p);
    $('#pNote').textContent = own ? p.n : '';
    $('#pNote').hidden = !own;
    const extra = p.c.includes('shampoo') ? 'Een bar van ± 65 g is goed voor 70 tot 80 wasbeurten en vervangt ongeveer 3 flessen shampoo. Sulfaatvrij, vegan en handgemaakt in Nederland.'
      : p.c.includes('body') ? 'Elke body bar (120 g) vervangt 3 flessen douchegel.'
      : PRODUCT_FACT[p.id] || '';
    if (own) {
      $('#pWhyTitle').textContent = 'Waarom het werkt';
      $('#pWhyText').textContent = extra || cat.intro;
      $('#pIng').textContent = p.k ? 'Ingrediënten en kenmerken: ' + p.k : '';
      $('#pIng').hidden = !p.k;
    } else {
      $('#pWhyTitle').textContent = 'Over ' + cat.name.toLowerCase();
      $('#pWhyText').textContent = (PRODUCT_FACT[p.id] ? PRODUCT_FACT[p.id] + ' ' : '') + cat.intro;
      $('#pIng').hidden = true;
    }
    $('#pHow').hidden = !p.c.includes('shampoo') && !p.c.includes('proef');
    $('#pHow').open = false;
    const q = quoteFor(p);
    $('#pQuote').hidden = !q;
    if (q) { $('#pQuote blockquote').textContent = '“' + q[0] + '”'; $('#pQuote figcaption').textContent = q[1]; }
    $('#pQty').value = 1;
    updateShipHint();
    openLayer(modal);
  }
  $('#pThumbs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const main = $('#pImg');
    main.classList.remove('broken'); delete main.dataset.retried; main.closest('.photo').classList.remove('no-img');
    main.src = img(b.dataset.f, 1000);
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
    $('#pShip').innerHTML = (p.p >= FREE_SHIPPING || left <= 0 ? '<b>Gratis verzending</b>' : `Verzending ${euro(SHIPPING)}. Met dit product nog <b>${euro(left)}</b> tot gratis verzending.`) + ' Voor 17:00 besteld, volgende dag verzonden (mits op voorraad).';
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
    if (from && from.classList.contains('add')) {
      from.classList.add('done'); from.firstElementChild.innerHTML = CHECK;
      setTimeout(() => { from.classList.remove('done'); from.firstElementChild.innerHTML = PLUS; }, 1400);
    }
    const left = FREE_SHIPPING - cartTotal();
    toast(left > 0 ? `Toegevoegd. Nog ${euro(left)} tot gratis verzending.` : 'Toegevoegd. Je bestelling wordt gratis verzonden.');
    updateShipHint();
  }
  function renderCart() {
    const n = Object.values(cart).reduce((a, b) => a + b, 0), total = cartTotal();
    const cc = $('#cartCount'); cc.textContent = n; cc.classList.toggle('has', n > 0);
    const left = FREE_SHIPPING - total;
    $('#shipText').innerHTML = total === 0 ? `Gratis verzending vanaf <b>${euro(FREE_SHIPPING)}</b>` : left > 0 ? `Nog <b>${euro(left)}</b> tot gratis verzending` : 'Je bestelling wordt <b>gratis verzonden</b>';
    $('#shipBar').style.width = Math.min(100, total / FREE_SHIPPING * 100) + '%';
    const ship = total === 0 || total >= FREE_SHIPPING ? 0 : SHIPPING;
    $('#cartSub').textContent = euro(total);
    $('#cartShip').textContent = total === 0 ? '—' : ship ? euro(ship) : 'Gratis';
    $('#cartTotal').textContent = euro(total + ship);
    renderUpsell(total);
    const items = Object.entries(cart).filter(([id]) => BY_ID[id]);
    $('#cartItems').innerHTML = items.length ? items.map(([id, q]) => {
      const p = BY_ID[id];
      return `<li data-id="${id}">${photo(p.img, null, 160)}<div><div class="t">${esc(p.t)}</div>
        <div class="qty"><button data-cq="-1" aria-label="Minder">−</button><input value="${q}" readonly aria-label="Aantal"><button data-cq="1" aria-label="Meer">+</button></div></div>
        <span class="lp">${euro(p.p * q)}</span></li>`;
    }).join('') : `<li class="empty-cart">Je mandje is nog leeg.</li>`;
  }
  // Aanvullers: maximaal 3 passende producten die je over de grens voor gratis verzending helpen.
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
      `<button class="up" data-add="${p.id}">${photo(p.img, null, 120)}<span>${esc(p.t)}</span><b>${euro(p.p)}</b></button>`).join('');
  }
  $('#cartItems').addEventListener('click', e => {
    const b = e.target.closest('[data-cq]'); if (!b) return;
    const id = b.closest('li').dataset.id;
    cart[id] = (cart[id] || 0) + +b.dataset.cq;
    if (cart[id] <= 0) delete cart[id];
    saveCart();
  });
  $('#openCart').addEventListener('click', () => openLayer(cartEl));
  $('#checkout').addEventListener('click', () => {
    if (!cartTotal()) { toast('Je mandje is nog leeg.'); return; }
    $('#thanksName').textContent = profile.name ? ', ' + profile.name : '';
    const hasBar = Object.keys(cart).some(id => BY_ID[id]?.c.some(c => ['shampoo', 'proef'].includes(c)));
    $('#thanksTip').textContent = hasBar ? 'Tip voor je eerste wasbeurt: geef je haar 2 tot 4 weken om te wennen aan een bar zonder siliconen. Na een paar weken vraag ik je graag hoe het bevalt.'
      : 'Over een paar weken vraag ik je graag hoe het bevalt. Jouw ervaring helpt andere klanten kiezen.';
    openLayer($('#thanks'));
  });

  /* ==========================================================================
     Lagen: één tegelijk (productdetail, mandje, keuzehulp, gids, bedankt)
     ========================================================================== */
  const scrim = $('#scrim');
  const LAYERS = ['product', 'cart', 'quiz', 'guide', 'thanks'].map(id => $('#' + id));
  let lastFocus = null;
  // Terugknop (vooral op mobiel) sluit een open venster in plaats van de pagina eronder te wisselen
  function openLayer(el) {
    LAYERS.forEach(l => l !== el && l.classList.contains('show') && hideLayer(l, true));
    if (!history.state?.layer) history.pushState({ layer: 1 }, '');
    if (!el.classList.contains('show')) lastFocus = document.activeElement;
    el.hidden = false; scrim.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => { el.classList.add('show'); scrim.classList.add('show'); });
    setTimeout(() => $('.close', el)?.focus(), 60);
  }
  function hideLayer(el, keepScrim, fromHistory) {
    el.classList.remove('show');
    setTimeout(() => { if (!el.classList.contains('show')) el.hidden = true; }, 400);
    if (!keepScrim) {
      if (history.state?.layer && !fromHistory) history.back();
      scrim.classList.remove('show');
      document.documentElement.style.overflow = '';
      setTimeout(() => { if (!LAYERS.some(l => l.classList.contains('show'))) scrim.hidden = true; }, 400);
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    }
  }
  function closeModals(fromHistory) { LAYERS.forEach(l => l.classList.contains('show') && hideLayer(l, false, fromHistory)); }
  addEventListener('popstate', () => { if (LAYERS.some(l => l.classList.contains('show'))) closeModals(true); });
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-close]'); if (c) { hideLayer($('#' + c.dataset.close)); return; }
    if (e.target.closest('[data-guide]')) { openLayer($('#guide')); return; }
    const q = e.target.closest('[data-quiz]');
    if (q) { closeMenu(); startQuiz(q.dataset.quiz); }
  });
  scrim.addEventListener('click', () => closeModals());
  LAYERS.forEach(l => l.addEventListener('click', e => { if (e.target === l) hideLayer(l); }));
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (LAYERS.some(l => l.classList.contains('show'))) closeModals();
    else closeMenu();
  });

  /* ==========================================================================
     Keuzehulp: kleine stappen, persoonlijk advies, onthoudt je naam
     ========================================================================== */
  let profile = {};
  try { profile = JSON.parse(localStorage.getItem('pureska-profile')) || {}; } catch (_) { profile = {}; }
  const saveProfile = () => localStorage.setItem('pureska-profile', JSON.stringify(profile));
  const QUIZ = {
    start: { q: 'Waar wil je mee beginnen?', sub: 'Eén klik per vraag. Je zit nergens aan vast.', opts: [
      ['', 'Een schoon huis', 'Sneller klaar, zonder strepen', 'huis'],
      ['', 'Mijn haar', 'Shampoo & conditioner bars', 'haar'],
      ['', 'Mijn huid & lichaam', 'Douchen, deo, gezicht, lippen', 'huid'],
    ] },
    huis: { q: 'Waar wil je vanaf?', sub: 'Kies wat je nu het meest ergert.', opts: [
      ['', 'Strepen op mijn ramen', '', { id: 24711495, why: 'De bekende Ha-Ra raamwisser: wassen en droogtrekken in één beweging. Je hebt enkel water en een druppel verzorgingsmiddel nodig.', alt: 'raam' }],
      ['', 'Vloeren die niet echt schoon worden', '', { id: 22929818, why: 'Het doordachte Ha-Ra vloersysteem reinigt tot diep in de poriën van de vloer, met minimale toevoeging van water.', alt: 'vloer' }],
      ['', 'Kalk en vuil in de badkamer', '', { id: 23689748, why: 'Perfect op elkaar afgestemde vezels en reinigers voor de badkamer. Zo begin je direct goed.', alt: 'sets' }],
      ['', 'Doffe kranen, spiegels en kookplaat', '', { id: 23422967, why: 'Onmisbaar voor glanzende kranen, kookplaten en spiegels. Neemt vuil, vet en stof op zonder agressieve chemicaliën.', alt: 'doeken' }],
      ['', 'Een frisse wc zonder gedoe', '', { id: 23705020, why: 'Gewoon een tab in de wc. Een set van 52 stuks.', alt: 'middelen' }],
    ] },
    haar: { q: 'Wat wil je vooral voor je haar?', sub: 'Er is geen fout antwoord.', opts: [
      ['', 'Droog of beschadigd haar herstellen', '', { id: 24418045, trial: 24464589, why: 'Hydrate & Repair: intensieve hydratatie met arganolie en drie plantaardige proteïnen.', alt: 'shampoo' }],
      ['', 'Meer volume', '', { id: 24419488, trial: 24465557, why: 'Bloemig-romige frangipanigeur voor volume, met rijst- en tarweproteïne.', alt: 'shampoo' }],
      ['', 'Mooi grijs of blond haar, zonder gele tonen', '', { id: 24419655, trial: 24464694, why: 'Echte lavendel en paarse pigmenten voor grijs en blond haar.', alt: 'shampoo' }],
      ['', 'Een gevoelige hoofdhuid', '', { id: 24419725, trial: 24464822, why: 'Voor een gevoelige hoofdhuid die niet zonder geur wil. CAPB-vrij, met kamillepoeder.', alt: 'shampoo' }],
      ['', 'Haar dat dunner of zwakker wordt', '', { id: 24419324, trial: 24464589, why: 'Restore & Strength: castorolie, ghassoul klei en drie plantaardige proteïnen.', alt: 'shampoo' }],
      ['', 'Zo puur mogelijk, zonder parfum', '', { id: 24419719, trial: 24464822, why: 'De puurste bar: geen parfum, geen kleurstoffen, geen CAPB.', alt: 'shampoo' }],
      ['', 'Gewoon heerlijk ruiken', '', { id: 24419574, trial: 24464589, why: 'De populairste geur: tropisch en romig.', alt: 'shampoo' }],
    ], next: 'ervaring' },
    ervaring: { q: 'Heb je al eens een shampoo bar gebruikt?', sub: 'Dan weet ik waar je het beste kunt beginnen.', opts: [
      ['', 'Ja, ik ben al om', 'Geef me meteen een hele bar', 'ja'],
      ['', 'Nee, nog nooit', 'Ik wil het eerst proberen', 'nee'],
    ] },
    huid: { q: 'Waar ben je naar op zoek?', sub: 'Kies wat het beste past.', opts: [
      ['', 'Douchen zonder plastic flessen', '', { id: 24454058, why: 'Zo voedend dat je bodylotion overbodig wordt. Elke body bar vervangt 3 flessen douchegel.', alt: 'body' }],
      ['', 'Iets heel milds voor een gevoelige huid', '', { id: 24463340, why: 'De mildste body bar: zonder parfum en kleurstoffen.', alt: 'body' }],
      ['', 'Een deodorant zonder aluminium', '', { id: 24498957, why: 'Aluminiumvrije deodorantcrème. Eén pot gaat maandenlang mee.', alt: 'deo' }],
      ['', 'Mijn gezicht zuiveren', '', { id: 24540225, why: 'Pure klei die onzuiverheden mild verwijdert. Geen synthetische parfums, parabenen of microplastics.', alt: 'masker' }],
      ['', 'Zachte lippen', '', { id: 24517762, why: 'Voedende plantaardige boters en oliën. Geen paraffine en geen minerale oliën.', alt: 'lip' }],
    ] },
  };

  let qState = {};
  function startQuiz(path) {
    qState = { step: 0, hist: [], path: QUIZ[path] ? path : 'start' };
    renderQuiz(qState.path);
    openLayer($('#quiz'));
  }
  function renderQuiz(key) {
    const s = QUIZ[key], body = $('#quizBody');
    qState.key = key; qState.step++; qState.hist.push(key);
    $('#quizBar').style.width = Math.min(90, qState.step * 28) + '%';
    body.innerHTML = `
      <p class="eyebrow">Keuzehulp · vraag ${qState.step}</p>
      <h3 id="quizTitle">${s.q}</h3><p class="muted">${s.sub}</p>
      <div class="quiz-opts">${s.opts.map((o, i) => `<button class="qopt" data-i="${i}"><b>${o[1]}</b>${o[2] ? `<small>${o[2]}</small>` : ''}</button>`).join('')}</div>
      ${qState.step > 1 ? '<button class="link back" data-back>Terug</button>' : ''}`;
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
      <button class="btn btn-primary">Toon mijn advies</button></form>`;
    $('.quiz-name').addEventListener('submit', e => {
      e.preventDefault();
      const n = $('#qName').value.trim();
      if (n) profile.name = n.charAt(0).toUpperCase() + n.slice(1);
      showResult();
    });
    setTimeout(() => $('#qName')?.focus(), 60);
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
        <button class="q-img" data-product="${rec.id}" aria-label="Bekijk ${esc(rec.t)}">${photo(rec.img, null, 500, rec.t)}</button>
        <div>
          <b class="q-name">${esc(rec.t)}</b>
          <p class="q-price">${euro(rec.p)}${rec.o ? ` <s>${euro(rec.o)}</s>` : ''}</p>
          <p>${esc(rec === main ? pick.why : 'Nog nooit een bar gebruikt? Begin met dit proefpakket: een mini shampoo bar én mini conditioner bar, samen 10 tot 15 wasbeurten. Bevalt het? Dan kies je daarna de hele bar.')}</p>
          ${rec !== main ? `<p class="muted">Daarna aan te raden: <button class="link" data-product="${main.id}">${esc(main.t)}</button>. ${esc(pick.why)}</p>` : ''}
          <div class="row"><button class="btn btn-buy" data-add="${rec.id}">In winkelwagen</button>
          <button class="link" data-shop="${pick.alt}">Bekijk alternatieven</button></div>
          <p class="q-ship">${rec.p >= FREE_SHIPPING ? 'Gratis verzending' : `Verzending ${euro(SHIPPING)}, gratis vanaf ${euro(FREE_SHIPPING)}`} · <a href="https://wa.me/31611372902" target="_blank" rel="noopener">Twijfel? App me</a></p>
        </div>
      </div>`;
  }
  function renderResume() {
    const p = BY_ID[profile.advice], box = $('#quizResume');
    if (profile.name) $('#heroEyebrow').textContent = `Welkom terug, ${profile.name}`;
    if (!p) return;
    box.hidden = false;
    box.innerHTML = `${photo(p.img, null, 120)}<span><small>Jouw advies</small>${esc(p.t)} · ${euro(p.p)}</span><button class="btn btn-buy btn-sm" data-add="${p.id}">In winkelwagen</button>`;
  }
  renderResume();

  /* ---------- Melding ---------- */
  let tt;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2800);
  }

  /* ---------- Rustig binnenkomen, één keer per blok ---------- */
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(ens => ens.forEach(en => { if (en.isIntersecting) { en.target.classList.add('seen'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('#home .section-head, #home .cat-block, #home .tiers, #home .story, #barGrid').forEach(el => { el.classList.add('reveal-in'); io.observe(el); });
  }

  /* ---------- Start ---------- */
  renderCart();
  if (location.hash) route();
})();
