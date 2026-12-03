import {
  PRODUCTS,
  PRODUCTS_BY_ID,
  SHOWCASE_SETS,
  PRODUCT_CATEGORIES,
  CONDITION_OPTIONS,
  DEFAULT_CONDITION,
  FALLBACK_IMAGE,
  WHATSAPP_DISPLAY_NUMBER,
  formatPrice,
  formatDecimalPrice,
  calculateBundlePricing,
  buildWhatsAppOrderUrl,
  getProductImage,
  applyImageFallback,
} from './data/products.js';

function createWhatsAppIcon(size = 17) {
  return createSvgIcon(
    size,
    size,
    '0 0 24 24',
    'M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .15 5.34.15 11.91c0 2.1.55 4.15 1.59 5.96L0 24l6.3-1.65a11.87 11.87 0 0 0 5.76 1.47h.01c6.57 0 11.91-5.34 11.91-11.91 0-3.18-1.24-6.17-3.46-8.43zm-8.46 18.33h-.01a9.89 9.89 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.87 9.87 0 0 1-1.52-5.27c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.89 9.9zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z',
    { fill: 'currentColor', stroke: 'none' }
  );
}

function createSvgIcon(width, height, viewBox, pathD, opts = {}) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('fill', opts.fill || 'none');
  if (opts.stroke !== 'none') {
    svg.setAttribute('stroke', opts.stroke || 'currentColor');
  }
  if (opts.strokeWidth) {
    svg.setAttribute('stroke-width', String(opts.strokeWidth));
  }
  svg.setAttribute('aria-hidden', 'true');
  if (opts.className) svg.setAttribute('class', opts.className);

  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', pathD);
  svg.appendChild(path);
  return svg;
}

function createModelImageEl(src, alt, sizes) {
  const img = document.createElement('img');
  img.src = src || FALLBACK_IMAGE;
  img.loading = 'eager';
  img.decoding = 'async';
  img.width = 900;
  img.height = 1200;
  img.draggable = false;
  img.referrerPolicy = 'no-referrer';
  img.setAttribute('data-model-image', '');
  if (sizes) img.setAttribute('sizes', sizes);
  img.alt = alt || '';
  applyImageFallback(img);
  return img;
}

function hydrateRunwayCatalog(section) {
  if (!section) return;
  const actorsEl = section.querySelector('[data-rw-actors]');
  const heroesEl = section.querySelector('[data-rw-heroes]');
  const ticksEl = section.querySelector('.rw__ticks');
  const panelInner = section.querySelector('.rw__panel-inner');
  if (!actorsEl || !heroesEl || !ticksEl || !panelInner) return;

  actorsEl.textContent = '';
  heroesEl.textContent = '';
  ticksEl.textContent = '';
  for (const existingPanel of panelInner.querySelectorAll('[data-rw-panel]')) {
    existingPanel.remove();
  }

  const sectionId = section.id || 'Runway';

  SHOWCASE_SETS.forEach((set, setIdx) => {
    const heroProduct =
      PRODUCTS_BY_ID[set.heroProductId] ||
      PRODUCTS_BY_ID[set.productIds[0]] ||
      PRODUCTS[0];
    const heroImage = getProductImage(heroProduct);
    const setProducts = set.productIds
      .map((id) => PRODUCTS_BY_ID[id])
      .filter(Boolean);

    // 1. Stage 3D ring model
    const modelEl = document.createElement('div');
    modelEl.className = 'rw__model';
    modelEl.setAttribute('data-rw-model', '');
    modelEl.dataset.index = String(setIdx);
    modelEl.setAttribute('aria-hidden', 'true');

    const shadow = document.createElement('span');
    shadow.className = 'rw__shadow';
    shadow.setAttribute('aria-hidden', 'true');

    const fig = document.createElement('div');
    fig.className = 'rw__figure';
    fig.style.setProperty('--rw-ar', '0.5625');

    const art = document.createElement('div');
    art.className = 'rw__art';

    const hitBtn = document.createElement('button');
    hitBtn.className = 'rw__hit';
    hitBtn.type = 'button';
    hitBtn.setAttribute('data-rw-go', String(setIdx));
    hitBtn.setAttribute('aria-label', `Set ${setIdx + 1}: ${set.name}`);
    hitBtn.tabIndex = -1;

    art.appendChild(createModelImageEl(heroImage, set.name));
    art.appendChild(hitBtn);
    fig.appendChild(art);
    modelEl.appendChild(shadow);
    modelEl.appendChild(fig);
    actorsEl.appendChild(modelEl);

    // 2. Hero model + pins
    const heroEl = document.createElement('div');
    heroEl.className = setIdx === 0 ? 'rw__hero is-on' : 'rw__hero';
    heroEl.setAttribute('data-rw-hero', '');
    heroEl.dataset.index = String(setIdx);
    heroEl.dataset.name = set.name;
    heroEl.dataset.carName = heroProduct.name;
    heroEl.dataset.carPrice = formatPrice(heroProduct.price);
    heroEl.dataset.label = `Pack ${setIdx + 1}: ${heroProduct.name}`;
    heroEl.dataset.probe = heroImage;
    if (setIdx !== 0) heroEl.setAttribute('aria-hidden', 'true');

    const morph = document.createElement('div');
    morph.className = 'rw__morph';

    const heroShadow = document.createElement('span');
    heroShadow.className = 'rw__shadow';
    heroShadow.setAttribute('aria-hidden', 'true');

    const heroFig = document.createElement('div');
    heroFig.className = 'rw__figure';
    heroFig.style.setProperty('--rw-ar', '0.5625');

    const heroArt = document.createElement('div');
    heroArt.className = 'rw__art';

    const zoomBtn = document.createElement('button');
    zoomBtn.className = 'rw__zoom';
    zoomBtn.type = 'button';
    zoomBtn.setAttribute('data-rw-zoom', '');
    zoomBtn.setAttribute('aria-label', `Open pack: ${heroProduct.name}`);
    if (setIdx !== 0) zoomBtn.tabIndex = -1;

    const pinsWrap = document.createElement('div');
    pinsWrap.className = 'rw__pins';

    const hotspots =
      Array.isArray(set.packHotspots) && set.packHotspots.length === 3
        ? set.packHotspots
        : setProducts.slice(0, 3).map((prod, idx) => ({
            left: (set.pins && set.pins[idx]?.left) || `${34 + idx * 18}%`,
            top: (set.pins && set.pins[idx]?.top) || `${36 + idx * 20}%`,
            area: prod.name,
            tip: `${prod.name} — ${formatPrice(prod.price)}`,
          }));

    hotspots.forEach((spot, pIdx) => {
      const pin = document.createElement('button');
      pin.className = 'rw__pin';
      pin.type = 'button';
      pin.setAttribute('data-rw-pin', String(pIdx + 1));
      pin.dataset.tip = spot.tip;
      pin.dataset.area = spot.area || '';
      pin.style.left = spot.left;
      pin.style.top = spot.top;
      pin.style.setProperty('--pi', String(pIdx + 1));
      pin.setAttribute('aria-label', `${pIdx + 1}: ${spot.tip}`);
      pin.setAttribute('aria-pressed', 'false');
      pin.tabIndex = -1;

      const dot = document.createElement('span');
      dot.className = 'rw__pin-dot';
      dot.textContent = String(pIdx + 1);
      pin.appendChild(dot);
      pinsWrap.appendChild(pin);
    });

    heroArt.appendChild(createModelImageEl(heroImage, heroProduct.name));
    heroArt.appendChild(zoomBtn);
    heroArt.appendChild(pinsWrap);
    heroFig.appendChild(heroArt);
    morph.appendChild(heroShadow);
    morph.appendChild(heroFig);
    heroEl.appendChild(morph);
    heroesEl.appendChild(heroEl);

    // 3. Progress bar tick
    const tick = document.createElement('button');
    tick.className = 'rw__tick';
    tick.type = 'button';
    tick.setAttribute('data-rw-tick', String(setIdx));
    tick.setAttribute('aria-current', setIdx === 0 ? 'true' : 'false');
    tick.setAttribute('aria-label', `Set ${setIdx + 1}: ${set.name}`);

    const bar = document.createElement('span');
    bar.className = 'rw__tick-bar';

    const lbl = document.createElement('span');
    lbl.className = 'rw__tick-label';
    lbl.appendChild(
      document.createTextNode(String(setIdx + 1).padStart(2, '0'))
    );
    const tickName = document.createElement('span');
    tickName.className = 'rw__tick-name';
    tickName.textContent = `\u00A0\u00A0${set.name}`;
    lbl.appendChild(tickName);

    tick.appendChild(bar);
    tick.appendChild(lbl);
    ticksEl.appendChild(tick);

    // 4. Right-hand "In this set" panel
    const panel = document.createElement('div');
    panel.className = setIdx === 0 ? 'rw__look-panel is-in' : 'rw__look-panel';
    panel.setAttribute('data-rw-panel', String(setIdx));
    if (setIdx !== 0) panel.hidden = true;

    const mhead = document.createElement('div');
    mhead.className = 'rw__mhead';
    const mheadTitle = document.createElement('span');
    mheadTitle.className = 'rw__mhead-title';
    mheadTitle.textContent = set.name;
    const mheadCount = document.createElement('span');
    mheadCount.className = 'rw__label';
    mheadCount.textContent = `${setProducts.length} models`;
    mhead.appendChild(mheadTitle);
    mhead.appendChild(mheadCount);
    panel.appendChild(mhead);

    const list = document.createElement('ul');
    list.className = 'rw__items';
    list.setAttribute('role', 'list');

    setProducts.forEach((prod, pIdx) => {
      const cardNum = pIdx + 1;
      const pickerId = `Picker-${sectionId}-${set.id}-${cardNum}`;
      const radioName = `Opt-${sectionId}-${set.id}-${cardNum}-1`;
      const imgUrl = getProductImage(prod);
      const formattedPrice = formatPrice(prod.price);
      const isNewArrival =
        Array.isArray(prod.categories) &&
        prod.categories.includes('New Arrivals');

      const li = document.createElement('li');
      li.className = 'rw__item';
      li.setAttribute('data-rw-card', String(cardNum));
      li.style.setProperty('--i', String(cardNum));
      li.dataset.title = prod.name;
      li.dataset.productId = prod.id;
      li.dataset.qty = '1';

      if (isNewArrival) {
        const tag = document.createElement('span');
        tag.className = 'rw__tag';
        const tagText = document.createElement('span');
        tagText.className = 'rw__tag-text';
        tagText.textContent = 'New Arrivals';
        tag.appendChild(tagText);
        li.appendChild(tag);
      }

      const mediaLink = document.createElement('a');
      mediaLink.className = 'rw__media';
      mediaLink.href = `#set-${set.id}`;
      mediaLink.tabIndex = -1;
      mediaLink.setAttribute('aria-hidden', 'true');

      const thumb = document.createElement('img');
      thumb.src = imgUrl;
      thumb.width = 400;
      thumb.height = 533;
      thumb.loading = 'lazy';
      thumb.decoding = 'async';
      thumb.referrerPolicy = 'no-referrer';
      thumb.alt = '';
      applyImageFallback(thumb);

      const numBadge = document.createElement('span');
      numBadge.className = 'rw__num';
      numBadge.textContent = String(cardNum);

      mediaLink.appendChild(thumb);
      mediaLink.appendChild(numBadge);
      li.appendChild(mediaLink);

      const info = document.createElement('div');
      info.className = 'rw__info';

      const brandLabel = document.createElement('span');
      brandLabel.className = 'rw__type';
      brandLabel.textContent = prod.brand || 'Diecast';

      const nameLink = document.createElement('a');
      nameLink.className = 'rw__name';
      nameLink.href = `#set-${set.id}`;
      nameLink.textContent = prod.name;

      const priceWrap = document.createElement('span');
      priceWrap.className = 'rw__price';
      const priceVal = document.createElement('span');
      priceVal.textContent = formattedPrice;
      priceWrap.appendChild(priceVal);

      info.appendChild(brandLabel);
      info.appendChild(nameLink);
      info.appendChild(priceWrap);
      li.appendChild(info);

      const addBtn = document.createElement('button');
      addBtn.className = 'rw__add';
      addBtn.type = 'button';
      addBtn.setAttribute('data-rw-add', '');
      addBtn.setAttribute('aria-expanded', 'false');
      addBtn.setAttribute('aria-controls', pickerId);
      addBtn.setAttribute('aria-label', `Select condition for ${prod.name}`);
      addBtn.dataset.addedLabel = `Added: ${prod.name}`;

      addBtn.appendChild(
        createSvgIcon(20, 20, '0 0 24 24', 'M12 4v16M4 12h16', {
          className: 'rw__add-plus',
          strokeWidth: 1.3,
        })
      );
      addBtn.appendChild(
        createSvgIcon(20, 20, '0 0 24 24', 'M4.5 12.5l5 5L19.5 7', {
          className: 'rw__add-check',
          strokeWidth: 1.5,
        })
      );
      addBtn.appendChild(
        createSvgIcon(18, 18, '0 0 24 24', 'M12 3a9 9 0 1 1-9 9', {
          className: 'rw__add-spin',
          strokeWidth: 1.5,
        })
      );
      li.appendChild(addBtn);

      // Interactive Condition Selector
      const picker = document.createElement('div');
      picker.className = 'rw__picker';
      picker.id = pickerId;
      picker.setAttribute('data-rw-picker', '');
      picker.hidden = true;

      const pickerHead = document.createElement('div');
      pickerHead.className = 'rw__picker-head';

      const pickerThumb = document.createElement('img');
      pickerThumb.className = 'rw__picker-thumb';
      pickerThumb.src = imgUrl;
      pickerThumb.width = 160;
      pickerThumb.height = 213;
      pickerThumb.loading = 'lazy';
      pickerThumb.decoding = 'async';
      pickerThumb.referrerPolicy = 'no-referrer';
      pickerThumb.alt = '';
      applyImageFallback(pickerThumb);

      const pickerMeta = document.createElement('div');
      pickerMeta.className = 'rw__picker-meta';
      const pickerTitle = document.createElement('span');
      pickerTitle.className = 'rw__picker-title';
      pickerTitle.textContent = prod.name;
      const pickerPrice = document.createElement('span');
      pickerPrice.className = 'rw__picker-price';
      pickerPrice.textContent = `${prod.brand} · ${formattedPrice}`;
      pickerMeta.appendChild(pickerTitle);
      pickerMeta.appendChild(pickerPrice);

      const pickerClose = document.createElement('button');
      pickerClose.className = 'rw__picker-close';
      pickerClose.type = 'button';
      pickerClose.setAttribute('data-rw-pick-close', '');
      pickerClose.setAttribute('aria-label', 'Close');
      pickerClose.appendChild(
        createSvgIcon(16, 16, '0 0 24 24', 'M5 5l14 14M19 5L5 19', {
          strokeWidth: 1.5,
        })
      );

      pickerHead.appendChild(pickerThumb);
      pickerHead.appendChild(pickerMeta);
      pickerHead.appendChild(pickerClose);
      picker.appendChild(pickerHead);

      const fieldset = document.createElement('fieldset');
      fieldset.className = 'rw__opt';
      const legend = document.createElement('legend');
      legend.className = 'rw__opt-name';
      legend.textContent = prod.optionGroup || 'Condition';
      fieldset.appendChild(legend);

      const pills = document.createElement('div');
      pills.className = 'rw__pills';
      const opts =
        Array.isArray(prod.options) && prod.options.length
          ? prod.options
          : CONDITION_OPTIONS;
      const variants = opts.map((optVal, optIdx) => {
        const labelEl = document.createElement('label');
        labelEl.className = 'rw__pill';
        const inputEl = document.createElement('input');
        inputEl.type = 'radio';
        inputEl.name = radioName;
        inputEl.value = optVal;
        inputEl.setAttribute('data-rw-option', '0');
        if (optIdx === 0) inputEl.checked = true;
        const spanEl = document.createElement('span');
        spanEl.className = 'rw__pill-label';
        spanEl.textContent = optVal;
        labelEl.appendChild(inputEl);
        labelEl.appendChild(spanEl);
        pills.appendChild(labelEl);
        return {
          id: `${prod.id}::${optVal}`,
          a: true,
          o: [optVal],
        };
      });
      fieldset.appendChild(pills);
      picker.appendChild(fieldset);

      const qtyRow = document.createElement('div');
      qtyRow.className = 'rw__qty-row';
      const qtyLabel = document.createElement('span');
      qtyLabel.className = 'rw__opt-name';
      qtyLabel.textContent = 'Quantity';
      const qtyCtrl = document.createElement('div');
      qtyCtrl.className = 'rw__qty-ctrl';

      const decBtn = document.createElement('button');
      decBtn.className = 'rw__qty-btn';
      decBtn.type = 'button';
      decBtn.setAttribute('data-rw-qty-dec', '');
      decBtn.setAttribute('aria-label', `Decrease quantity for ${prod.name}`);
      decBtn.textContent = '−';
      decBtn.disabled = true;

      const qtyVal = document.createElement('span');
      qtyVal.className = 'rw__qty-val';
      qtyVal.setAttribute('data-rw-qty-val', '');
      qtyVal.textContent = '1';

      const incBtn = document.createElement('button');
      incBtn.className = 'rw__qty-btn';
      incBtn.type = 'button';
      incBtn.setAttribute('data-rw-qty-inc', '');
      incBtn.setAttribute('aria-label', `Increase quantity for ${prod.name}`);
      incBtn.textContent = '+';

      qtyCtrl.appendChild(decBtn);
      qtyCtrl.appendChild(qtyVal);
      qtyCtrl.appendChild(incBtn);
      qtyRow.appendChild(qtyLabel);
      qtyRow.appendChild(qtyCtrl);
      picker.appendChild(qtyRow);

      const confirmBtn = document.createElement('button');
      confirmBtn.className = 'rw__confirm';
      confirmBtn.type = 'button';
      confirmBtn.setAttribute('data-rw-confirm', '');
      const confirmSpan = document.createElement('span');
      confirmSpan.setAttribute('data-rw-confirm-label', '');
      confirmSpan.dataset.add = 'Add to Bag';
      confirmSpan.textContent = 'Add to Bag';
      const confirmSr = document.createElement('span');
      confirmSr.className = 'rw__sr';
      confirmSr.textContent = ` — ${prod.name}`;
      confirmBtn.appendChild(confirmSpan);
      confirmBtn.appendChild(confirmSr);
      confirmBtn.appendChild(
        createSvgIcon(16, 16, '0 0 24 24', 'M12 3a9 9 0 1 1-9 9', {
          className: 'rw__confirm-spin',
          strokeWidth: 1.8,
        })
      );
      picker.appendChild(confirmBtn);

      const waLink = document.createElement('a');
      waLink.className = 'rw__wa-btn';
      waLink.setAttribute('data-rw-wa', '');
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      waLink.href = buildWhatsAppOrderUrl([
        {
          name: prod.name,
          brand: prod.brand,
          condition: DEFAULT_CONDITION,
          price: prod.price,
          qty: 1,
        },
      ]);
      waLink.setAttribute(
        'aria-label',
        `Order ${prod.name} (${DEFAULT_CONDITION}) via WhatsApp`
      );
      waLink.appendChild(createWhatsAppIcon(17));
      const waSpan = document.createElement('span');
      waSpan.textContent = 'Order via WhatsApp';
      waLink.appendChild(waSpan);
      picker.appendChild(waLink);

      const pickerMsg = document.createElement('p');
      pickerMsg.className = 'rw__picker-msg';
      pickerMsg.setAttribute('data-rw-picker-msg', '');
      pickerMsg.setAttribute('role', 'status');
      pickerMsg.setAttribute('aria-live', 'polite');
      picker.appendChild(pickerMsg);

      const variantsScript = document.createElement('script');
      variantsScript.type = 'application/json';
      variantsScript.setAttribute('data-rw-variants', '');
      variantsScript.textContent = JSON.stringify(variants);
      picker.appendChild(variantsScript);

      li.appendChild(picker);
      list.appendChild(li);
    });

    panel.appendChild(list);

    const { originalTotal, discountedTotal, discountPercent } =
      calculateBundlePricing(setProducts);
    const bundle = document.createElement('div');
    bundle.className = 'rw__bundle has-rule';

    const msgEl = document.createElement('p');
    msgEl.className = 'rw__msg';
    msgEl.setAttribute('data-rw-msg', '');
    msgEl.setAttribute('role', 'status');
    msgEl.setAttribute('aria-live', 'polite');

    const bundleRow = document.createElement('div');
    bundleRow.className = 'rw__bundle-row';

    const bundleCopy = document.createElement('div');
    bundleCopy.className = 'rw__bundle-copy';
    const bundleTitle = document.createElement('span');
    bundleTitle.className = 'rw__bundle-title';
    bundleTitle.textContent = 'Complete the set';
    const bundleNote = document.createElement('span');
    bundleNote.className = 'rw__bundle-note';
    bundleNote.textContent = `${setProducts.length} models · ${discountPercent}% bundle discount applied`;
    bundleCopy.appendChild(bundleTitle);
    bundleCopy.appendChild(bundleNote);

    const bundlePrice = document.createElement('div');
    bundlePrice.className = 'rw__bundle-price';
    const bundleOrig = document.createElement('s');
    bundleOrig.textContent = formatPrice(originalTotal);
    const bundleStrong = document.createElement('strong');
    bundleStrong.textContent = formatDecimalPrice(discountedTotal);
    bundlePrice.appendChild(bundleOrig);
    bundlePrice.appendChild(bundleStrong);

    bundleRow.appendChild(bundleCopy);
    bundleRow.appendChild(bundlePrice);

    const ctaBtn = document.createElement('button');
    ctaBtn.className = 'rw__cta';
    ctaBtn.type = 'button';
    ctaBtn.setAttribute('data-rw-all', '');

    const ctaAdd = document.createElement('span');
    ctaAdd.className = 'rw__cta-add';
    ctaAdd.textContent = 'Add full set to bag';

    const ctaM = document.createElement('span');
    ctaM.className = 'rw__cta-m';
    ctaM.textContent = `Add full set — ${formatDecimalPrice(discountedTotal)}`;

    const ctaDone = document.createElement('span');
    ctaDone.className = 'rw__cta-done';
    ctaDone.textContent = 'Full set in bag';

    ctaBtn.appendChild(ctaAdd);
    ctaBtn.appendChild(ctaM);
    ctaBtn.appendChild(ctaDone);
    ctaBtn.appendChild(
      createSvgIcon(22, 12, '0 0 26 14', 'M1 7h24M19 1l6 6-6 6', {
        className: 'rw__cta-arrow',
        strokeWidth: 1.4,
      })
    );
    ctaBtn.appendChild(
      createSvgIcon(16, 16, '0 0 24 24', 'M12 3a9 9 0 1 1-9 9', {
        className: 'rw__cta-spin',
        strokeWidth: 1.8,
      })
    );

    bundle.appendChild(msgEl);
    bundle.appendChild(bundleRow);
    bundle.appendChild(ctaBtn);
    panel.appendChild(bundle);

    const tpl = document.createElement('template');
    tpl.setAttribute('data-rw-pieces-text', '');
    tpl.textContent = `${setProducts.length} models`;
    panel.appendChild(tpl);

    panelInner.appendChild(panel);
  });
}

