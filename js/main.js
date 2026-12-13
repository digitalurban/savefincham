/* Save Fincham — interactions */
(function () {
  const C = window.SF_CONFIG || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---- hero horizon: sit the landscape just under the headline ---- */
  const hero = $('.hero'), h1 = $('.hero h1');
  const land = $('.hero-land');
  const setHz = () => {
    if (!hero || !h1) return;
    const narrow = innerWidth < 861;
    const hz = h1.getBoundingClientRect().bottom - hero.getBoundingClientRect().top + (narrow ? 70 : 28);
    hero.style.setProperty('--hz', Math.round(hz) + 'px');
    if (land) land.setAttribute('preserveAspectRatio', narrow ? 'xMaxYMin slice' : 'xMinYMin slice');
    placeChurch(narrow);
  };
  // keep the distant church in view: sit it on the horizon in the gap between headline and sign
  function placeChurch(narrow) {
    const ch = $('.hero-church'), sign = $('.hero-sign');
    if (!ch || !land) return;
    const hr = hero.getBoundingClientRect(), lr = land.getBoundingClientRect();
    const s = Math.max(lr.width / 1600, lr.height / 240) * (narrow ? 0.85 : 1);
    const horizon = lr.top - hr.top + 80 * Math.max(lr.width / 1600, lr.height / 240);
    const w = 82 * s, h = 72 * s;
    // right edge of the headline text
    const rg = document.createRange(); rg.selectNodeContents(h1);
    const textRight = Math.max(...[...rg.getClientRects()].map(r => r.right)) - hr.left;
    // free stretch of horizon: between headline and sign on desktop, across the width on phones
    let lo = narrow ? hr.width * 0.08 : textRight + 8;
    let hi = narrow ? hr.width * 0.92 : (sign ? sign.getBoundingClientRect().left - hr.left - 8 : hr.width * 0.95);
    if (hi - lo < w) { lo = Math.max(0, hi - w); }
    // pick the widest gap between trees inside that stretch
    const trunks = [...land.querySelectorAll('rect[fill="#4a3b2a"]')].map(t => { const r = t.getBoundingClientRect(); return [r.left - hr.left - 26 * s, r.right - hr.left + 26 * s]; })
      .filter(([a, b]) => b > lo && a < hi).sort((p, q) => p[0] - q[0]);
    let edges = [lo, ...trunks.flat(), hi], best = [lo, hi], bw = -1;
    for (let k = 0; k < edges.length; k += 2) { const g = edges[k + 1] - edges[k]; if (g > bw) { bw = g; best = [edges[k], edges[k + 1]]; } }
    let x = (best[0] + best[1]) / 2 - w / 2;
    x = Math.max(lo, Math.min(x, hi - w));
    ch.style.width = w + 'px'; ch.style.height = h + 'px';
    ch.style.transform = `translate(${Math.round(x)}px, ${Math.round(horizon - 70 * s)}px)`;
    ch.style.opacity = 1;
  }
  setHz(); addEventListener('resize', setHz); document.fonts && document.fonts.ready.then(setHz);

  /* ---- mobile menu ---- */
  const btn = $('.menu-btn'), nav = $('#nav');
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
  $$('#nav a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); btn.setAttribute('aria-expanded', false); }));

  /* ---- active nav link ---- */
  const links = $$('#nav a[href^="#"]');
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => spy.observe(s));

  /* ---- reveal on scroll ---- */
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => rv.observe(el));

  /* ---- countdown ---- */
  const dl = new Date(C.deadline || '2027-01-08T23:59:00Z');
  const days = Math.ceil((dl - new Date()) / 864e5);
  if (days > 0) $('#cd-days').textContent = days;
  else $('#countdown').hidden = true;

  /* ---- email links ---- */
  const email = C.email || 'hello@savefincham.org.uk';
  $$('.js-email').forEach(e => e.textContent = email);
  $$('.js-mail').forEach(a => a.href = `mailto:${email}?subject=${encodeURIComponent(a.dataset.subject || 'Save Fincham')}`);

  /* ---- share ---- */
  const url = C.siteUrl || location.href.split('#')[0];
  const msg = 'Save Fincham: what the Longmarsh data centre and solar farm means for us, and how to get involved';
  $('#share-wa').href = 'https://wa.me/?text=' + encodeURIComponent(msg + ' ' + url);
  $('#share-fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
  $('#share-copy').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText(url); e.target.textContent = 'Copied!'; }
    catch { e.target.textContent = url; }
    setTimeout(() => e.target.textContent = 'Copy link', 2500);
  });

  /* ---- simple galleries ---- */
  function gallery(thumbsSel, mainSel, capSel) {
    const main = $(mainSel); if (!main) return;
    $$(thumbsSel + ' button').forEach(b => b.addEventListener('click', () => {
      $$(thumbsSel + ' button').forEach(x => x.classList.remove('on'));
      b.classList.add('on'); main.src = b.dataset.src; main.alt = b.dataset.alt || '';
      if (capSel) $(capSel).textContent = (b.dataset.alt || '') + '. Independent and unofficial; check anything important against the original documents.';
    }));
  }
  gallery('#viewer-thumbs', '#viewer-main', '#viewer-cap');
  gallery('#sign-thumbs', '#sign-main');


  /* in-page links: re-check the landing spot once lazy images above have loaded */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
    let n = 0; const fix = () => { const top = t.getBoundingClientRect().top - 84; if (Math.abs(top) > 40) window.scrollBy({ top, behavior: 'auto' }); if (++n < 3) setTimeout(fix, 700); };
    setTimeout(fix, 900);
  });

  /* ---- sign order (Google Form) ---- */
  const p = C.signPrice;
  if ($('#price')) {
    const tbc = C.signPriceTbc && p != null;
    $('#price').textContent = p == null ? '£TBC' : '£' + (Number.isInteger(p) ? p : p.toFixed(2)) + (tbc ? '*' : '');
    const bo = C.signPriceBoardOnly, gbp = n => '£' + (Number.isInteger(n) ? n : n.toFixed(2));
    $('#price-note').textContent = p == null ? 'price to be confirmed'
      : 'with a timber post' + (bo != null ? ' · ' + gbp(bo) + (tbc ? '*' : '') + ' board only' : '') + (tbc ? ' (*estimated, tbc)' : '');
  }
  { const g = n => '£' + (Number.isInteger(n) ? n : n.toFixed(2));
    if (C.signPrice != null) $$('.js-price-post').forEach(e => e.textContent = g(C.signPrice));
    if (C.signPriceBoardOnly != null) $$('.js-price-board').forEach(e => e.textContent = g(C.signPriceBoardOnly)); }
  if (C.petitionUrl) $$('.js-petition').forEach(a => a.href = C.petitionUrl);
  if (C.petitionCount) $$('.js-pet-count').forEach(e => e.textContent = Number(C.petitionCount).toLocaleString('en-GB'));
  if (C.petitionCountDate) $$('.js-pet-asof').forEach(e => e.textContent = 'Count as of ' + C.petitionCountDate + '.');
  if (C.orderFormUrl) $$('.js-order').forEach(a => a.href = C.orderFormUrl);

  /* ---- map ---- */
  if (!window.L || !$('#map')) return;
  const map = L.map('map', { scrollWheelZoom: false, zoomControl: false, attributionControl: true }).setView([52.68, 0.42], 11);
  L.control.zoom({ position: 'topright' }).addTo(map);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
  map.on('click', () => map.scrollWheelZoom.enable());

  const labels = {
    solar: 'Solar panels (up to 4.5 m)', datacentre_west: 'Data centre campus, 400 kV substation & batteries (up to 25 m)',
    walpole_substation: 'New substation area at Walpole', substation_bess_east: 'Eastern substation & batteries',
    cable_buried: 'Underground cable corridor', ohl_50: 'Overhead line corridor (towers up to 50 m)', ohl_35: 'Overhead line corridor (towers up to 35 m)',
    biodiversity: 'Biodiversity enhancement area', access_track: 'Access track', boundary: 'Official site boundary'
  };
  const style = f => {
    const p = f.properties, k = p.kind;
    if (k === 'boundary') return { color: '#e3262c', weight: 2.2, fill: false };
    if (k === 'ohl_50_line' || k === 'ohl_35_line') return { color: '#6a5acd', weight: 3, dashArray: k === 'ohl_35_line' ? '6 5' : null };
    if (k === 'tower') return { color: '#3c2f8f', weight: 1, fillColor: '#6a5acd', fillOpacity: 1 };
    return { color: p.color || '#888', weight: 1, fillColor: p.color || '#888', fillOpacity: k === 'datacentre_west' ? .75 : .55 };
  };
  const skip = new Set(['boundary_area', 'buffer300', 'other_solar']);
  let groups = { west: [], east: [], all: [] };

  fetch('data/longmarsh.geojson').then(r => r.json()).then(gj => {
    const layer = L.geoJSON(gj, {
      filter: f => !skip.has(f.properties.kind),
      style,
      onEachFeature: (f, l) => {
        const p = f.properties, name = labels[p.kind] || p.name || '';
        if (name) l.bindPopup(`<strong>${name}</strong>${p.area_ha ? `<br>${Number(p.area_ha).toLocaleString('en-GB')} ha` : ''}${p.height && +p.height > 0 ? `<br>Max height ${p.height} m` : ''}<br><small>Source: EIA Scoping Report, Oct 2026</small>`);
      }
    }).addTo(map);
    const all = layer.getBounds();
    // West = data centre zone + western solar; East = solar east of ~0.45°E
    const west = L.latLngBounds([]), east = L.latLngBounds([]);
    layer.eachLayer(l => {
      if (!l.getBounds) return;
      const b = l.getBounds(), k = l.feature.properties.kind;
      if (!['solar', 'datacentre_west', 'substation_bess_east', 'biodiversity'].includes(k)) return;
      // split multipolygons by part
      const parts = l.feature.geometry.type === 'MultiPolygon' ? l.feature.geometry.coordinates : [l.feature.geometry.coordinates];
      parts.forEach(poly => poly[0].forEach(([x, y]) => { if (x < 0.40) west.extend([y, x]); else if (x > 0.45) east.extend([y, x]); }));
    });
    groups = { all, west, east };
    show('west', false);
  }).catch(() => { $('#map').innerHTML = '<p style="padding:24px;color:#333">The map could not load here. <a href="https://digitalurban.org/longmarsh-viewer/">Open the Data Viewer</a>.</p>'; });

  function show(v, anim = true) {
    const b = groups[v]; if (!b || !b.isValid()) return;
    map.flyToBounds(b, { padding: [30, 30], duration: anim ? 1.1 : 0 });
    $$('.map-tabs button').forEach(x => x.classList.toggle('on', x.dataset.view === v));
  }
  $$('.map-tabs button').forEach(b => b.addEventListener('click', () => show(b.dataset.view)));
})();
