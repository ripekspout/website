/* The bag articles in #products are the single source of truth for every bag's specifications. */
(() => {
  const form = document.getElementById('config-form');
  if (!form) return;
  const T = window.RepackText;
  const bags = [...form.querySelectorAll('.bag[data-bag]')].map(article => ({
    id: article.dataset.bag,
    name: article.dataset.name,
    length: Number(article.dataset.length),
    width: Number(article.dataset.width),
    thickness: Number(article.dataset.thickness),
    nozzle: Number(article.dataset.nozzle),
    position: article.dataset.position,
    handle: article.dataset.handle === '1',
    photo: article.querySelector('.bag-photo img')?.getAttribute('src'),
    article
  }));
  if (!bags.length) return;
  const bagBox = document.getElementById('bag-options');
  const quoteBag = document.getElementById('q-bag');
  const widest = Math.max(...bags.map(bag => bag.length));
  const find = id => bags.find(bag => bag.id === id) ?? bags[0];
  const state = {
    // A link to one bag's own address, such as #bag-side-medium, opens the page on that bag.
    bag: find(location.hash.replace('#bag-', '')).id,
    // Browsers restore checked radios on reload, so this is read from the DOM.
    sides: form.querySelector('[name=sides]:checked')?.value ?? 'straight'
  };
  const current = () => find(state.bag);
  // data-position stays in English because the renderer reads it. This is the word shown to people.
  const positionName = bag => T.position[bag.position] ?? bag.position;
  // A listed nozzle too wide for its bag is drawn at the largest size that fits, and the caption says so.
  const note = document.getElementById('preview-note'), plainNote = note.textContent;
  document.addEventListener('pouch:fit', event => {
    const { listed, drawn } = event.detail;
    note.textContent = drawn < listed - .5
      ? T.fitNote(Math.round(drawn), listed)
      : plainNote;
  });

  function tab(bag) {
    const wrap = document.createElement('label'); wrap.className = 'bag-tab';
    const input = document.createElement('input'); Object.assign(input, { type: 'radio', name: 'bag', value: bag.id, checked: bag.id === state.bag });
    const face = document.createElement('span'); face.className = 'bag-tab-face';
    if (bag.photo) {
      // Decorative here: the full photo, with its description, is in the bag's own panel.
      const thumb = document.createElement('img'); Object.assign(thumb, { src: bag.photo, alt: '', width: 56, height: 56 });
      face.append(thumb);
    }
    const name = document.createElement('span'); name.className = 'bag-tab-name'; name.textContent = bag.name;
    const size = document.createElement('span'); size.className = 'bag-tab-size'; size.textContent = `${bag.length} × ${bag.width} mm`;
    face.append(name, size);
    wrap.append(input, face); return wrap;
  }
  bagBox.replaceChildren(...bags.map(tab));
  quoteBag.replaceChildren(new Option(T.notSure, ''), ...bags.map(bag => new Option(bag.name, bag.id)));

  function pushToRenderer() {
    const bag = current();
    document.dispatchEvent(new CustomEvent('pouch:spec', { detail: {
      straightSides: state.sides === 'straight' ? 1 : 0,
      spout: bag.position.toLowerCase(),
      handle: bag.handle ? 'opposite' : 'none',
      // Real millimetres. The renderer draws the widest bag at full width and every other bag, and spout, in proportion.
      length: bag.length,
      width: bag.width,
      widest,
      nozzle: bag.nozzle
    } }));
  }
  function update() {
    bags.forEach(bag => { bag.article.hidden = bag.id !== state.bag; });
    pushToRenderer();
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('change', event => {
    const input = event.target;
    if (input.name === 'film') { document.dispatchEvent(new CustomEvent('pouch:film', { detail: { film: input.value } })); return; }
    if (input.name === 'bag') state.bag = input.value;
    else if (input.name === 'sides') state.sides = input.value;
    else return;
    update();
  });

  /* Trying a design. The image is read in the browser and painted onto the 3D bag. Nothing is uploaded:
     the customer saves a picture and attaches it to a WhatsApp message themselves. */
  const card = document.getElementById('design-card');
  const fileInput = document.getElementById('art-file');
  const sliders = document.getElementById('art-sliders'), actions = document.getElementById('art-actions');
  const sizeInput = document.getElementById('art-size'), xInput = document.getElementById('art-x'), yInput = document.getElementById('art-y');
  const backInput = document.getElementById('art-back'), status = document.getElementById('art-status');
  const sendLink = document.getElementById('art-send');
  const salesNumber = document.querySelector('[data-contact=whatsapp-sales]').href.split('/').pop().split('?')[0];
  const filmLabel = () => form.querySelector('[name=film]:checked').nextElementSibling.textContent;
  let artwork = null, artworkUrl = '';
  card.hidden = false;

  function showArtwork() {
    document.dispatchEvent(new CustomEvent('pouch:art', { detail: artwork
      ? { image: artwork, size: sizeInput.value / 100, x: xInput.value / 100, y: yInput.value / 100, back: backInput.checked }
      : { image: null } }));
  }
  function setArtwork(image) {
    artwork = image;
    sliders.hidden = actions.hidden = !image;
    showArtwork();
  }
  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    fileInput.value = ''; // so choosing the same file again still counts as a change
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { status.textContent = T.notImage; return; }
    const url = URL.createObjectURL(file), image = new Image();
    image.onload = () => {
      if (artworkUrl) URL.revokeObjectURL(artworkUrl);
      artworkUrl = url;
      status.textContent = T.showing(file.name);
      setArtwork(image);
      document.getElementById('config-stage').scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    };
    image.onerror = () => { URL.revokeObjectURL(url); status.textContent = T.cannotOpen; };
    image.src = url;
  });
  [sizeInput, xInput, yInput].forEach(input => input.addEventListener('input', showArtwork));
  backInput.addEventListener('change', showArtwork);
  document.getElementById('art-remove').addEventListener('click', () => {
    if (artworkUrl) URL.revokeObjectURL(artworkUrl);
    artworkUrl = '';
    status.textContent = T.removed;
    setArtwork(null);
  });
  // The link opens WhatsApp by itself. The click also saves the picture, in the same step, for the customer to attach.
  sendLink.addEventListener('click', () => {
    const bag = current();
    const message = T.designMessage(bag.name, filmLabel().toLowerCase());
    sendLink.href = `https://wa.me/${salesNumber}?text=${encodeURIComponent(message)}`;
    document.dispatchEvent(new CustomEvent('pouch:snapshot', { detail: { done: picture => {
      const link = document.createElement('a'); link.href = picture; link.download = `repack-design-preview-${bag.id}.png`;
      document.body.append(link); link.click(); link.remove();
      status.textContent = T.saved;
    } } }));
  });

  /* Artwork placement guide. It shows where artwork goes: on each face, between the side seals, from the top edge
     down to where the bottom gusset starts (the gusset is not printed). No measurements are given until REPACK
     confirms them, so the drawing is in proportion only, not at print size. */
  const GUIDE = { sideSeal: 7.5, gusset: 25 }; // proportions from REPACK's marked dieline, used only to draw the shape
  document.getElementById('guide-download').addEventListener('click', () => {
    const bag = current(), gap = 22, top = 34, wide = bag.length, tall = bag.width;
    const { sideSeal: seal, gusset } = GUIDE;
    const artWide = wide - seal * 2, artTall = tall - gusset;
    const dash = 'stroke="#d6247a" stroke-width=".35" stroke-dasharray="1.6 1.1" fill="none"';
    const sealText = sx => `<text x="${sx}" y="${top + tall / 2}" text-anchor="middle" dominant-baseline="central" font-size="3.4" fill="#d6247a" transform="rotate(-90 ${sx} ${top + tall / 2})">${T.sealLabel}</text>`;
    const panel = (x, label) => {
      const gy = top + artTall, cx = x + wide / 2;
      return `<rect x="${x}" y="${top}" width="${wide}" height="${tall}" fill="#fff" stroke="#0f1f18" stroke-width=".5"/>` +
        // Artwork area: shaded and hatched, like the marked dieline.
        `<rect x="${x + seal}" y="${top}" width="${artWide}" height="${artTall}" fill="#d4f56a" fill-opacity=".55"/>` +
        `<rect x="${x + seal}" y="${top}" width="${artWide}" height="${artTall}" fill="url(#hatch)"/>` +
        // Side seals and the bottom gusset, dashed.
        `<line x1="${x + seal}" y1="${top}" x2="${x + seal}" y2="${top + tall}" ${dash}/>` +
        `<line x1="${x + wide - seal}" y1="${top}" x2="${x + wide - seal}" y2="${top + tall}" ${dash}/>` +
        `<line x1="${x}" y1="${gy}" x2="${x + wide}" y2="${gy}" ${dash}/>` +
        `<path d="M${x + seal} ${gy} Q${cx} ${top + tall + gusset * .5} ${x + wide - seal} ${gy}" ${dash}/>` +
        // Labels, without measurements.
        `<text x="${cx}" y="${top + artTall / 2 - 1.5}" text-anchor="middle" font-size="5" font-weight="bold">${T.artworkArea}</text>` +
        `<text x="${cx}" y="${top + artTall / 2 + 4.5}" text-anchor="middle" font-size="4">${T.artworkWhere}</text>` +
        sealText(x + seal / 2) + sealText(x + wide - seal / 2) +
        `<text x="${cx}" y="${gy + 6}" text-anchor="middle" font-size="2.8" fill="#d6247a">${T.gussetLabel}</text>` +
        `<text x="${cx}" y="${top + tall + 8}" text-anchor="middle" font-size="5.5" font-weight="bold">${label}</text>`;
    };
    const notes = T.guideNotes(positionName(bag).toLowerCase(), bag.handle);
    const width = gap * 3 + wide * 2, height = top + tall + 20 + notes.length * 6.5 + 6;
    // Sized in pixels, not millimetres, so the file is not mistaken for a print-size dieline.
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(width * 4)}" height="${Math.round(height * 4)}" viewBox="0 0 ${width} ${height}" font-family="Arial, sans-serif" fill="#0f1f18">` +
      `<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1="0" y1="0" x2="0" y2="6" stroke="#0e3b2e" stroke-opacity=".25" stroke-width="1"/></pattern></defs>` +
      `<text x="${gap}" y="16" font-size="7" font-weight="bold">${T.guideTitle(bag.name)}</text>` +
      `<text x="${gap}" y="24" font-size="4">${T.guideSubtitle}</text>` +
      panel(gap, T.front) + panel(gap * 2 + wide, T.back) +
      notes.map((line, i) => `<text x="${gap}" y="${top + tall + 20 + i * 6.5}" font-size="3.8">${line}</text>`).join('') + '</svg>\n';
    window.Repack.download(`repack-${bag.id}-artwork-size-guide.svg`, svg);
  });
  form.querySelectorAll('[data-ask]').forEach(link => link.addEventListener('click', () => {
    quoteBag.value = link.dataset.ask;
    quoteBag.dispatchEvent(new Event('change', { bubbles: true }));
  }));

  update();
  window.addEventListener('load', pushToRenderer);
})();