function createGaragePreview() {
  const BAG_STORAGE_KEY = 'pitstop_diecast_collection_bag_v1';
  let toastTimer = 0;
  let activeCategory = 'All';
  let activeMode = 'bag'; // 'bag' | 'catalog'
  const subscribers = new Set();

  function loadBag() {
    try {
      const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const seen = new Set();
      return parsed
        .filter((item) => {
          if (
            !item ||
            typeof item.variantId !== 'string' ||
            typeof item.productId !== 'string' ||
            typeof item.condition !== 'string' ||
            seen.has(item.variantId) ||
            !PRODUCTS_BY_ID[item.productId]
          ) {
            return false;
          }
          seen.add(item.variantId);
          return true;
        })
        .map((item) => ({
          ...item,
          qty: Math.max(1, Math.floor(Number(item.qty) || 1)),
        }));
    } catch {
      return [];
    }
  }

  let bagItems = loadBag();

  function getTotalQty() {
    return bagItems.reduce(
      (sum, it) => sum + Math.max(1, Math.floor(Number(it.qty) || 1)),
      0
    );
  }

  function getSubtotal() {
    return bagItems.reduce(
      (sum, it) =>
        sum +
        (Number(it.price) || 0) * Math.max(1, Math.floor(Number(it.qty) || 1)),
      0
    );
  }

  function saveBag() {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }

  function updateCountBadges() {
    const count = String(getTotalQty());
    for (const el of document.querySelectorAll('[data-cart-count]')) {
      el.textContent = count;
    }
  }

  function notifyBagChange() {
    updateCountBadges();
    for (const fn of subscribers) {
      try {
        fn(bagItems);
      } catch {
        // Ignore subscriber error
      }
    }
    const dialog = document.getElementById('bag-dialog');
    if (dialog && dialog.open) {
      renderModeTabs();
      renderDialog();
    }
  }

  function subscribe(fn) {
    if (typeof fn === 'function') subscribers.add(fn);
    return () => subscribers.delete(fn);
  }

  function hasVariant(variantId) {
    if (!variantId) return false;
    return bagItems.some((item) => item.variantId === variantId);
  }

  function addVariant({ variantId, productId, condition, qty = 1 }) {
    const prod = PRODUCTS_BY_ID[productId];
    const cond = String(condition || DEFAULT_CONDITION).trim();
    const safeQty = Math.max(1, Math.min(99, Math.floor(Number(qty) || 1)));
    if (!prod || !variantId || !CONDITION_OPTIONS.includes(cond)) {
      return { ok: false, reason: 'invalid' };
    }
    if (hasVariant(variantId)) {
      return { ok: false, reason: 'duplicate' };
    }
    const entry = {
      variantId,
      productId: prod.id,
      name: prod.name,
      brand: prod.brand,
      condition: cond,
      qty: safeQty,
      price: Number(prod.price) || 0,
      image: getProductImage(prod),
      addedAt: Date.now(),
    };
    bagItems = [...bagItems, entry];
    saveBag();
    notifyBagChange();
    return { ok: true, item: entry };
  }

  function updateVariantQty(variantId, nextQty) {
    const safeQty = Math.max(1, Math.min(99, Math.floor(Number(nextQty) || 1)));
    let changed = false;
    bagItems = bagItems.map((item) => {
      if (item.variantId !== variantId) return item;
      if ((Number(item.qty) || 1) === safeQty) return item;
      changed = true;
      return { ...item, qty: safeQty };
    });
    if (!changed) return false;
    saveBag();
    notifyBagChange();
    return true;
  }

  function removeVariant(variantId) {
    const next = bagItems.filter((item) => item.variantId !== variantId);
    if (next.length === bagItems.length) return false;
    bagItems = next;
    saveBag();
    notifyBagChange();
    return true;
  }

  function clearBag() {
    if (bagItems.length === 0) return;
    bagItems = [];
    saveBag();
    notifyBagChange();
  }

  function showToast(text) {
    const status = document.getElementById('bag-status');
    if (!status) return;
    if (toastTimer) {
      window.clearTimeout(toastTimer);
      toastTimer = 0;
    }
    status.textContent = text;
    status.classList.add('is-on');
    toastTimer = window.setTimeout(() => {
      status.classList.remove('is-on');
      toastTimer = 0;
    }, 2500);
  }

  function findSetForProduct(productId) {
    const heroMatch = SHOWCASE_SETS.findIndex(
      (s) => s.heroProductId === productId
    );
    if (heroMatch >= 0) return heroMatch;
    const memberMatch = SHOWCASE_SETS.findIndex((s) =>
      s.productIds.includes(productId)
    );
    return memberMatch >= 0 ? memberMatch : 0;
  }

  function findSetForCategory(category) {
    const idx = SHOWCASE_SETS.findIndex((set) => {
      const hero = PRODUCTS_BY_ID[set.heroProductId];
      return hero && hero.categories.includes(category);
    });
    if (idx >= 0) return idx;
    return SHOWCASE_SETS.findIndex((set) =>
      set.productIds.some((id) =>
        PRODUCTS_BY_ID[id]?.categories.includes(category)
      )
    );
  }

  function renderModeTabs() {
    const modeTabsEl = document.getElementById('bag-mode-tabs');
    if (!modeTabsEl) return;
    modeTabsEl.textContent = '';

    const modes = [
      { id: 'bag', label: `Collection Bag (${getTotalQty()})` },
      { id: 'catalog', label: `Garage Catalog (${PRODUCTS.length})` },
    ];
    for (const m of modes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = activeMode === m.id ? 'bag-filter is-active' : 'bag-filter';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', activeMode === m.id ? 'true' : 'false');
      btn.textContent = m.label;
      btn.addEventListener('click', () => {
        activeMode = m.id;
        renderModeTabs();
        renderFilters();
        renderDialog();
      });
      modeTabsEl.appendChild(btn);
    }
  }

  function renderFilters() {
    const filtersEl = document.getElementById('bag-filters');
    if (!filtersEl) return;
    filtersEl.textContent = '';
    if (activeMode !== 'catalog') {
      filtersEl.hidden = true;
      return;
    }
    filtersEl.hidden = false;

    const tabs = ['All', ...PRODUCT_CATEGORIES];
    for (const cat of tabs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        activeCategory === cat ? 'bag-filter is-active' : 'bag-filter';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', activeCategory === cat ? 'true' : 'false');
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        activeCategory = cat;
        renderFilters();
        renderDialog();
      });
      filtersEl.appendChild(btn);
    }
  }

  function syncBagWhatsAppButton(waBtn, totalQty, subtotal) {
    if (!waBtn) return;
    const labelEl = waBtn.querySelector('[data-wa-label]');
    if (activeMode === 'catalog') {
      waBtn.hidden = bagItems.length === 0;
    } else {
      waBtn.hidden = false;
    }

    if (bagItems.length === 0) {
      waBtn.classList.add('is-disabled');
      waBtn.setAttribute('aria-disabled', 'true');
      waBtn.setAttribute('href', 'https://wa.me/919345016967');
      if (labelEl) labelEl.textContent = 'Order via WhatsApp';
      return;
    }

    waBtn.classList.remove('is-disabled');
    waBtn.removeAttribute('aria-disabled');
    waBtn.setAttribute('href', buildWhatsAppOrderUrl(bagItems));
    if (labelEl) {
      labelEl.textContent = `Order via WhatsApp — ${formatPrice(subtotal)}`;
    }
    waBtn.setAttribute(
      'aria-label',
      `Order ${totalQty} ${totalQty === 1 ? 'model' : 'models'} (${formatPrice(
        subtotal
      )}) via WhatsApp ${WHATSAPP_DISPLAY_NUMBER}`
    );
  }

  function renderDialog() {
    const container = document.getElementById('bag-items');
    const totalEl = document.getElementById('bag-total');
    const exportBtn = document.getElementById('export-bag');
    const waBtn = document.getElementById('whatsapp-bag-order');
    const titleEl = document.getElementById('bag-dialog-title');
    const noteEl = document.getElementById('bag-dialog-note');
    const dialog = document.getElementById('bag-dialog');
    if (!container || !totalEl || !exportBtn) return;

    container.textContent = '';
    const subtotal = getSubtotal();
    const totalQty = getTotalQty();

    if (activeMode === 'bag') {
      if (titleEl) titleEl.textContent = 'Collection Bag';
      if (noteEl) {
        noteEl.textContent =
          'Adjust quantities or conditions below, then send your complete order directly via WhatsApp.';
      }

      if (bagItems.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'bag-empty';
        empty.textContent =
          'Your collection bag is empty. Click the + button on any car in the panel, select a condition, and click Add to Bag.';
        container.appendChild(empty);
        totalEl.textContent = 'Grand Total (0 models): ₹0';
        exportBtn.textContent = 'Download Wishlist';
        exportBtn.disabled = true;
        syncBagWhatsAppButton(waBtn, 0, 0);
        return;
      }

      for (const item of bagItems) {
        const qty = Math.max(1, Math.floor(Number(item.qty) || 1));
        const unitPrice = Number(item.price) || 0;
        const lineTotal = unitPrice * qty;
        const row = document.createElement('div');
        row.className = 'bag-row';

        const img = document.createElement('img');
        img.src = item.image || FALLBACK_IMAGE;
        img.alt = item.name;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.referrerPolicy = 'no-referrer';
        applyImageFallback(img);

        const meta = document.createElement('div');
        const title = document.createElement('h3');
        title.textContent = item.name;

        const priceLine = document.createElement('p');
        priceLine.textContent =
          qty > 1
            ? `${item.brand} · ${formatPrice(unitPrice)} × ${qty} = ${formatPrice(lineTotal)}`
            : `${item.brand} · ${formatPrice(lineTotal)}`;

        const cats = document.createElement('div');
        cats.className = 'bag-cats';
        const condBadge = document.createElement('span');
        condBadge.className = 'bag-cond';
        condBadge.textContent = item.condition;

        const qtyCtrl = document.createElement('div');
        qtyCtrl.className = 'bag-qty-ctrl';

        const decBtn = document.createElement('button');
        decBtn.type = 'button';
        decBtn.className = 'bag-qty-btn';
        decBtn.textContent = '−';
        decBtn.disabled = qty <= 1;
        decBtn.setAttribute(
          'aria-label',
          `Decrease quantity of ${item.name} (${item.condition})`
        );
        decBtn.addEventListener('click', () => {
          updateVariantQty(item.variantId, qty - 1);
        });

        const qtyNum = document.createElement('span');
        qtyNum.className = 'bag-qty-num';
        qtyNum.textContent = String(qty);

        const incBtn = document.createElement('button');
        incBtn.type = 'button';
        incBtn.className = 'bag-qty-btn';
        incBtn.textContent = '+';
        incBtn.disabled = qty >= 99;
        incBtn.setAttribute(
          'aria-label',
          `Increase quantity of ${item.name} (${item.condition})`
        );
        incBtn.addEventListener('click', () => {
          updateVariantQty(item.variantId, qty + 1);
        });

        qtyCtrl.appendChild(decBtn);
        qtyCtrl.appendChild(qtyNum);
        qtyCtrl.appendChild(incBtn);

        cats.appendChild(condBadge);
        cats.appendChild(qtyCtrl);

        meta.appendChild(title);
        meta.appendChild(priceLine);
        meta.appendChild(cats);

        const removeBtn = document.createElement('button');
        removeBtn.className = 'bag-remove';
        removeBtn.type = 'button';
        removeBtn.setAttribute(
          'aria-label',
          `Remove ${item.name} (${item.condition}) from bag`
        );
        removeBtn.textContent = '×';
        removeBtn.addEventListener('click', () => {
          removeVariant(item.variantId);
          showToast(`Removed ${item.name} (${item.condition})`);
        });

        row.appendChild(img);
        row.appendChild(meta);
        row.appendChild(removeBtn);
        container.appendChild(row);
      }

      totalEl.textContent = `Grand Total (${totalQty} ${
        totalQty === 1 ? 'model' : 'models'
      }): ${formatPrice(subtotal)}`;
      exportBtn.disabled = false;
      exportBtn.textContent = 'Download Wishlist';
      syncBagWhatsAppButton(waBtn, totalQty, subtotal);
      return;
    }

    // Catalog view
    if (titleEl) titleEl.textContent = 'Pit Stop Garage';
    if (noteEl) {
      noteEl.textContent =
        'Browse all nine Pit Stop Diecast models by category and jump directly to their set.';
    }

    const filtered =
      activeCategory === 'All'
        ? PRODUCTS
        : PRODUCTS.filter(
            (p) =>
              Array.isArray(p.categories) &&
              p.categories.includes(activeCategory)
          );

    for (const product of filtered) {
      const row = document.createElement('div');
      row.className = 'bag-row';

      const img = document.createElement('img');
      img.src = getProductImage(product);
      img.alt = product.name;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      applyImageFallback(img);

      const meta = document.createElement('div');
      const title = document.createElement('h3');
      title.textContent = product.name;

      const priceLine = document.createElement('p');
      priceLine.textContent = `${product.brand} · ${formatPrice(product.price)}`;

      const cats = document.createElement('div');
      cats.className = 'bag-cats';
      for (const cat of product.categories || []) {
        const badge = document.createElement('span');
        badge.className =
          cat === 'New Arrivals' ? 'bag-cat is-new' : 'bag-cat';
        badge.textContent = cat;
        cats.appendChild(badge);
      }

      meta.appendChild(title);
      meta.appendChild(priceLine);
      meta.appendChild(cats);

      const inspectLink = document.createElement('a');
      inspectLink.href = '#inspect-model';
      inspectLink.textContent = 'View set';
      inspectLink.addEventListener('click', (e) => {
        e.preventDefault();
        if (dialog && dialog.open) dialog.close();
        const runway = document.querySelector('runway-section');
        if (runway && typeof runway._go === 'function') {
          const setIndex = findSetForProduct(product.id);
          runway._engage();
          runway._go(setIndex);
          const pinIdx =
            SHOWCASE_SETS[setIndex].productIds.indexOf(product.id) + 1;
          if (pinIdx > 0) {
            window.setTimeout(() => runway._hot(pinIdx, true), 120);
          }
        }
      });

      row.appendChild(img);
      row.appendChild(meta);
      row.appendChild(inspectLink);
      container.appendChild(row);
    }

    totalEl.textContent = `Showing ${filtered.length} of ${PRODUCTS.length} models`;
    exportBtn.disabled = bagItems.length === 0;
    exportBtn.textContent =
      totalQty > 0
        ? `View collection bag (${totalQty})`
        : 'Collection bag is empty';
    syncBagWhatsAppButton(waBtn, totalQty, subtotal);
  }

  function downloadWishlistTxt() {
    if (bagItems.length === 0) return;
    const totalQty = getTotalQty();
    const subtotal = getSubtotal();
    const timestamp = new Date().toLocaleString('en-IN');
    const lines = [
      'PIT STOP DIECAST — COLLECTION WISHLIST',
      `Exported: ${timestamp}`,
      '========================================',
      '',
    ];

    bagItems.forEach((item, idx) => {
      const qty = Math.max(1, Math.floor(Number(item.qty) || 1));
      const unitPrice = Number(item.price) || 0;
      lines.push(
        `${idx + 1}. ${item.name} (${item.brand})`,
        `   Condition: ${item.condition}`,
        `   Quantity: ${qty}`,
        `   Price: ${formatPrice(unitPrice * qty)}`,
        ''
      );
    });

    lines.push(
      '----------------------------------------',
      `Total Models: ${totalQty}`,
      `Subtotal: ${formatPrice(subtotal)}`,
      ''
    );

    const blob = new Blob([lines.join('\n')], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pit-stop-diecast-wishlist.txt';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast('Downloaded wishlist (pit-stop-diecast-wishlist.txt)');
  }

  function openDialog(mode = 'bag') {
    const dialog = document.getElementById('bag-dialog');
    if (!dialog) return;
    activeMode = mode;
    renderModeTabs();
    renderFilters();
    renderDialog();
    if (!dialog.open) {
      dialog.showModal();
    }
  }

  function initUI() {
    updateCountBadges();

    const openBtn = document.getElementById('open-bag');
    const closeBtn = document.getElementById('close-bag');
    const dialog = document.getElementById('bag-dialog');
    const exportBtn = document.getElementById('export-bag');
    const waBtn = document.getElementById('whatsapp-bag-order');

    if (openBtn && dialog) {
      openBtn.addEventListener('click', () => openDialog('bag'));
    }

    if (closeBtn && dialog) {
      closeBtn.addEventListener('click', () => dialog.close());
    }

    if (waBtn) {
      waBtn.addEventListener('click', (e) => {
        if (
          bagItems.length === 0 ||
          waBtn.getAttribute('aria-disabled') === 'true'
        ) {
          e.preventDefault();
          showToast('Add at least one car to your collection bag first.');
          return;
        }
        waBtn.setAttribute('href', buildWhatsAppOrderUrl(bagItems));
        const totalQty = getTotalQty();
        showToast(
          `Opening WhatsApp (${WHATSAPP_DISPLAY_NUMBER}) for ${totalQty} ${
            totalQty === 1 ? 'model' : 'models'
          } — collection bag saved.`
        );
      });
    }

    if (exportBtn && dialog) {
      exportBtn.addEventListener('click', () => {
        if (activeMode === 'catalog') {
          openDialog('bag');
          return;
        }
        downloadWishlistTxt();
      });
    }

    if (dialog) {
      dialog.addEventListener('click', (e) => {
        const rect = dialog.getBoundingClientRect();
        const inside =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
        if (!inside) {
          dialog.close();
        }
      });
    }

    for (const navLink of document.querySelectorAll('[data-rw-nav]')) {
      navLink.addEventListener('click', (e) => {
        e.preventDefault();
        const mode = navLink.dataset.rwNav;
        const runway = document.querySelector('runway-section');
        if (mode === 'garage') {
          openDialog('catalog');
          return;
        }
        if (runway && typeof runway._go === 'function') {
          runway._engage();
          if (mode === 'home') {
            runway._go(0);
          } else {
            const idx = Math.max(0, findSetForCategory(mode));
            runway._go(idx);
            showToast(`Showing ${mode} lineup`);
          }
        }
      });
    }
  }

  return {
    initUI,
    openDialog,
    showToast,
    hasVariant,
    addVariant,
    updateVariantQty,
    removeVariant,
    clearBag,
    subscribe,
    getItems: () => bagItems,
    catalog: PRODUCTS,
  };
}

