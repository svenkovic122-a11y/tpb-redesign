/* TPB Redesign — page helpers (runs at document_end).
   - "All" searches exclude porn; porn rows on mixed lists are hidden unless you asked for porn
   - torrent names are split into a clean title + year/episode + quality tags (full name stays as tooltip)
   - a filter bar that only offers tags present in the results
   - uploader status skulls → small check badge; dates → relative age
   Never touches the direct children of a result row: the site's sort uses span:nth-child(n). */
(() => {
  'use strict';
  const doc = document;
  const SAFE_CATS = '100,200,300,400,600';           // everything except porn (500)
  const params = new URLSearchParams(location.search);
  const q = params.get('q') || '';
  const catParam = params.get('cat') || '';
  const adultAsked = /(^|,)5\d\d\b/.test(catParam) || params.has('porn') || /^(category|top100):(48h_)?5\d\d/.test(q);
  doc.documentElement.classList.add('tx');

  const el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const catOf = (a) => { const m = a && (a.getAttribute('href') || '').match(/:(?:48h_)?(\d{3})\b/); return m ? +m[1] : 0; };

  /* ---------------- name parsing ---------------- */
  const VIDEO_TAGS = [
    ['res', '4K', /\b(2160p|4k|uhd)\b/i],
    ['res', '1080p', /\b1080[pi]\b/i],
    ['res', '720p', /\b720p\b/i],
    ['res', '480p', /\b(480p|576p)\b/i],
    ['hdr', 'HDR', /\b(hdr10\+?|hdr|dolby ?vision|dovi)\b|\bDV\b/i],
    ['src', 'BluRay', /\b(blu-?ray|bdrip|brrip|bdremux|remux)\b/i],
    ['src', 'WEB', /\bweb[- ]?(dl|rip)\b|\bWEB\b|\bAMZN\b|\bNF\b|\bDSNP\b|\bATVP\b|\bHMAX\b/],
    ['src', 'HDTV', /\bhdtv\b/i],
    ['src', 'DVD', /\b(dvdrip|dvdr|dvd5|dvd9|dvdscr)\b/i],
    ['src', 'CAM', /\b(hdcam|camrip|telesync|hdts)\b|\b(CAM|TS)\b/],
    ['codec', 'H.265', /\b(x265|h ?265|hevc)\b/i],
    ['codec', 'H.264', /\b(x264|h ?264|avc)\b/i],
    ['codec', 'AV1', /\bav1\b/i],
  ];
  const AUDIO_TAGS = [
    ['fmt', 'FLAC', /\bflac\b/i],
    ['fmt', 'MP3', /\bmp3\b/i],
    ['fmt', 'Hi-Res', /\b24[ -]?bit\b/i],
  ];
  const GROUP_ORDER = ['res', 'hdr', 'src', 'codec', 'fmt'];

  function spaceOut(s) {
    // "The.Matrix.1999.1080p" → "The Matrix 1999 1080p", but keep "5.1", "22.04", "H.264" style dots
    if ((s.match(/[._]/g) || []).length < 2 || (s.match(/ /g) || []).length > 1) {
      return s.replace(/(\p{L}{2,})[._](?=\p{L})/gu, '$1 ');   // mixed names like "La.Haine (1995)"
    }
    return s.replace(/_/g, ' ')
      .replace(/(^|\D)(\d{1,2})\.(\d)/g, '$1$2․$3')
      .replace(/\./g, ' ')
      .replace(/․/g, '.')
      .replace(/\s{2,}/g, ' ').trim();
  }

  function parseName(raw, cat) {
    const fam = Math.floor(cat / 100);
    let s = spaceOut(raw.trim());
    const tags = [];
    const out = { title: s, year: '', ep: '', tags };
    const cuts = [];
    const media = fam === 2 || fam === 5;
    const list = media ? VIDEO_TAGS : fam === 1 ? AUDIO_TAGS : [];
    const seen = new Set();
    for (const [group, label, re] of list) {
      const m = s.match(re);
      if (!m) continue;
      cuts.push(m.index);
      if (seen.has(group)) continue;      // one tag per group
      seen.add(group); tags.push({ group, label });
    }
    tags.sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group));

    if (media || fam === 1) {
      const y = s.match(/[\[(]?\b(19[2-9]\d|20[0-3]\d)\b[\])]?/);
      if (y && y.index > 0) { out.year = y[1]; cuts.push(y.index); }
      const ep = s.match(/\bS(\d{1,2}) ?E(\d{1,3})\b/i) || s.match(/\b(\d{1,2})x(\d{2})\b/);
      const season = s.match(/\bS(\d{1,2})\b(?! ?E\d)/i) || s.match(/\bSeason ?(\d{1,2})\b/i);
      if (ep) { out.ep = 'S' + ep[1].padStart(2, '0') + 'E' + ep[2].padStart(2, '0'); cuts.push(ep.index); }
      else if (season) { out.ep = 'Season ' + (+season[1]); cuts.push(season.index); }
      else if (/\bcomplete series\b/i.test(s)) { out.ep = 'Complete'; cuts.push(s.search(/\bcomplete series\b/i)); }
      const br = s.search(/[\[(]/);
      if (br > 0) cuts.push(br);
      const cut = Math.min(...cuts.filter((i) => i >= 2), s.length);
      const t = s.slice(0, cut).replace(/[\s\-–—:,.+(\[]+$/, '').trim();
      if (t.length >= 2) out.title = t;
    } else {
      // apps, games, other: keep the name, lift short trailing [tags] out of it
      let m;
      while ((m = s.match(/\s*[\[(]([^\[\]()]{2,24})[\])]\s*$/)) && tags.length < 2) {
        tags.unshift({ group: 'note', label: m[1].trim() });
        s = s.slice(0, m.index).trim();
      }
      out.title = s || raw;
    }
    return out;
  }

  function renderName(a, info, raw) {
    a.title = raw;
    a.textContent = '';
    a.append(el('span', 'tx-title', info.title));
    if (info.year) a.append(el('span', 'tx-year', info.year));
    if (info.ep) a.append(el('span', 'tx-ep', info.ep));
    if (info.tags.length) {
      const box = el('span', 'tx-tags');
      for (const t of info.tags) box.append(el('span', 'tx-tag tx-' + t.group + (t.label === '4K' || t.label === 'HDR' ? ' tx-hi' : ''), t.label));
      a.after(box);
    }
  }

  /* ---------------- uploader badge, dates ---------------- */
  const STATUS = { VIP: 'VIP uploader', Trusted: 'Trusted uploader', Helper: 'Site helper' };
  function badgeFor(img) {
    const kind = img.getAttribute('alt') || '';
    const b = el('span', 'tx-badge tx-badge-' + kind.toLowerCase());
    b.title = STATUS[kind] || kind;
    return b;
  }
  function age(iso) {
    const d = new Date(iso + 'T00:00:00Z');
    if (isNaN(d)) return '';
    const days = Math.floor((Date.now() - d) / 864e5);
    if (days < 1) return 'today';
    if (days < 2) return 'yesterday';
    if (days < 14) return days + ' days';
    if (days < 60) return Math.round(days / 7) + ' weeks';
    if (days < 365) return Math.round(days / 30.4) + ' months';
    const y = days / 365.25;
    return (y < 2 ? Math.round(y * 10) / 10 : Math.round(y)) + (y < 1.05 ? ' year' : ' years');
  }

  /* ---------------- header search: "All" = no porn ---------------- */
  function patchHeaderSelect() {
    const box = doc.querySelector('header input#search');
    if (box && /^(top100|category|user):/i.test(box.value)) box.value = '';   // don't show "top100:recent" as a search
    const sel = doc.getElementById('cat');
    if (!sel || sel.tagName !== 'SELECT') return;
    const all = sel.querySelector('option[value="0"]');
    if (all) all.value = SAFE_CATS;
    const porn = [...sel.querySelectorAll('optgroup')].find((g) => /porn/i.test(g.label));
    if (porn && !porn.querySelector('option[value="500"]')) {
      const o = el('option', null, 'All porn'); o.value = '500'; porn.prepend(o);
    }
    if (catParam && [...sel.options].some((o) => o.value === catParam)) sel.value = catParam;
    else sel.value = SAFE_CATS;
  }

  /* ---------------- home search: "All" = no porn ---------------- */
  function patchHomeForm() {
    const f = doc.forms.q;
    if (!f || !f.elements.all) return;
    const E = f.elements;
    const safe = ['audio', 'video', 'apps', 'games', 'other'];
    f.addEventListener('submit', () => {
      const picked = [...safe, 'porn'].some((n) => E[n] && E[n].checked);
      if (E.all.checked || !picked) {
        E.all.checked = false;
        safe.forEach((n) => { if (E[n]) E[n].checked = true; });
      }
    });
  }

  /* ---------------- results ---------------- */
  function enhanceResults() {
    const ol = doc.querySelector('ol#torrents');
    if (!ol) return;
    const col = ol.parentElement;
    const rows = [...ol.querySelectorAll('li.list-entry')];

    // header labels
    const H = (cls, text) => { const l = ol.querySelector('li.list-header .' + cls + ' label'); if (l) l.textContent = text; };
    H('item-seed', 'Seeds'); H('item-leech', 'Leech'); H('item-uploaded', 'Age');

    // drop the site's own filter box + quick-filter checkboxes (and the loose "Quick Filters:" text)
    for (const n of [...col.childNodes]) {
      if (n === ol) break;
      if (n.nodeType === 3 || n.id === 'flist' || n.tagName === 'LABEL') n.remove();
    }

    // the API returns one fake row when nothing matches
    if (rows.length === 1 && /no results returned/i.test(rows[0].textContent)) {
      ol.replaceWith(el('p', 'tx-empty', 'Nothing found. Try fewer words, or a different category.'));
      return;
    }

    const data = rows.map((li) => {
      const typeA = li.querySelector('.item-type a:last-of-type');
      const cat = catOf(typeA);
      const a = li.querySelector('.item-name a');
      const raw = a ? a.textContent : '';
      const info = parseName(raw, cat);
      if (a) renderName(a, info, raw);
      for (const img of li.querySelectorAll('.item-icons > img')) {
        const user = li.querySelector('.item-user');
        if (user) user.append(badgeFor(img));
        img.remove();
      }
      const up = li.querySelector('.item-uploaded');
      const lab = up && up.querySelector('label');
      if (lab) { const r = age(lab.textContent.trim()); if (r) { up.dataset.rel = r; up.title = lab.textContent.trim(); } }
      const adult = cat >= 500 && cat < 600;
      return { li, adult, tags: info.tags.map((t) => t.label), text: raw.toLowerCase() };
    });

    // --- filter bar: only tags that actually occur ---
    const counts = new Map();
    for (const d of data) if (!d.adult || adultAsked) for (const t of d.tags) counts.set(t, (counts.get(t) || 0) + 1);
    const groupsOf = new Map();
    for (const [g, label] of [...VIDEO_TAGS, ...AUDIO_TAGS].map(([g, l]) => [g, l])) {
      if (!counts.has(label)) continue;
      if (!groupsOf.has(g)) groupsOf.set(g, []);
      if (!groupsOf.get(g).includes(label)) groupsOf.get(g).push(label);
    }
    const tagGroup = new Map([...VIDEO_TAGS, ...AUDIO_TAGS].map(([g, l]) => [l, g]));

    const state = { text: '', on: new Set(), adult: adultAsked };
    const bar = el('div', 'tx-bar');
    const find = el('input', 'tx-find');
    find.type = 'search'; find.placeholder = 'Filter these results'; find.setAttribute('aria-label', 'Filter these results');
    bar.append(find);
    const chips = el('div', 'tx-chips');
    for (const g of GROUP_ORDER) {
      const labels = groupsOf.get(g);
      if (!labels) continue;
      const grp = el('div', 'tx-group');
      for (const label of labels) {
        const b = el('button', 'tx-chip');
        b.type = 'button'; b.dataset.tag = label; b.setAttribute('aria-pressed', 'false');
        b.append(el('span', null, label), el('span', 'tx-n', String(counts.get(label))));
        grp.append(b);
      }
      chips.append(grp);
    }
    if (chips.children.length) bar.append(chips);
    const right = el('div', 'tx-right');
    const count = el('span', 'tx-count');
    right.append(count);
    const adultN = data.filter((d) => d.adult).length;
    let adultBtn = null;
    if (adultN && !adultAsked) {
      adultBtn = el('button', 'tx-adult');
      adultBtn.type = 'button';
      right.append(adultBtn);
    }
    bar.append(right);
    ol.before(bar);
    const none = el('p', 'tx-empty tx-none', 'No results match these filters.');
    ol.after(none);

    function apply() {
      let shown = 0;
      const active = new Map();
      for (const t of state.on) { const g = tagGroup.get(t); if (!active.has(g)) active.set(g, new Set()); active.get(g).add(t); }
      for (const d of data) {
        let hide = d.adult && !state.adult;
        if (!hide && state.text) hide = !d.text.includes(state.text);
        if (!hide) for (const set of active.values()) if (!d.tags.some((t) => set.has(t))) { hide = true; break; }
        d.li.classList.toggle('tx-hide', hide);
        if (!hide) shown++;
      }
      count.textContent = shown + (shown === 1 ? ' result' : ' results');
      if (adultBtn) adultBtn.textContent = state.adult ? 'Hide adult' : adultN + ' adult hidden · show';
      none.hidden = shown > 0;
      ol.hidden = shown === 0;
    }
    find.addEventListener('input', () => { state.text = find.value.trim().toLowerCase(); apply(); });
    chips.addEventListener('click', (e) => {
      const b = e.target.closest('.tx-chip'); if (!b) return;
      const t = b.dataset.tag;
      if (state.on.has(t)) state.on.delete(t); else state.on.add(t);
      b.setAttribute('aria-pressed', String(state.on.has(t)));
      apply();
    });
    if (adultBtn) adultBtn.addEventListener('click', () => { state.adult = !state.adult; apply(); });
    apply();
  }

  /* ---------------- torrent page ---------------- */
  function enhanceDetails() {
    const name = doc.getElementById('name');
    if (!name) return;
    const raw = name.textContent.trim();
    const cat = catOf(doc.querySelector('#cat a:last-of-type'));
    const info = parseName(raw, cat);
    const h2 = name.closest('h2') || name;
    name.textContent = '';
    name.append(el('span', 'tx-title', info.title));
    if (info.year) name.append(el('span', 'tx-year', info.year));
    if (info.ep) name.append(el('span', 'tx-ep', info.ep));
    const sub = el('div', 'tx-sub');
    if (info.tags.length) {
      const box = el('span', 'tx-tags');
      for (const t of info.tags) box.append(el('span', 'tx-tag tx-' + t.group + (t.label === '4K' || t.label === 'HDR' ? ' tx-hi' : ''), t.label));
      sub.append(box);
    }
    if (info.title !== raw) sub.append(el('span', 'tx-raw', raw));
    if (sub.children.length) h2.after(sub);
    for (const img of doc.querySelectorAll('#user img')) img.replaceWith(badgeFor(img));
    const size = doc.getElementById('size');
    if (size) { const full = size.textContent; size.title = full; size.textContent = full.replace(/\s*\([\d\s]+Bytes\)/i, ''); }
    const uld = doc.querySelector('#uld label');
    if (uld) { const r = age(uld.textContent.trim()); if (r) uld.parentElement.dataset.rel = r + ' ago'; }
    enhanceDescription(raw);
  }

  /* ---------------- description → plot / facts / specs / links ---------------- */
  const TECH_KEY = /^(container|format|duration|runtime|file ?size|size|overall bit ?rate|codec( info)?|resolution|width|height|display ar|aspect( ratio)?|bit ?rate|frame ?rate|fps|hdr( format)?|channels?|sample ?rate|sampling rate|bit depth|audio|video|subtitles?|included subtitles|language)$/i;
  const NOISE_KEY = /^(chroma|colou?r|encoder|encoding settings|writing|scan type|codec id|stream size|format (profile|settings|version)|unique id|encoded date|tagged date|title|bits?\/\(pixel|matrix|transfer)/i;
  const PLOT_KEY = /^(plot|synopsis|summary|description|storyline|overview|story)$/i;
  const SECTION = /^(?:-{1,3}|\[|=+\s*)?\s*(general|video|audio|text|subtitles?|media ?info|mediainfo|technical (?:specs|info)|specs|cover|screens(?:hots)?|screen ?shots|info(?:rmation)?|release info|movie info|notes?|links?)\s*(?:\]|:|=+)?\s*$/i;
  const tidyKey = (k) => k.replace(/\s+/g, ' ').replace(/^codec info$/i, 'Codec').replace(/^display ar$/i, 'Aspect').replace(/^included subtitles$/i, 'Subtitles').replace(/^file ?size$/i, 'Size').trim();
  const tidyVal = (v) => v.split(' | ')[0].replace(/\s+/g, ' ').trim();

  function enhanceDescription(torrentName) {
    const box = doc.getElementById('description_text');
    const src = box && (box.querySelector('#descr') || box);
    if (!src) return;
    const text = src.textContent.replace(/\r/g, '')
      // BBCode: keep link targets, drop formatting tags ([b], [size=3], [code], [img]...)
      .replace(/\[url=([^\]\s]+)\][^[]*\[\/url\]/gi, '$1')
      .replace(/\[\/?(?:b|i|u|s|code|quote|center|left|right|size|color|font|img|url|spoiler|hide|list|pre|h\d|\*)(?:=[^\]]*)?\]/gi, '');
    const lines = text.split('\n').map((l) => l.trim());

    let section = 'info';
    const facts = new Map(), tech = { file: new Map(), video: new Map(), audio: new Map(), subs: new Map() };
    let plot = '';
    const notes = [], links = { imdb: '', cover: [], screens: [], other: [] };
    const nameKey = torrentName.toLowerCase();

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line || line.toLowerCase() === nameKey) continue;
      const urls = line.match(/https?:\/\/[^\s<>"']+/g);
      if (urls && line.replace(/https?:\/\/[^\s<>"']+/g, '').replace(/[\s:|,-]/g, '').length < 12) {
        for (const u of urls) {
          if (/imdb\.com\/title\/tt\d+/i.test(u)) links.imdb = links.imdb || u;
          else if (section === 'cover') links.cover.push(u);
          else if (section === 'screens') links.screens.push(u);
          else if (/\.(jpe?g|png|webp|gif)(\?|$)|img|image|pic|screen/i.test(u)) links.screens.push(u);
          else links.other.push(u);
        }
        continue;
      }
      const sec = line.match(SECTION);
      if (sec) {
        const s = sec[1].toLowerCase();
        section = /^general|media ?info|mediainfo|technical|specs/.test(s) ? 'file'
          : s === 'video' ? 'video' : s === 'audio' ? 'audio' : /^text|subtitle/.test(s) ? 'subs'
          : s === 'cover' ? 'cover' : /^screen/.test(s) ? 'screens' : 'info';
        continue;
      }
      const kv = line.match(/^([A-Za-z][A-Za-z0-9 ./()'&-]{0,28}?)\s*(?:=|:|\.{3,}|\s-\s)\s*(.+)$/);
      if (kv && !/^https?$/i.test(kv[1])) {
        const k = tidyKey(kv[1]);
        const v = k === 'Aspect' ? kv[2].split(' | ').pop().trim() : tidyVal(kv[2]);
        if (!v || NOISE_KEY.test(k)) continue;
        if (PLOT_KEY.test(k)) {
          // plot may continue on the next non-empty, non-key lines
          let p = v;
          while (lines[i + 1] && !/^[A-Za-z][\w ./()'&-]{0,28}\s*(=|:)/.test(lines[i + 1]) && !SECTION.test(lines[i + 1]) && !/^https?:/.test(lines[i + 1])) p += ' ' + lines[++i];
          plot = plot || p;
          continue;
        }
        const bucket = ['file', 'video', 'audio', 'subs'].includes(section) ? tech[section]
          : TECH_KEY.test(k) && !/^(language|subtitles?|included subtitles)$/i.test(k) ? tech.file : facts;
        if (![...facts.entries(), ...Object.values(tech).flatMap((m) => [...m.entries()])].some(([kk, vv]) => kk === k && vv === v)) {
          if (!bucket.has(k)) bucket.set(k, v);
        }
        continue;
      }
      if (section === 'info' || section === 'notes') notes.push(line);
    }

    const techCount = Object.values(tech).reduce((n, m) => n + m.size, 0);
    if (facts.size + techCount < 3 && !plot && !links.imdb) return;   // nothing worth restructuring

    const wrap = el('div', 'tx-desc');
    if (plot) wrap.append(el('p', 'tx-plot', plot));
    const dlFrom = (map, cls) => {
      const dl = el('dl', cls);
      for (const [k, v] of map) { const row = el('div'); row.append(el('dt', null, k), el('dd', null, v)); dl.append(row); }
      return dl;
    };
    if (facts.size) wrap.append(dlFrom(facts, 'tx-facts'));
    if (techCount) {
      const t = el('div', 'tx-tech');
      for (const [key, title] of [['file', 'File'], ['video', 'Video'], ['audio', 'Audio'], ['subs', 'Subtitles']]) {
        if (!tech[key].size) continue;
        const s = el('section');
        s.append(el('h4', null, title), dlFrom(tech[key]));
        t.append(s);
      }
      wrap.append(t);
    }
    const linkRow = el('div', 'tx-links');
    const addLink = (href, label, cls) => {
      if (!/^https?:\/\//i.test(href)) return;
      const a = el('a', 'tx-link' + (cls ? ' ' + cls : ''), label);
      a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer nofollow'; a.title = href;
      linkRow.append(a);
    };
    if (links.imdb) addLink(links.imdb, 'IMDb', 'tx-imdb');
    links.cover.slice(0, 1).forEach((u) => addLink(u, 'Cover'));
    links.screens.slice(0, 12).forEach((u, n) => addLink(u, 'Screen ' + (n + 1)));
    links.other.slice(0, 6).forEach((u) => { try { addLink(u, new URL(u).hostname.replace(/^www\./, '')); } catch (e) { /* bad url */ } });
    if (linkRow.children.length) wrap.append(linkRow);
    if (notes.length && notes.join(' ').length < 600) wrap.append(el('p', 'tx-notes', notes.join(' ')));

    const det = el('details', 'tx-full');
    det.append(el('summary', null, 'Full description'));
    box.before(wrap);
    box.before(det);
    det.append(box);
  }

  /* ---------------- light / dark toggle ---------------- */
  function addThemeToggle() {
    const root = doc.documentElement;
    const btn = el('button', 'tx-theme');
    btn.type = 'button';
    const sync = () => {
      const dark = root.getAttribute('data-tx-theme') === 'dark';
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      btn.title = btn.getAttribute('aria-label');
      btn.dataset.mode = dark ? 'dark' : 'light';
    };
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-tx-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-tx-theme', next);
      try { localStorage.setItem('tpbx-theme', next); } catch (e) { /* storage blocked */ }
      sync();
    });
    sync();
    const slot = doc.querySelector('header.row .col-center');
    if (slot) slot.append(btn); else { btn.classList.add('tx-theme-float'); doc.body.append(btn); }
  }

  /* ---------------- favicon (tab + bookmark icon, image in favicon.js) ---------------- */
  function setFavicon() {
    const ICON = self.TPBX_ICON;
    if (!ICON) return;
    for (const l of doc.querySelectorAll('link[rel~="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]')) l.remove();
    const link = el('link');
    link.rel = 'icon'; link.type = 'image/png'; link.sizes = '64x64';
    link.href = ICON;
    (doc.head || doc.documentElement).append(link);
  }

  setFavicon();
  addThemeToggle();
  patchHeaderSelect();
  patchHomeForm();
  enhanceResults();
  enhanceDetails();
})();