const garagePreview = createGaragePreview();

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function wrapMod(n, m) {
  return ((n % m) + m) % m;
}

class RunwaySection extends HTMLElement {
  connectedCallback() {
    if (this._initialized) return;
    this._initialized = true;

    this._reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    this._finePointerMq = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    );
    this._finePointer = this._finePointerMq.matches;

    this._stage = this.querySelector('[data-rw-stage]');
    this._actorsEl = this.querySelector('[data-rw-actors]');
    this._heroesEl = this.querySelector('[data-rw-heroes]');
    this._cursorEl = this.querySelector('[data-rw-cursor]');
    this._liveEl = this.querySelector('[data-rw-live]');
    this._piecesEl = this.querySelector('[data-rw-pieces]');
    this._panelEl = this.querySelector('.rw__panel');
    this._autoBtn = this.querySelector('[data-rw-auto]');
    this._lbEl = this.querySelector('[data-rw-lb]');
    this._lbStage = this.querySelector('[data-rw-lb-stage]');
    this._lbKicker = this.querySelector('[data-rw-lb-kicker]');
    this._lbName = this.querySelector('[data-rw-lb-name]');

    this._ticks = Array.from(this.querySelectorAll('[data-rw-tick]'));
    this._panels = Array.from(this.querySelectorAll('[data-rw-panel]'));
    this._heroes = Array.from(this.querySelectorAll('[data-rw-hero]'));
    this._origModels = Array.from(this.querySelectorAll('[data-rw-model]'));

    this._lookCount = Math.max(1, this._heroes.length);
    this._cloneFactor = Math.ceil(8 / this._lookCount);
    this._bodyCount = this._lookCount * this._cloneFactor; // 12

    this._speedMs = Math.max(1000, Number(this.dataset.speed) || 5000);
    this._blurEnabled = this.dataset.blur !== 'false';
    this._msgChoose =
      this.dataset.msgChoose || 'Choose a condition to add this model.';
    this._msgError =
      this.dataset.msgError || 'Could not add item. Please try again.';
    this._msgDuplicate =
      this.dataset.msgDuplicate || 'Already in bag — choose another condition.';
    this._msgSoldout = this.dataset.msgSoldout || 'Sold out';

    this._K = 95;
    this._C = 2 * Math.sqrt(this._K);

    this._index = 0;
    this._target = 0;
    this._startOffset = this._reducedMotion ? 0 : 1.15;
    this._cur = -this._startOffset;
    this._vel = 0;
    this._still = false;
    this._visible = true;
    this._playing = false;
    this._engaged = false;
    this._panelHover = false;
    this._zoomed = false;
    this._dragging = false;
    this._suppressClickUntil = 0;

    this._latchedW = 0;
    this._latchedVh = 0;
    this._W = 0;
    this._H = 0;
    this._fs = 1;
    this._unit = 200;
    this._wasMobile = this._isMobile();

    this._rafId = 0;
    this._lastTime = 0;
    this._autoTimer = 0;
    this._resizeTimer = 0;
    this._measureRaf = 0;
    this._wheelAcc = 0;
    this._wheelLockUntil = 0;
    this._lbCleanupTimer = 0;
    this._sheet = null;
    this._sheetHost = null;

    this._cursorRaf = 0;
    this._cursorX = 0;
    this._cursorY = 0;
    this._cursorTx = 0;
    this._cursorTy = 0;
    this._cursorEntered = false;

    this._setupBodies();
    this._setupImages();
    this._detectFeet();
    this._setupCursor();
    this._setupPickers();
    this._bindEvents();

    this.classList.add('rw--js');
    this.style.setProperty('--rw-progress', (1 / this._lookCount).toFixed(3));

    this._measure();
    this._setIndex(0, true);
    this._kick();

    this._setupObservers();

    const inDesignMode =
      typeof window.Shopify !== 'undefined' &&
      window.Shopify &&
      window.Shopify.designMode;
    if (inDesignMode) {
      this.classList.add('rw--design');
    }

    this._unsubBag = garagePreview.subscribe(() => {
      this._syncAllPanelsWithBag();
    });
    this._syncAllPanelsWithBag();

    if (this.dataset.autoplay === 'true' && !this._reducedMotion && !inDesignMode) {
      this._play(true);
    }
  }

  disconnectedCallback() {
    if (this._rafId) cancelAnimationFrame(this._rafId);
    if (this._cursorRaf) cancelAnimationFrame(this._cursorRaf);
    if (this._measureRaf) cancelAnimationFrame(this._measureRaf);
    if (this._autoTimer) clearTimeout(this._autoTimer);
    if (this._resizeTimer) clearTimeout(this._resizeTimer);
    if (this._lbCleanupTimer) clearTimeout(this._lbCleanupTimer);
    if (this._unsubBag) {
      this._unsubBag();
      this._unsubBag = null;
    }

    if (this._visObserver) this._visObserver.disconnect();
    if (this._revealObserver) this._revealObserver.disconnect();
    if (this._resizeObserver) this._resizeObserver.disconnect();

    if (this._onWinResize) window.removeEventListener('resize', this._onWinResize);
    if (this._onVisChange)
      document.removeEventListener('visibilitychange', this._onVisChange);
    if (this._onWinPointerMove)
      window.removeEventListener('pointermove', this._onWinPointerMove);
    if (this._onDocCursorMove)
      document.removeEventListener('pointermove', this._onDocCursorMove);
    if (this._onDocCursorLeave)
      document.removeEventListener('pointerleave', this._onDocCursorLeave);
    if (this._onWinPointerUp) {
      window.removeEventListener('pointerup', this._onWinPointerUp);
      window.removeEventListener('pointercancel', this._onWinPointerUp);
    }
    if (this._onWinKeyDown) {
      window.removeEventListener('keydown', this._onWinKeyDown);
    }
    if (this._finePointerMq && this._onFinePointerChange) {
      if (this._finePointerMq.removeEventListener) {
        this._finePointerMq.removeEventListener('change', this._onFinePointerChange);
      } else if (this._finePointerMq.removeListener) {
        this._finePointerMq.removeListener(this._onFinePointerChange);
      }
    }

    this._closeSheet(false);
    if (this._sheetHost) {
      this._sheetHost.remove();
      this._sheetHost = null;
    }
  }

  _isMobile() {
    return window.innerWidth <= 749;
  }

  _getMode() {
    return this._isMobile()
      ? this.dataset.mstyle || 'classic'
      : this.dataset.style || 'ring';
  }

  _setupBodies() {
    const models = [...this._origModels];
    for (let copy = 1; copy < this._cloneFactor; copy++) {
      for (let i = 0; i < this._origModels.length; i++) {
        const clone = this._origModels[i].cloneNode(true);
        clone.setAttribute('data-rw-clone', '');
        const img = clone.querySelector('[data-model-image]');
        if (img) {
          img.setAttribute('loading', 'lazy');
          applyImageFallback(img);
        }
        this._actorsEl.appendChild(clone);
        models.push(clone);
      }
    }

    this._bodies = models.map((el, a) => {
      const look = a % this._lookCount;
      const goal = wrapMod(a - this._target, this._bodyCount);
      const startX = goal + this._startOffset;
      return {
        a,
        look,
        el,
        hit: el.querySelector('.rw__hit'),
        w: 0,
        x: startX,
        g: startX,
        v: 0,
        goal,
        from: startX,
        trip: false,
        lastBlur: '',
        lastVis: '',
        lastPe: '',
        lastZ: '',
      };
    });
  }

  _decodeImage(img) {
    if (!img) return;
    applyImageFallback(img);
    if (img.classList.contains('is-decoded')) return;

    const mark = () => img.classList.add('is-decoded');
    img.addEventListener('error', mark, { once: true });

    if (typeof img.decode === 'function') {
      img.decode().then(mark).catch(() => {
        if (img.complete && img.naturalWidth > 0) {
          mark();
        } else {
          img.addEventListener('load', mark, { once: true });
        }
      });
    } else if (img.complete && img.naturalWidth > 0) {
      mark();
    } else {
      img.addEventListener('load', mark, { once: true });
    }
  }

  _setupImages() {
    for (const img of this.querySelectorAll('[data-model-image]')) {
      this._decodeImage(img);
    }
    for (const img of this.querySelectorAll('img')) {
      applyImageFallback(img);
    }
  }

  _detectFeet() {
    for (let i = 0; i < this._heroes.length; i++) {
      const hero = this._heroes[i];
      const probeUrl = hero.dataset.probe;
      if (!probeUrl) continue;
      const probe = new Image();
      probe.crossOrigin = 'anonymous';
      probe.onload = () => {
        try {
          const w = 48;
          const h = Math.max(
            1,
            Math.round((probe.naturalHeight / Math.max(1, probe.naturalWidth)) * w)
          );
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) return;
          ctx.drawImage(probe, 0, 0, w, h);
          const data = ctx.getImageData(0, 0, w, h).data;
          let lastRow = h - 1;
          let found = false;
          for (let y = h - 1; y >= 0; y--) {
            const rowOffset = y * w * 4;
            for (let x = 0; x < w; x++) {
              if (data[rowOffset + x * 4 + 3] > 40) {
                lastRow = y;
                found = true;
                break;
              }
            }
            if (found) break;
          }
          const foot = found ? clamp((h - 1 - lastRow) / h, 0, 0.4) : 0;
          const footStr = foot.toFixed(4);
          hero.style.setProperty('--rw-foot', footStr);
          for (const b of this._bodies) {
            if (b.look === i) {
              b.el.style.setProperty('--rw-foot', footStr);
            }
          }
        } catch {
          // Tainted canvas silently keeps offset 0
        }
      };
      probe.src = probeUrl;
    }
  }

  _hideCursor() {
    if (!this._cursorEl) return;
    this._cursorEntered = false;
    this._cursorEl.classList.remove('is-on', 'is-link', 'is-view');
    if (this._cursorRaf) {
      cancelAnimationFrame(this._cursorRaf);
      this._cursorRaf = 0;
    }
  }

  _setupCursor() {
    const syncCursorMode = () => {
      this._finePointer = Boolean(
        this._finePointerMq && this._finePointerMq.matches
      );
      this.classList.toggle('rw--cursor', this._finePointer);
      if (this._cursorEl) {
        this._cursorEl.hidden = !this._finePointer;
      }
      if (!this._finePointer) {
        this._hideCursor();
      }
    };

    syncCursorMode();
    if (this._finePointerMq && !this._onFinePointerChange) {
      this._onFinePointerChange = syncCursorMode;
      if (this._finePointerMq.addEventListener) {
        this._finePointerMq.addEventListener('change', this._onFinePointerChange);
      } else if (this._finePointerMq.addListener) {
        this._finePointerMq.addListener(this._onFinePointerChange);
      }
    }
  }

  _getCardPicker(card) {
    if (!card) return null;
    return (
      card.querySelector('[data-rw-picker]') ||
      (this._sheet && this._sheet.card === card ? this._sheet.picker : null)
    );
  }

  _setupPickers() {
    this._syncAllPanelsWithBag();
  }

  _syncAllPanelsWithBag() {
    for (const panel of this._panels) {
      const cards = Array.from(panel.querySelectorAll('[data-rw-card]'));
      for (const card of cards) {
        this._syncCardPicker(card, false);
      }
      const allAdded =
        cards.length > 0 && cards.every((c) => c.classList.contains('is-added'));
      panel.classList.toggle('is-complete', allAdded);
    }
  }

  _setPanelMsg(panel, text, tone = '') {
    if (!panel) return;
    const msg = panel.querySelector('[data-rw-msg]');
    if (!msg) return;
    msg.textContent = text || '';
    msg.classList.toggle('is-success', tone === 'success');
    msg.classList.toggle('is-error', tone === 'error');
  }

  _setPickerMsg(card, text, tone = '') {
    const picker = this._getCardPicker(card);
    if (!picker) return;
    const msg = picker.querySelector('[data-rw-picker-msg]');
    if (!msg) return;
    msg.textContent = text || '';
    msg.classList.toggle('is-success', tone === 'success');
    msg.classList.toggle('is-error', tone === 'error');
  }

  _syncCardPicker(card, markTouched) {
    const picker = this._getCardPicker(card);
    if (!picker) return;
    const script = picker.querySelector('[data-rw-variants]');
    if (!script) return;
    let variants = [];
    try {
      variants = JSON.parse(script.textContent || '[]');
    } catch {
      return;
    }

    const radios = Array.from(picker.querySelectorAll('[data-rw-option]'));
    const groups = new Map();
    for (const r of radios) {
      const optIdx = Number(r.dataset.rwOption || 0);
      if (!groups.has(optIdx)) groups.set(optIdx, []);
      groups.get(optIdx).push(r);
    }

    const selected = [];
    for (const [optIdx, list] of groups.entries()) {
      const checked = list.find((r) => r.checked) || list[0];
      selected[optIdx] = checked ? checked.value : '';
    }

    for (const [optIdx, list] of groups.entries()) {
      for (const r of list) {
        r.setAttribute('aria-checked', r.checked ? 'true' : 'false');
        const pill = r.closest('.rw__pill');
        if (!pill) continue;
        const matchedVariant = variants.find(
          (v) =>
            v.a &&
            v.o[optIdx] === r.value &&
            selected.every((val, idx) => idx === optIdx || v.o[idx] === val)
        );
        const ok = Boolean(matchedVariant);
        pill.classList.toggle('is-unavailable', !ok);
        pill.classList.toggle(
          'is-in-bag',
          Boolean(matchedVariant && garagePreview.hasVariant(matchedVariant.id))
        );
      }
    }

    const match = variants.find((v) =>
      selected.every((val, idx) => v.o[idx] === val)
    );
    const confirmBtn = picker.querySelector('[data-rw-confirm]');
    const confirmLabel = picker.querySelector('[data-rw-confirm-label]');

    if (markTouched) {
      card.dataset.touched = '1';
      card.classList.add('is-selected');
      card.classList.remove('is-error');
      if (confirmBtn) confirmBtn.classList.remove('is-error');
      this._setPickerMsg(card, '');
      this._setPanelMsg(card.closest('[data-rw-panel]'), '');
    }

    const safeQty = Math.max(
      1,
      Math.min(99, Math.floor(Number(card.dataset.qty) || 1))
    );
    card.dataset.qty = String(safeQty);
    const qtyValEl = picker.querySelector('[data-rw-qty-val]');
    const qtyDecBtn = picker.querySelector('[data-rw-qty-dec]');
    const qtyIncBtn = picker.querySelector('[data-rw-qty-inc]');
    if (qtyValEl) qtyValEl.textContent = String(safeQty);
    if (qtyDecBtn) qtyDecBtn.disabled = safeQty <= 1;
    if (qtyIncBtn) qtyIncBtn.disabled = safeQty >= 99;

    const product = PRODUCTS_BY_ID[card.dataset.productId || ''];
    const waLink = picker.querySelector('[data-rw-wa]');
    const activeCond = selected[0] || DEFAULT_CONDITION;
    if (waLink && product) {
      waLink.href = buildWhatsAppOrderUrl([
        {
          name: product.name,
          brand: product.brand,
          condition: activeCond,
          price: product.price,
          qty: safeQty,
        },
      ]);
      waLink.setAttribute(
        'aria-label',
        `Order ${safeQty} × ${product.name} (${activeCond}) via WhatsApp`
      );
    }

    if (match && match.a) {
      const inBag = garagePreview.hasVariant(match.id);
      card.dataset.selected = String(match.id);
      card.dataset.selectedCondition = activeCond;
      card.classList.toggle('is-added', inBag);

      if (!card.classList.contains('is-loading')) {
        if (confirmBtn) {
          confirmBtn.disabled = false;
          confirmBtn.classList.toggle('is-duplicate', inBag);
        }
        if (confirmLabel) {
          confirmLabel.textContent = inBag
            ? 'Already in bag'
            : confirmLabel.dataset.add || 'Add to Bag';
        }
        if (inBag && card.classList.contains('is-picking') && !card.classList.contains('is-error')) {
          this._setPickerMsg(card, this._msgDuplicate);
        } else if (!inBag && !card.classList.contains('is-error')) {
          this._setPickerMsg(card, '');
        }
      }
    } else {
      delete card.dataset.selected;
      delete card.dataset.selectedCondition;
      card.classList.remove('is-added');
      if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.classList.remove('is-duplicate');
      }
      if (confirmLabel) confirmLabel.textContent = this._msgSoldout;
    }
  }

  _adjustCardQty(card, delta) {
    if (!card) return;
    const current = Math.max(
      1,
      Math.min(99, Math.floor(Number(card.dataset.qty) || 1))
    );
    const next = clamp(current + delta, 1, 99);
    card.dataset.qty = String(next);
    this._engage();
    this._syncCardPicker(card, true);
  }

  _setupObservers() {
    this._visObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          this._visible = entry.isIntersecting;
          if (this._visible) {
            this._kick();
            if (this._playing) this._restartAutoBar();
          }
        }
      },
      { threshold: 0 }
    );
    this._visObserver.observe(this);

    if (this._reducedMotion) {
      this.classList.add('is-revealed');
    } else {
      this._revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  this.classList.add('is-revealed');
                });
              });
              this._revealObserver.disconnect();
              break;
            }
          }
        },
        { threshold: 0, rootMargin: '0px 0px -22% 0px' }
      );
      this._revealObserver.observe(this);
    }

    if (typeof ResizeObserver !== 'undefined' && this._stage) {
      this._resizeObserver = new ResizeObserver(() => {
        if (this._measureRaf) return;
        this._measureRaf = requestAnimationFrame(() => {
          this._measureRaf = 0;
          if (!this.isConnected) return;
          this._measure();
        });
      });
      this._resizeObserver.observe(this._stage);
    }
  }

  _measure() {
    const mobile = this._isMobile();
    const prevMobile = this._wasMobile;
    this._wasMobile = mobile;

    if (prevMobile && !mobile) {
      this._closeSheet(false);
    }

    const winW = window.innerWidth;
    const winH = window.innerHeight;
    if (
      !this._latchedVh ||
      winW !== this._latchedW ||
      Math.abs(winH - this._latchedVh) >= 160
    ) {
      this._latchedW = winW;
      this._latchedVh = winH;
    }

    let frameH;
    if (mobile) {
      const pct = clamp(Number(this.dataset.mheightVh) || 109, 50, 120);
      frameH = this._latchedVh * (pct / 100);
    } else {
      let headerH = 0;
      const headers = document.querySelectorAll(
        '.shopify-section-group-header-group, #shopify-section-header, #shopify-section-announcement-bar'
      );
      for (const h of headers) {
        if (!h.contains(this) && h.offsetHeight > 0) {
          headerH += h.getBoundingClientRect().height;
        }
      }
      frameH = Math.max(380, winH - headerH);
    }
    this.style.setProperty('--rw-frame-h', `${Math.round(frameH)}px`);

    const W = this._stage.clientWidth;
    const H = this._stage.clientHeight;
    this._W = W;
    this._H = H;

    const mode = this._getMode();
    const fs = mode === 'ring' ? 1.08 : 1;
    this._fs = fs;
    this.style.setProperty('--rw-fs', String(fs));

    let modelH;
    if (mode === 'ring') {
      modelH = Math.max(200, Math.round((H - 34 - 18) / 1.08));
    } else {
      modelH = Math.max(200, Math.round(H - (mobile ? 24 : 36) - 18));
    }
    this._stage.style.setProperty('--rw-model-h', `${modelH}px`);

    let hx;
    let hy;
    if (mode === 'ring') {
      hx = 0.5 * W;
      hy = 34;
    } else if (mobile) {
      hx = 0.3 * W;
      hy = 22;
    } else {
      hx = 0.4 * W;
      hy = 36;
    }

    this._stage.style.setProperty('--rw-hx', `${hx}px`);
    this._stage.style.setProperty('--rw-hy', `${hy}px`);
    this.style.setProperty(
      '--rw-ax',
      `${((hx / Math.max(1, W)) * 100).toFixed(2)}%`
    );

    if (mode === 'ring') {
      this._unit = Math.max(mobile ? 90 : 120, 0.3 * W);
    } else {
      const sx = mobile ? 0.32 : 0.125;
      this._unit = Math.max(mobile ? 90 : 120, W * sx * 1.6);
    }

    for (const b of this._bodies) {
      b.w = b.el.offsetWidth || Math.round(modelH * 0.5625);
    }

    if (this._zoomed) {
      this._sizeLbModel();
    }

    this._renderAll();
  }

  _setStill(still) {
    if (this._still === still) return;
    this._still = still;
    this.classList.toggle('rw--still', still);
  }

  _put(b, x, bottom, scale, opacity, blur, z) {
    const W = this._W;
    const half = (b.w * scale) / 2;
    if (x + half < -4 || x - half > W + 4) {
      opacity = 0;
    }

    const op = Math.max(0, Math.min(1, opacity));
    const vis = op < 0.01 ? 'hidden' : 'visible';

    if (vis === 'hidden' && b.lastVis === 'hidden') {
      if (b.lastPe !== 'none') {
        b.el.style.pointerEvents = 'none';
        b.lastPe = 'none';
      }
      return;
    }

    b.el.style.transform = `translate3d(${x.toFixed(2)}px, ${(-bottom).toFixed(
      2
    )}px, 0) translateX(-50%) scale(${scale.toFixed(4)})`;
    b.el.style.opacity = op.toFixed(3);

    const zStr = String(z);
    if (b.lastZ !== zStr) {
      b.el.style.zIndex = zStr;
      b.lastZ = zStr;
    }

    if (b.lastVis !== vis) {
      b.el.style.visibility = vis;
      b.lastVis = vis;
    }

    const pe = op < 0.5 ? 'none' : 'auto';
    if (b.lastPe !== pe) {
      b.el.style.pointerEvents = pe;
      b.lastPe = pe;
    }

    const bRounded = blur <= 0.15 ? 0 : Math.round(blur * 2) / 2;
    const filterVal = bRounded > 0 ? `blur(${bRounded.toFixed(1)}px)` : '';
    if (b.lastBlur !== filterVal) {
      b.el.style.filter = filterVal;
      b.lastBlur = filterVal;
    }
  }

  _renderAll() {
    const W = this._W;
    const H = this._H;
    if (W <= 0 || H <= 0) return;

    const mode = this._getMode();
    const mobile = this._isMobile();
    const still = this._still;

    if (mode === 'ring') {
      const cx = 0.5 * W;
      const R = (mobile ? 0.72 : 0.62) * W;
      const P = (mobile ? 1.9 : 1.65) * W;
      const floor = H - 34;
      const horizon = 0.36 * H;
      const step = (2 * Math.PI) / this._bodyCount;
      const fs = this._fs;

      for (const b of this._bodies) {
        let phi = ((b.a - this._cur) * step) % (2 * Math.PI);
        if (phi <= -Math.PI) phi += 2 * Math.PI;
        if (phi > Math.PI) phi -= 2 * Math.PI;
        if (phi <= -Math.PI) phi += 2 * Math.PI;

        const cosPhi = Math.cos(phi);
        const sinPhi = Math.sin(phi);
        const zDepth = R * (1 - cosPhi);
        const persp = P / (P + zDepth);
        const sl = Math.abs(phi) / step;
        const scale = persp * (1 + (fs - 1) * clamp(1 - sl, 0, 1));
        const x = cx + R * sinPhi * persp;
        const feet = horizon + (floor - horizon) * persp;
        const bottom = H - feet;
        const blur = !this._blurEnabled
          ? 0
          : sl <= 1
          ? 1.8 * sl
          : Math.min(1.8 + (sl - 1) * 2, 6.5);
        let opacity = clamp((cosPhi + 0.55) / 0.3, 0, 1);
        if (still && sl < 0.02) opacity = 0;
        const zIdx = Math.round(scale * 1000);

        this._put(b, x, bottom, scale, opacity, blur, zIdx);
      }
    } else {
      const ax = mobile ? 0.3 : 0.4;
      const ay = mobile ? 22 : 36;
      const sx = mobile ? 0.32 : 0.125;
      const sy = mobile ? 22 : 58;
      const sr = 0.76;
      const ex = mobile ? 0.55 : 0.38;
      const d = mobile ? 4 : 5;

      for (const b of this._bodies) {
        let k = b.x;
        let e = -1;

        if (b.trip) {
          const span = b.goal - b.from;
          const u =
            Math.abs(span) > 1e-4
              ? clamp(Math.abs(b.x - b.from) / Math.abs(span), 0, 1)
              : 1;
          if (b.goal > b.from) {
            if (u < 0.5) e = 2 * u * 1.4;
            else k = b.goal + 2 * (1 - u);
          } else {
            if (u < 0.5) k = b.from + 2 * u;
            else e = 2 * (1 - u) * 1.4;
          }
        } else if (k < 0) {
          e = Math.min(-k, 1.4);
        }

        if (e >= 0) {
          const x = W * (ax - ex * e);
          const bottom = ay - 22 * e;
          const scale = 1 + 0.14 * e;
          const opacity = Math.max(0, 1 - 1.05 * e);
          const blur = this._blurEnabled ? 4 * Math.min(e, 1) : 0;
          this._put(b, x, bottom, scale, opacity, blur, 1100);
        } else {
          const x = W * (ax + sx * k);
          const bottom = ay + sy * k;
          const scale = Math.pow(sr, k);
          const opacity =
            k <= d - 1
              ? Math.max(0, 1 - 0.13 * k)
              : Math.max(0, 0.61 * (d - k));
          const blur = this._blurEnabled ? Math.min(0.9 * k, 3.2) : 0;
          const zIdx = 1000 - Math.round(10 * k);
          const finalOp = still && Math.abs(k) < 0.02 ? 0 : opacity;
          this._put(b, x, bottom, scale, finalOp, blur, zIdx);
        }
      }
    }
  }

  _kick() {
    if (this._rafId || !this._visible || document.hidden) return;
    this._lastTime = 0;
    this._rafId = requestAnimationFrame((ts) => this._tickLoop(ts));
  }

  _tickLoop(ts) {
    this._rafId = 0;
    if (!this._visible || document.hidden) return;

    const dt = this._lastTime
      ? Math.min(0.034, (ts - this._lastTime) / 1000)
      : 1 / 60;
    this._lastTime = ts;

    const mode = this._getMode();
    let settled = true;

    if (mode === 'ring') {
      if (this._reducedMotion) {
        this._cur = this._target;
        this._vel = 0;
      } else if (this._dragging) {
        this._cur = this._target;
        this._vel = 0;
        settled = false;
      } else {
        const h = dt / 3;
        for (let s = 0; s < 3; s++) {
          const acc = -this._K * (this._cur - this._target) - this._C * this._vel;
          this._vel += acc * h;
          this._cur += this._vel * h;
        }
        if (
          Math.abs(this._cur - this._target) <= 0.0005 &&
          Math.abs(this._vel) <= 0.0005
        ) {
          this._cur = this._target;
          this._vel = 0;
        } else {
          settled = false;
        }
      }
    } else {
      for (const b of this._bodies) {
        const goal = wrapMod(b.a - this._target, this._bodyCount);
        if (Math.abs(goal - b.goal) > this._bodyCount / 2) {
          b.trip = true;
          b.from = b.x;
        }
        b.goal = goal;

        if (this._reducedMotion) {
          b.g = b.x = goal;
          b.v = 0;
          b.trip = false;
        } else {
          const tau = this._dragging
            ? 0.016
            : b.trip
            ? 0.1
            : 0.03 + 0.04 * Math.min(goal, 4);
          b.g += (goal - b.g) * (1 - Math.exp(-dt / tau));
          const h = dt / 3;
          for (let s = 0; s < 3; s++) {
            const acc = -this._K * (b.x - b.g) - this._C * b.v;
            b.v += acc * h;
            b.x += b.v * h;
          }
          if (b.trip && Math.abs(b.x - goal) < 0.02) {
            b.trip = false;
          }
          if (
            this._dragging ||
            Math.abs(b.x - goal) > 0.0006 ||
            Math.abs(b.v) > 0.0006 ||
            Math.abs(b.g - goal) > 0.0006
          ) {
            settled = false;
          } else {
            b.x = b.g = goal;
            b.v = 0;
            b.trip = false;
          }
        }
      }
    }

    if (settled && !this._dragging) {
      this._setStill(true);
      this._renderAll();
    } else {
      this._setStill(false);
      this._renderAll();
      this._rafId = requestAnimationFrame((nextTs) => this._tickLoop(nextTs));
    }
  }

  _getBodyRank(b) {
    const mode = this._getMode();
    if (mode === 'ring') {
      let r = (b.a - Math.round(this._target)) % this._bodyCount;
      if (r <= -this._bodyCount / 2) r += this._bodyCount;
      if (r > this._bodyCount / 2) r -= this._bodyCount;
      return r;
    }
    return wrapMod(b.a - Math.round(this._target), this._bodyCount);
  }

  _setIndex(i, silent) {
    const prev = this._index;
    this._index = wrapMod(i, this._lookCount);
    this._kick();

    const mode = this._getMode();
    const maxRank = mode === 'ring' ? 2 : 3;
    for (const b of this._bodies) {
      const rank = this._getBodyRank(b);
      const reachable =
        rank !== 0 &&
        (mode === 'ring' ? Math.abs(rank) <= maxRank : rank <= maxRank);
      if (reachable) {
        b.el.removeAttribute('aria-hidden');
        if (b.hit) b.hit.tabIndex = 0;
      } else {
        b.el.setAttribute('aria-hidden', 'true');
        if (b.hit) b.hit.tabIndex = -1;
      }
    }

    if (silent) return;

    if (this._zoomed) this._closeZoom(false);
    if (this._sheet) this._closeSheet(false);

    this.style.setProperty(
      '--rw-progress',
      ((this._index + 1) / this._lookCount).toFixed(3)
    );

    for (let j = 0; j < this._heroes.length; j++) {
      const h = this._heroes[j];
      const isOn = j === this._index;
      h.classList.toggle('is-on', isOn);
      h.classList.toggle('was', !isOn && j === prev);
      h.setAttribute('aria-hidden', isOn ? 'false' : 'true');
      const zoomBtn = h.querySelector('[data-rw-zoom]');
      if (zoomBtn) zoomBtn.tabIndex = isOn ? 0 : -1;
    }

    this._replaySweep();

    const activeHero = this._heroes[this._index];
    if (this._liveEl && activeHero) {
      this._liveEl.textContent = activeHero.dataset.label || '';
    }

    for (let j = 0; j < this._ticks.length; j++) {
      const t = this._ticks[j];
      t.setAttribute('aria-current', j === this._index ? 'true' : 'false');
      t.classList.toggle('is-past', j < this._index);
    }

    for (let j = 0; j < this._panels.length; j++) {
      const p = this._panels[j];
      p.hidden = j !== this._index;
      p.classList.remove('is-in');
    }
    const activePanel = this._panels[this._index];
    if (activePanel) {
      void activePanel.offsetWidth;
      activePanel.classList.add('is-in');
      const tpl = activePanel.querySelector('[data-rw-pieces-text]');
      if (this._piecesEl && tpl) {
        this._piecesEl.textContent = tpl.textContent.trim();
        this._piecesEl.classList.remove('is-swap');
        void this._piecesEl.offsetWidth;
        this._piecesEl.classList.add('is-swap');
      }
    }

    this._hot(null, false);
    if (this._playing) this._restartAutoBar();
  }

  _replaySweep() {
    if (this._reducedMotion || !this._stage) return;
    this._stage.classList.remove('is-sweep');
    void this._stage.offsetWidth;
    this._stage.classList.add('is-sweep');
  }

  _moveTo(T) {
    this._target = T;
    this._setStill(false);
    this._setIndex(wrapMod(Math.round(T), this._lookCount), false);
  }

  _next() {
    this._moveTo(Math.round(this._target) + 1);
  }

  _prev() {
    this._moveTo(Math.round(this._target) - 1);
  }

  _go(i) {
    let d = wrapMod(i - this._index, this._lookCount);
    if (d > this._lookCount / 2) d -= this._lookCount;
    this._moveTo(Math.round(this._target) + d);
  }

  _play(on) {
    this._playing = Boolean(on);
    this.classList.toggle('is-playing', this._playing);
    if (this._autoBtn) {
      this._autoBtn.setAttribute('aria-pressed', this._playing ? 'true' : 'false');
    }
    if (this._autoTimer) {
      clearTimeout(this._autoTimer);
      this._autoTimer = 0;
    }
    for (const t of this._ticks) t.classList.remove('is-run');
    if (this._playing) {
      this._restartAutoBar();
    }
  }

  _restartAutoBar() {
    if (this._autoTimer) {
      clearTimeout(this._autoTimer);
      this._autoTimer = 0;
    }
    for (const t of this._ticks) t.classList.remove('is-run');
    if (!this._playing) return;
    const currentTick = this._ticks[this._index];
    if (currentTick) {
      void currentTick.offsetWidth;
      currentTick.classList.add('is-run');
    }
    this._autoTimer = window.setTimeout(() => {
      if (
        this._playing &&
        this._visible &&
        !this._dragging &&
        !document.hidden &&
        !this._panelHover &&
        !this._zoomed &&
        !this._engaged
      ) {
        this._next();
      } else if (this._playing) {
        this._restartAutoBar();
      }
    }, this._speedMs);
  }

  _engage() {
    if (this._engaged) return;
    this._engaged = true;
    this._play(false);
  }

  _hot(n, scroll) {
    for (const el of this.querySelectorAll('.is-hot')) {
      el.classList.remove('is-hot');
    }
    for (const pinEl of this.querySelectorAll('[data-rw-pin]')) {
      pinEl.setAttribute('aria-pressed', 'false');
    }
    if (!n) return;

    const pinScope = this._zoomed
      ? this._lbEl
      : this._heroes[this._index];
    if (pinScope) {
      const pin = pinScope.querySelector(`[data-rw-pin="${n}"]`);
      if (pin) {
        pin.classList.add('is-hot');
        pin.setAttribute('aria-pressed', 'true');
      }
    }

    const activePanel = this._panels[this._index];
    if (!activePanel) return;
    const card = activePanel.querySelector(`[data-rw-card="${n}"]`);
    if (!card) return;
    card.classList.add('is-hot');

    if (scroll && !this._zoomed) {
      this._revealCard(card, activePanel);
    }
  }

  _revealCard(card, panel) {
    const list = panel.querySelector('.rw__items');
    if (!list) return;
    const behavior = this._reducedMotion ? 'auto' : 'smooth';
    if (list.scrollWidth > list.clientWidth + 2) {
      const targetLeft =
        list.scrollLeft +
        card.getBoundingClientRect().left -
        list.getBoundingClientRect().left -
        20;
      list.scrollTo({ left: targetLeft, behavior });
    } else if (list.scrollHeight > list.clientHeight + 2) {
      list.scrollTo({
        top: card.offsetTop - list.offsetTop - 12,
        behavior,
      });
    } else {
      const r = card.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight - 140) {
        window.scrollBy({
          top: r.top - 0.3 * window.innerHeight,
          behavior,
        });
      }
    }
  }

  _sizeLbModel() {
    if (!this._lbStage) return;
    const model = this._lbStage.querySelector('.rw__lb-model');
    if (!model) return;
    const sw = this._lbStage.clientWidth;
    const sh = this._lbStage.clientHeight;
    const h = Math.max(160, Math.min(sh, sw / 0.5625));
    model.style.setProperty('--rw-model-h', `${Math.round(h)}px`);
    const sizesVal = `${Math.round(h * 0.5625)}px`;
    for (const img of model.querySelectorAll('[data-model-image]')) {
      img.setAttribute('sizes', sizesVal);
    }
  }

  _openZoom() {
    if (this._zoomed || !this._lbEl || !this._lbStage) return;
    const hero = this._heroes[this._index];
    if (!hero) return;

    this._engage();
    this._hot(null, false);
    this._hideCursor();

    if (this._lbCleanupTimer) {
      clearTimeout(this._lbCleanupTimer);
      this._lbCleanupTimer = 0;
    }

    this._zoomTriggerEl = hero.querySelector('[data-rw-zoom]') || this._stage;

    const runwayFig = hero.querySelector('.rw__figure');
    const aRect = runwayFig ? runwayFig.getBoundingClientRect() : null;

    this._lbStage.textContent = '';
    const wrapper = document.createElement('div');
    wrapper.className = 'rw__lb-model';
    const foot = hero.style.getPropertyValue('--rw-foot');
    if (foot) wrapper.style.setProperty('--rw-foot', foot);

    const shadow = hero.querySelector('.rw__shadow');
    const figure = hero.querySelector('.rw__figure');
    if (shadow) wrapper.appendChild(shadow.cloneNode(true));
    if (figure) {
      const figClone = figure.cloneNode(true);
      const zoomBtn = figClone.querySelector('[data-rw-zoom]');
      if (zoomBtn) zoomBtn.remove();
      for (const pin of figClone.querySelectorAll('[data-rw-pin]')) {
        pin.tabIndex = 0;
        pin.setAttribute('aria-pressed', 'false');
        pin.classList.remove('is-hot');
      }
      for (const img of figClone.querySelectorAll('[data-model-image]')) {
        img.setAttribute('loading', 'eager');
        this._decodeImage(img);
      }
      wrapper.appendChild(figClone);
    }

    this._lbStage.appendChild(wrapper);
    this._sizeLbModel();

    const word = this._lbEl.dataset.word || 'Pack';
    const numStr = String(this._index + 1).padStart(2, '0');
    const carName = hero.dataset.carName || hero.dataset.name || '';
    if (this._lbKicker) this._lbKicker.textContent = `${word} ${numStr}`;
    if (this._lbName) this._lbName.textContent = carName;

    const lbFig = wrapper.querySelector('.rw__figure');
    const bRect = lbFig ? lbFig.getBoundingClientRect() : null;

    if (!this._reducedMotion && aRect && bRect && bRect.height > 0) {
      wrapper.style.transition = 'none';
      wrapper.style.transform = `translate3d(${(aRect.left - bRect.left).toFixed(
        2
      )}px, ${(aRect.bottom - bRect.bottom).toFixed(2)}px, 0) scale(${(
        aRect.height / bRect.height
      ).toFixed(4)})`;
      void wrapper.offsetWidth;
      wrapper.style.transition = '';
      wrapper.style.transform = '';
    }

    this._zoomed = true;
    this.classList.add('rw--zoom');
    this._lbEl.setAttribute('aria-hidden', 'false');
    const closeBtn = this._lbEl.querySelector('[data-rw-zoom-close]');
    if (closeBtn) closeBtn.focus();
  }

  _closeZoom(returnFocus = true) {
    if (!this._zoomed || !this._lbEl || !this._lbStage) return;
    const wasInside = this._lbEl.contains(document.activeElement);

    const wrapper = this._lbStage.querySelector('.rw__lb-model');
    const hero = this._heroes[this._index];
    const runwayFig = hero ? hero.querySelector('.rw__figure') : null;
    const lbFig = wrapper ? wrapper.querySelector('.rw__figure') : null;

    if (!this._reducedMotion && wrapper && runwayFig && lbFig) {
      const aRect = runwayFig.getBoundingClientRect();
      const bRect = lbFig.getBoundingClientRect();
      if (bRect.height > 0) {
        wrapper.style.transition = '';
        wrapper.style.transform = `translate3d(${(
          aRect.left - bRect.left
        ).toFixed(2)}px, ${(aRect.bottom - bRect.bottom).toFixed(
          2
        )}px, 0) scale(${(aRect.height / bRect.height).toFixed(4)})`;
      }
    }

    this._zoomed = false;
    this.classList.remove('rw--zoom');
    this._lbEl.setAttribute('aria-hidden', 'true');
    this._hot(null, false);
    this._hideCursor();

    if (this._lbCleanupTimer) clearTimeout(this._lbCleanupTimer);
    this._lbCleanupTimer = window.setTimeout(
      () => {
        if (!this._zoomed && this._lbStage) {
          this._lbStage.textContent = '';
        }
        this._lbCleanupTimer = 0;
      },
      this._reducedMotion ? 0 : 950
    );

    if (returnFocus && wasInside) {
      const targetFocus =
        (this._zoomTriggerEl &&
          this._zoomTriggerEl.isConnected &&
          this._zoomTriggerEl.tabIndex >= 0 &&
          this._zoomTriggerEl) ||
        this._stage;
      if (targetFocus) targetFocus.focus();
    }
    this._zoomTriggerEl = null;
  }

  _ensureSheetHost() {
    if (this._sheetHost) return this._sheetHost;
    const host = document.createElement('div');
    host.className = 'rw-sheet-host';

    const cs = getComputedStyle(this);
    const props = [
      '--rw-panel',
      '--rw-text',
      '--rw-muted',
      '--rw-line',
      '--rw-accent',
      '--rw-on-accent',
      '--rw-btn-bg',
      '--rw-btn-fg',
      '--rw-btn-radius',
      '--rw-pill-radius',
      '--rw-bar-r',
      '--rw-thumb-radius',
      '--rw-pt-size',
      '--rw-price',
      '--rw-opt',
      '--rw-ease',
      '--rw-ease-sheet',
      '--rw-ease-spring',
    ];
    for (const p of props) {
      const val = cs.getPropertyValue(p);
      if (val) host.style.setProperty(p, val);
    }
    host.style.fontFamily = cs.fontFamily;
    host.style.color = cs.color;

    host.addEventListener('click', (e) => this._handleClick(e));
    host.addEventListener('change', (e) => this._handleOptionChange(e));
    host.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        this._closeSheet(true);
      }
    });

    document.body.appendChild(host);
    this._sheetHost = host;
    return host;
  }

  _openSheet(card) {
    const picker = card.querySelector('[data-rw-picker]');
    const addBtn = card.querySelector('[data-rw-add]');
    if (!picker || !addBtn) return;

    if (this._sheet && this._sheet.card !== card) {
      this._closeSheet(false);
    }

    const host = this._ensureSheetHost();
    host.textContent = '';

    const scrim = document.createElement('button');
    scrim.className = 'rw__pick-scrim';
    scrim.type = 'button';
    scrim.setAttribute('data-rw-pick-close', '');
    scrim.tabIndex = -1;
    scrim.setAttribute('aria-hidden', 'true');

    picker.hidden = false;
    host.appendChild(scrim);
    host.appendChild(picker);
    void host.offsetWidth;
    host.classList.add('is-open');

    this._sheet = { card, picker, addBtn };
    this.classList.add('rw--picking');
    card.classList.add('is-picking');
    addBtn.setAttribute('aria-expanded', 'true');

    const checked =
      picker.querySelector('input[type="radio"]:checked') ||
      picker.querySelector('input[type="radio"]');
    if (checked) checked.focus({ preventScroll: true });
  }

  _closeSheet(restoreFocus = false) {
    if (!this._sheet) return;
    const { card, picker, addBtn } = this._sheet;
    this._sheet = null;

    picker.hidden = true;
    card.appendChild(picker);
    card.classList.remove('is-picking');
    this.classList.remove('rw--picking');
    addBtn.setAttribute('aria-expanded', 'false');

    if (this._sheetHost) {
      this._sheetHost.classList.remove('is-open');
      this._sheetHost.textContent = '';
    }

    if (restoreFocus) {
      addBtn.focus();
    }
  }

  _openPicker(card) {
    if (this._isMobile()) {
      this._openSheet(card);
      return;
    }
    const picker = card.querySelector('[data-rw-picker]');
    const addBtn = card.querySelector('[data-rw-add]');
    if (!picker || !addBtn) return;

    picker.hidden = false;
    card.classList.add('is-picking');
    addBtn.setAttribute('aria-expanded', 'true');

    const panel = card.closest('[data-rw-panel]');
    if (panel) this._revealCard(card, panel);

    const checked =
      picker.querySelector('input[type="radio"]:checked') ||
      picker.querySelector('input[type="radio"]');
    if (checked) checked.focus({ preventScroll: true });
  }

  _closePicker(card) {
    if (this._sheet && this._sheet.card === card) {
      this._closeSheet(false);
      return;
    }
    const picker = card.querySelector('[data-rw-picker]');
    const addBtn = card.querySelector('[data-rw-add]');
    if (!picker || !addBtn) return;
    picker.hidden = true;
    card.classList.remove('is-picking');
    addBtn.setAttribute('aria-expanded', 'false');
  }

  _togglePicker(card) {
    if (card.classList.contains('is-loading')) {
      return;
    }
    if (card.classList.contains('is-picking')) {
      this._closePicker(card);
    } else {
      this._openPicker(card);
      this._syncCardPicker(card, false);
    }
  }

  _addToBag(card) {
    if (!card || card.classList.contains('is-loading')) return;
    const picker = this._getCardPicker(card);
    const confirmBtn = picker ? picker.querySelector('[data-rw-confirm]') : null;
    const confirmLabel = picker
      ? picker.querySelector('[data-rw-confirm-label]')
      : null;
    const panel = card.closest('[data-rw-panel]');

    const productId = card.dataset.productId || '';
    const condition = card.dataset.selectedCondition || DEFAULT_CONDITION;
    const variantId = card.dataset.selected || `${productId}::${condition}`;
    const product = PRODUCTS_BY_ID[productId];

    if (!product || !variantId) {
      card.classList.add('is-error');
      if (confirmBtn) confirmBtn.classList.add('is-error');
      this._setPickerMsg(card, this._msgError, 'error');
      this._setPanelMsg(panel, this._msgError, 'error');
      return;
    }

    // Prevent duplicate addition of the same product + condition variant
    if (garagePreview.hasVariant(variantId)) {
      const dupText = `${product.name} (${condition}) is already in your bag.`;
      card.classList.add('is-error');
      if (confirmBtn) {
        confirmBtn.classList.remove('is-error');
        void confirmBtn.offsetWidth;
        confirmBtn.classList.add('is-error');
      }
      this._setPickerMsg(card, dupText, 'error');
      this._setPanelMsg(panel, dupText, 'error');
      garagePreview.showToast(`Already in bag — ${product.name} (${condition})`);
      window.setTimeout(() => {
        card.classList.remove('is-error');
        if (confirmBtn) confirmBtn.classList.remove('is-error');
      }, 1500);
      return;
    }

    // Enter loading state
    card.classList.remove('is-error');
    card.classList.add('is-loading');
    if (confirmBtn) {
      confirmBtn.classList.remove('is-error', 'is-duplicate');
      confirmBtn.classList.add('is-loading');
      confirmBtn.disabled = true;
    }
    if (confirmLabel) confirmLabel.textContent = 'Adding...';
    this._setPickerMsg(card, `Adding ${condition}...`);

    window.setTimeout(() => {
      const res = garagePreview.addVariant({
        variantId,
        productId,
        condition,
        qty: Number(card.dataset.qty) || 1,
      });

      card.classList.remove('is-loading');
      if (confirmBtn) {
        confirmBtn.classList.remove('is-loading');
        confirmBtn.disabled = false;
      }

      if (!res.ok) {
        const errText =
          res.reason === 'duplicate'
            ? `${product.name} (${condition}) is already in your bag.`
            : this._msgError;
        card.classList.add('is-error');
        if (confirmBtn) confirmBtn.classList.add('is-error');
        this._setPickerMsg(card, errText, 'error');
        this._setPanelMsg(panel, errText, 'error');
        garagePreview.showToast(errText);
        return;
      }

      // Success state
      card.dataset.touched = '1';
      card.classList.add('is-selected');
      const okText = `Added ${product.name} (${condition}) to bag.`;
      this._syncAllPanelsWithBag();
      this._setPickerMsg(card, okText, 'success');
      this._setPanelMsg(panel, okText, 'success');
      garagePreview.showToast(`Added ${product.name} (${condition})`);
      this._closePicker(card);
    }, 280);
  }

  _addFullSet(panel) {
    if (!panel) return;
    const allBtn = panel.querySelector('[data-rw-all]');
    if (!allBtn || allBtn.classList.contains('is-loading')) return;

    const cards = Array.from(panel.querySelectorAll('[data-rw-card]'));
    const missingCards = cards.filter(
      (card) =>
        !card.classList.contains('is-added') && card.dataset.touched !== '1'
    );

    if (missingCards.length > 0) {
      const missingNames = missingCards
        .map((card) => card.dataset.title || 'model')
        .join(', ');
      for (const card of cards) {
        card.classList.toggle('is-error', missingCards.includes(card));
      }
      const firstMissing = missingCards[0];
      const msgText = `Please select conditions for: ${missingNames}`;
      this._setPanelMsg(panel, msgText, 'error');
      garagePreview.showToast(
        `Select missing conditions (${missingCards.length} remaining)`
      );
      this._hot(Number(firstMissing.dataset.rwCard), true);
      this._setPickerMsg(
        firstMissing,
        `Choose a condition for ${firstMissing.dataset.title || 'this model'}.`,
        'error'
      );
      if (!firstMissing.classList.contains('is-picking')) {
        this._openPicker(firstMissing);
      }
      return;
    }

    const pending = [];

    for (const card of cards) {
      const productId = card.dataset.productId || '';
      const condition = card.dataset.selectedCondition || DEFAULT_CONDITION;
      const variantId = card.dataset.selected || `${productId}::${condition}`;
      if (productId && !garagePreview.hasVariant(variantId)) {
        pending.push({ card, variantId, productId, condition });
      }
    }

    if (pending.length === 0) {
      const dupSetMsg = 'All selected variants in this set are already in your bag.';
      this._setPanelMsg(panel, dupSetMsg, 'error');
      garagePreview.showToast(dupSetMsg);
      return;
    }

    // Enter loading state
    allBtn.classList.add('is-loading');
    allBtn.disabled = true;
    for (const p of pending) {
      p.card.classList.add('is-loading');
    }

    window.setTimeout(() => {
      let addedCount = 0;
      for (const p of pending) {
        p.card.classList.remove('is-loading');
        const res = garagePreview.addVariant({
          variantId: p.variantId,
          productId: p.productId,
          condition: p.condition,
          qty: Number(p.card.dataset.qty) || 1,
        });
        if (res.ok) addedCount += 1;
      }

      allBtn.classList.remove('is-loading');
      allBtn.disabled = false;
      this._syncAllPanelsWithBag();

      for (const card of cards) {
        if (card.classList.contains('is-picking')) {
          this._closePicker(card);
        }
      }

      if (addedCount > 0) {
        const msgText = `Added ${addedCount} ${
          addedCount === 1 ? 'model' : 'models'
        } to your collection bag.`;
        this._setPanelMsg(panel, msgText, 'success');
        garagePreview.showToast(msgText);
      } else {
        this._setPanelMsg(panel, this._msgError, 'error');
        garagePreview.showToast(this._msgError);
      }
    }, 320);
  }

  _handleOptionChange(e) {
    const input = e.target.closest('[data-rw-option]');
    if (!input) return;
    this._engage();
    const picker = input.closest('[data-rw-picker]');
    const card =
      input.closest('[data-rw-card]') ||
      (this._sheet && this._sheet.picker === picker ? this._sheet.card : null);
    if (card) {
      this._syncCardPicker(card, true);
    }
  }

  _handleClick(e) {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const qtyDecBtn = target.closest('[data-rw-qty-dec]');
    if (qtyDecBtn) {
      const picker = qtyDecBtn.closest('[data-rw-picker]');
      const card =
        qtyDecBtn.closest('[data-rw-card]') ||
        (this._sheet && this._sheet.picker === picker
          ? this._sheet.card
          : null);
      if (card) this._adjustCardQty(card, -1);
      return;
    }

    const qtyIncBtn = target.closest('[data-rw-qty-inc]');
    if (qtyIncBtn) {
      const picker = qtyIncBtn.closest('[data-rw-picker]');
      const card =
        qtyIncBtn.closest('[data-rw-card]') ||
        (this._sheet && this._sheet.picker === picker
          ? this._sheet.card
          : null);
      if (card) this._adjustCardQty(card, 1);
      return;
    }

    const waBtn = target.closest('[data-rw-wa]');
    if (waBtn) {
      const picker = waBtn.closest('[data-rw-picker]');
      const card =
        waBtn.closest('[data-rw-card]') ||
        (this._sheet && this._sheet.picker === picker
          ? this._sheet.card
          : null);
      if (card) {
        this._syncCardPicker(card, true);
        const product = PRODUCTS_BY_ID[card.dataset.productId || ''];
        const qty = Math.max(1, Math.floor(Number(card.dataset.qty) || 1));
        const cond = card.dataset.selectedCondition || DEFAULT_CONDITION;
        if (product) {
          garagePreview.showToast(
            `Opening WhatsApp (${WHATSAPP_DISPLAY_NUMBER}) for ${qty} × ${product.name} (${cond})`
          );
        }
      }
      return;
    }

    const pillTarget = target.closest('.rw__pill');
    if (pillTarget) {
      const picker = pillTarget.closest('[data-rw-picker]');
      const card =
        pillTarget.closest('[data-rw-card]') ||
        (this._sheet && this._sheet.picker === picker
          ? this._sheet.card
          : null);
      if (card) {
        this._engage();
        window.requestAnimationFrame(() => this._syncCardPicker(card, true));
      }
      return;
    }

    const previewLink = target.closest('.rw__name, .rw__media');
    if (previewLink) {
      e.preventDefault();
      const card = previewLink.closest('[data-rw-card]');
      if (card) this._togglePicker(card);
      return;
    }

    const pickClose = target.closest('[data-rw-pick-close]');
    if (pickClose) {
      if (this._sheet) {
        this._closeSheet(true);
      } else {
        const card = pickClose.closest('[data-rw-card]');
        if (card) this._closePicker(card);
      }
      return;
    }

    if (target.closest('[data-rw-zoom-close]')) {
      this._closeZoom(true);
      return;
    }

    if (
      this._zoomed &&
      (target === this._lbEl || target === this._lbStage)
    ) {
      this._closeZoom(true);
      return;
    }

    if (target.closest('[data-rw-zoom]')) {
      this._openZoom();
      return;
    }

    if (target.closest('[data-rw-next]')) {
      this._next();
      return;
    }

    if (target.closest('[data-rw-prev]')) {
      this._prev();
      return;
    }

    const tick = target.closest('[data-rw-tick]');
    if (tick) {
      this._go(Number(tick.dataset.rwTick));
      return;
    }

    if (target.closest('[data-rw-auto]')) {
      if (!this._playing) {
        this._engaged = false;
        this._play(true);
      } else {
        this._play(false);
      }
      return;
    }

    const pin = target.closest('[data-rw-pin]');
    if (pin) {
      this._engage();
      const pinNum = Number(pin.dataset.rwPin);
      if (this._zoomed && pin.classList.contains('is-hot')) {
        this._hot(null, false);
      } else {
        this._hot(pinNum, true);
      }
      return;
    }

    if (this._zoomed && target.closest('.rw__lb-model')) {
      this._hot(null, false);
      return;
    }

    const goBtn = target.closest('[data-rw-go]');
    if (goBtn) {
      const model = goBtn.closest('[data-rw-model]');
      if (model) {
        const idx = this._bodies.findIndex((b) => b.el === model);
        if (idx >= 0) {
          const rank = this._getBodyRank(this._bodies[idx]);
          if (rank === 0) {
            this._openZoom();
          } else if (Math.abs(rank) < 6) {
            this._moveTo(Math.round(this._target) + rank);
          }
        }
      }
      return;
    }

    const confirmBtn = target.closest('[data-rw-confirm]');
    if (confirmBtn) {
      const picker = confirmBtn.closest('[data-rw-picker]');
      const card =
        confirmBtn.closest('[data-rw-card]') ||
        (this._sheet && this._sheet.picker === picker ? this._sheet.card : null);
      if (card) this._addToBag(card);
      return;
    }

    const addBtn = target.closest('[data-rw-add]');
    if (addBtn) {
      const card = addBtn.closest('[data-rw-card]');
      if (card) this._togglePicker(card);
      return;
    }

    const allBtn = target.closest('[data-rw-all]');
    if (allBtn) {
      const panel = allBtn.closest('[data-rw-panel]');
      if (panel) this._addFullSet(panel);
      return;
    }
  }

  _bindEvents() {
    this.addEventListener(
      'click',
      (e) => {
        if (performance.now() < this._suppressClickUntil) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true
    );

    this.addEventListener('click', (e) => {
      const target = e.target;
      if (
        this._panelEl &&
        this._panelEl.contains(target) &&
        target.closest('button, a, input, select, label')
      ) {
        this._engage();
      }
      this._handleClick(e);
    });

    this.addEventListener('change', (e) => this._handleOptionChange(e));

    if (this._panelEl) {
      this._panelEl.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') this._panelHover = true;
      });
      this._panelEl.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'mouse') {
          this._panelHover = false;
          if (this._playing) this._restartAutoBar();
        }
      });
      this._panelEl.addEventListener('pointerover', (e) => {
        if (e.pointerType !== 'mouse') return;
        const card = e.target.closest('[data-rw-card]');
        if (card) {
          this._hot(Number(card.dataset.rwCard), false);
        }
      });
      this._panelEl.addEventListener('pointerout', (e) => {
        if (e.pointerType !== 'mouse') return;
        const card = e.target.closest('[data-rw-card]');
        if (card && (!e.relatedTarget || !card.contains(e.relatedTarget))) {
          this._hot(null, false);
        }
      });
    }

    if (this._stage) {
      this._stage.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          this._next();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this._prev();
        }
      });

      this._stage.addEventListener(
        'wheel',
        (e) => {
          if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
          e.preventDefault();
          const now = performance.now();
          if (now < this._wheelLockUntil) return;
          this._wheelAcc += e.deltaX;
          if (Math.abs(this._wheelAcc) > 45) {
            if (this._wheelAcc > 0) this._next();
            else this._prev();
            this._wheelAcc = 0;
            this._wheelLockUntil = now + 520;
          }
        },
        { passive: false }
      );

      let dragState = null;

      const endDrag = (e, cancelled) => {
        if (!dragState || e.pointerId !== dragState.id) return;
        const st = dragState;
        dragState = null;

        if (!st.active) return;

        this._dragging = false;
        this.classList.remove('is-dragging');
        try {
          if (this._stage.hasPointerCapture(st.id)) {
            this._stage.releasePointerCapture(st.id);
          }
        } catch {
          // Ignore
        }

        const dx = e.clientX - st.startX;
        const samples = st.samples;
        let vx = 0;
        if (samples.length >= 2) {
          const first = samples[0];
          const last = samples[samples.length - 1];
          const dtMs = last.time - first.time;
          if (dtMs > 0) vx = (last.x - first.x) / dtMs;
        }

        const from = Math.round(st.startTarget);
        const sign = -1;

        if (cancelled) {
          this._moveTo(from);
        } else {
          let i = Math.round(this._target + (sign * vx * 160) / this._unit);
          if (i === from && (Math.abs(dx) > 30 || Math.abs(vx) > 0.3)) {
            i = from + sign * ((Math.abs(vx) > 0.3 ? vx : dx) > 0 ? 1 : -1);
          }
          i = clamp(i, from - 2, from + 2);
          this._moveTo(i);
        }

        this._suppressClickUntil = performance.now() + 60;
      };

      this._stage.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (this._zoomed) return;
        dragState = {
          id: e.pointerId,
          type: e.pointerType,
          startX: e.clientX,
          startY: e.clientY,
          startTarget: this._target,
          active: false,
          abandoned: false,
          samples: [{ x: e.clientX, time: performance.now() }],
        };
      });

      this._onWinPointerMove = (e) => {
        if (!dragState || e.pointerId !== dragState.id) return;
        if (dragState.abandoned) return;
        if (dragState.type === 'mouse' && (e.buttons & 1) === 0) {
          endDrag(e, false);
          return;
        }

        const dx = e.clientX - dragState.startX;
        const dy = e.clientY - dragState.startY;

        if (!dragState.active) {
          if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
            dragState.abandoned = true;
            dragState = null;
            return;
          }
          if (Math.abs(dx) > 8 && Math.abs(dx) > 1.2 * Math.abs(dy)) {
            dragState.active = true;
            this._dragging = true;
            this.classList.add('is-dragging');
            this._setStill(false);
            try {
              this._stage.setPointerCapture(dragState.id);
            } catch {
              // Ignore
            }
          } else {
            return;
          }
        }

        const now = performance.now();
        dragState.samples.push({ x: e.clientX, time: now });
        if (dragState.samples.length > 6) dragState.samples.shift();

        this._target = dragState.startTarget - dx / this._unit;
        this._kick();
      };

      this._onWinPointerUp = (e) => {
        endDrag(e, e.type === 'pointercancel');
      };

      window.addEventListener('pointermove', this._onWinPointerMove);
      window.addEventListener('pointerup', this._onWinPointerUp);
      window.addEventListener('pointercancel', this._onWinPointerUp);

      if (this._lbEl) {
        let lbSwipe = null;
        this._lbEl.addEventListener('pointerdown', (e) => {
          if (!this._zoomed || e.pointerType === 'mouse') return;
          if (e.target instanceof Element && e.target.closest('button')) return;
          lbSwipe = {
            id: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            active: false,
          };
        });
        this._lbEl.addEventListener('pointermove', (e) => {
          if (!lbSwipe || e.pointerId !== lbSwipe.id || !this._zoomed) return;
          const dx = e.clientX - lbSwipe.startX;
          const dy = e.clientY - lbSwipe.startY;
          if (!lbSwipe.active) {
            if (dy > 10 && dy > 1.2 * Math.abs(dx)) {
              lbSwipe.active = true;
            } else if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy)) {
              lbSwipe = null;
              return;
            }
          }
          if (lbSwipe.active) {
            const wrapper = this._lbStage
              ? this._lbStage.querySelector('.rw__lb-model')
              : null;
            if (wrapper) {
              wrapper.style.transition = 'none';
              wrapper.style.transform = `translate3d(0, ${Math.max(
                0,
                dy * 0.65
              ).toFixed(1)}px, 0)`;
            }
          }
        });
        const finishLbSwipe = (e) => {
          if (!lbSwipe || e.pointerId !== lbSwipe.id) return;
          const dy = e.clientY - lbSwipe.startY;
          const wasActive = lbSwipe.active;
          lbSwipe = null;
          const wrapper = this._lbStage
            ? this._lbStage.querySelector('.rw__lb-model')
            : null;
          if (wasActive && dy > 72 && this._zoomed) {
            if (wrapper) {
              wrapper.style.transition = '';
            }
            this._suppressClickUntil = performance.now() + 80;
            this._closeZoom(true);
          } else if (wrapper && wasActive) {
            wrapper.style.transition = '';
            wrapper.style.transform = '';
          }
        };
        this._lbEl.addEventListener('pointerup', finishLbSwipe);
        this._lbEl.addEventListener('pointercancel', finishLbSwipe);
      }

      const stepCursor = () => {
        this._cursorRaf = 0;
        if (!this._cursorEl || !this._finePointer) return;
        const lerp = this._reducedMotion ? 1 : 0.2;
        this._cursorX += (this._cursorTx - this._cursorX) * lerp;
        this._cursorY += (this._cursorTy - this._cursorY) * lerp;
        this._cursorEl.style.transform = `translate3d(${this._cursorX.toFixed(
          2
        )}px, ${this._cursorY.toFixed(2)}px, 0)`;
        if (
          Math.abs(this._cursorTx - this._cursorX) >= 0.2 ||
          Math.abs(this._cursorTy - this._cursorY) >= 0.2
        ) {
          this._cursorRaf = requestAnimationFrame(stepCursor);
        }
      };

      this._onDocCursorMove = (e) => {
        if (!this._cursorEl || !this._finePointer) return;
        if (e.pointerType !== 'mouse') {
          this._hideCursor();
          return;
        }

        const dialog = document.getElementById('bag-dialog');
        if (dialog && dialog.open) {
          this._hideCursor();
          return;
        }

        const target = e.target instanceof Element ? e.target : null;
        const inSection =
          target &&
          (this.contains(target) ||
            (this._sheetHost && this._sheetHost.contains(target)));

        if (!inSection && !this._dragging) {
          this._hideCursor();
          return;
        }

        let showCursor = false;
        let onView = false;
        let onLink = false;

        if (this._dragging) {
          showCursor = true;
        } else if (this._zoomed) {
          const lbClickable =
            target && target.closest('.rw__lb .rw__pin, .rw__lb-close');
          if (lbClickable) {
            showCursor = true;
            onLink = true;
          }
        } else if (
          target &&
          this._stage &&
          (target === this._stage || this._stage.contains(target))
        ) {
          showCursor = true;
          const activeHeroZoom = target.closest('.rw__hero.is-on .rw__zoom');
          const hitEl = target.closest('.rw__hit');
          const isCenterHit = Boolean(
            hitEl &&
              this._bodies.some(
                (b) => b.hit === hitEl && this._getBodyRank(b) === 0
              )
          );
          if (activeHeroZoom || isCenterHit) {
            onView = true;
          } else if (hitEl || target.closest('.rw__pin')) {
            onLink = true;
          }
        } else if (target) {
          const clickable = target.closest(
            '.rw__controls button:not(:disabled), .rw__panel button:not(:disabled), .rw__panel a, .rw__panel .rw__pill, .rw-sheet-host button:not(:disabled), .rw-sheet-host a, .rw-sheet-host .rw__pill'
          );
          if (clickable) {
            showCursor = true;
            onLink = true;
          }
        }

        if (!showCursor) {
          this._hideCursor();
          return;
        }

        this._cursorTx = e.clientX;
        this._cursorTy = e.clientY;

        if (!this._cursorEntered) {
          this._cursorEntered = true;
          this._cursorX = this._cursorTx;
          this._cursorY = this._cursorTy;
          this._cursorEl.style.transform = `translate3d(${this._cursorX.toFixed(
            2
          )}px, ${this._cursorY.toFixed(2)}px, 0)`;
          this._cursorEl.classList.add('is-on');
        }

        this._cursorEl.classList.toggle('is-view', onView);
        this._cursorEl.classList.toggle('is-link', onLink);

        if (!this._cursorRaf) {
          this._cursorRaf = requestAnimationFrame(stepCursor);
        }
      };

      this._onDocCursorLeave = () => {
        this._hideCursor();
      };

      document.addEventListener('pointermove', this._onDocCursorMove);
      document.addEventListener('pointerleave', this._onDocCursorLeave);
    }

    this._onWinKeyDown = (e) => {
      if (e.defaultPrevented) return;
      const dialog = document.getElementById('bag-dialog');
      if (dialog && dialog.open) return;

      if (this._zoomed) {
        if (e.key === 'Escape') {
          e.preventDefault();
          this._closeZoom(true);
          return;
        }
        if (e.key === 'Tab' && this._lbEl) {
          const focusables = Array.from(
            this._lbEl.querySelectorAll('button:not([disabled])')
          ).filter((el) => el.tabIndex >= 0);
          if (focusables.length > 0) {
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            const active = document.activeElement;
            if (e.shiftKey) {
              if (active === first || !this._lbEl.contains(active)) {
                e.preventDefault();
                last.focus();
              }
            } else if (active === last || !this._lbEl.contains(active)) {
              e.preventDefault();
              first.focus();
            }
          }
          return;
        }
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const pins = this._lbEl
            ? Array.from(this._lbEl.querySelectorAll('[data-rw-pin]'))
            : [];
          if (pins.length > 0) {
            const currentIdx = pins.findIndex((p) =>
              p.classList.contains('is-hot')
            );
            const delta = e.key === 'ArrowRight' ? 1 : -1;
            const nextIdx =
              currentIdx < 0
                ? delta > 0
                  ? 0
                  : pins.length - 1
                : wrapMod(currentIdx + delta, pins.length);
            const nextPin = pins[nextIdx];
            this._hot(Number(nextPin.dataset.rwPin), false);
            nextPin.focus();
          }
          return;
        }
        return;
      }

      const target = e.target;
      if (
        target instanceof Element &&
        target.closest('fieldset, input, select, textarea, [contenteditable]')
      ) {
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this._next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this._prev();
      } else if (e.key === 'Home' && this.contains(target)) {
        e.preventDefault();
        this._go(0);
      } else if (e.key === 'End' && this.contains(target)) {
        e.preventDefault();
        this._go(this._lookCount - 1);
      } else if (e.key === 'Escape') {
        if (this._sheet) {
          e.preventDefault();
          this._closeSheet(true);
        }
      }
    };
    window.addEventListener('keydown', this._onWinKeyDown);

    this._onWinResize = () => {
      if (this._resizeTimer) clearTimeout(this._resizeTimer);
      this._resizeTimer = window.setTimeout(() => {
        this._resizeTimer = 0;
        this._measure();
      }, 120);
    };
    window.addEventListener('resize', this._onWinResize);

    this._onVisChange = () => {
      if (!document.hidden) {
        this._kick();
        if (this._playing) this._restartAutoBar();
      }
    };
    document.addEventListener('visibilitychange', this._onVisChange);
  }
}

hydrateRunwayCatalog(document.querySelector('runway-section'));

if (!customElements.get('runway-section')) {
  customElements.define('runway-section', RunwaySection);
}

garagePreview.initUI();
