export const PRODUCT_CATEGORIES = [
  'Hot Wheels',
  'Matchbox',
  'Premium',
  'New Arrivals',
];

export const FALLBACK_IMAGE = '/src/assets/images/diecast_fallback.svg';

export const CONDITION_OPTIONS = [
  'Mint card',
  'Soft corner',
  'Protector case',
];

export const DEFAULT_CONDITION = CONDITION_OPTIONS[0];

/**
 * Reusable Pit Stop Diecast product catalog.
 * Edit product names, prices, images, or categories here to update the entire site.
 */
export const PRODUCTS = [
  {
    id: 'toyota-supra',
    name: 'Toyota Supra',
    brand: 'Hot Wheels Premium',
    price: 699,
    image: '/src/assets/images/diecast_toyota_supra_1796304664806.jpg',
    categories: ['Hot Wheels', 'Premium', 'New Arrivals'],
    optionGroup: 'Condition',
    options: CONDITION_OPTIONS,
  },
  {
    id: 'ferrari-f40-competizione',
    name: 'Ferrari F40 Competizione',
    brand: 'Hot Wheels',
    price: 199,
    image: '/src/assets/images/diecast_crimson_supercar_1796304196396.jpg',
    categories: ['Hot Wheels', 'New Arrivals'],
    optionGroup: 'Condition',
    options: CONDITION_OPTIONS,
  },
  {
    id: 'decidedly-go',
    name: 'Decidedly Go',
    brand: 'Hot Wheels',
    price: 199,
    image: '/src/assets/images/diecast_decidedly_go.svg',
    categories: ['Hot Wheels'],
    optionGroup: 'Condition',
    options: CONDITION_OPTIONS,
  },
  {
    id: 'mclaren-f1-gt',
    name: 'McLaren F1 GT',
    brand: 'Matchbox',
    price: 249,
    image: '/src/assets/images/diecast_mclaren_f1gt_1796304665344.jpg',
    categories: ['Matchbox', 'Premium', 'New Arrivals'],
    optionGroup: 'Condition',
    options: CONDITION_OPTIONS,
  },
  {
    id: 'honda-civic-eg-92',
    name: '’92 Honda Civic EG',
    brand: 'Hot Wheels',
    price: 199,
    image: '/src/assets/images/diecast_honda_civic_eg_1796304665936.jpg',
    categories: ['Hot Wheels', 'New Arrivals'],
    optionGroup: 'Condition',
    options: CONDITION_OPTIONS,
  },
  {
    id: 'bone-shaker',
    name: 'Bone Shaker',
    brand: 'Hot Wheels',
    price: 199,
    image: '/src/assets/images/diecast_bone_shaker_1796304665027.jpg',
    categories: ['Hot Wheels'],
    optionGroup: 'Condition',
    options: CONDITION_OPTIONS,
  },
  {
    id: 'chevy-camaro-rs-70',
    name: '’70 Chevy Camaro RS',
    brand: 'Hot Wheels',
    price: 199,
    image: '/src/assets/images/diecast_camaro_rs_1796304665252.jpg',
    categories: ['Hot Wheels'],
    optionGroup: 'Condition',
    options: CONDITION_OPTIONS,
  },
  {
    id: 'subaru-brat',
    name: 'Subaru Brat',
    brand: 'Matchbox',
    price: 199,
    image: '/src/assets/images/diecast_subaru_brat.svg',
    categories: ['Matchbox', 'New Arrivals'],
    optionGroup: 'Condition',
    options: CONDITION_OPTIONS,
  },
  {
    id: 'dodge-d100-87',
    name: '’87 Dodge D100',
    brand: 'Hot Wheels',
    price: 199,
    image: '/src/assets/images/diecast_dodge_d100_1796304665265.jpg',
    categories: ['Hot Wheels'],
    optionGroup: 'Condition',
    options: CONDITION_OPTIONS,
  },
];

export const PRODUCTS_BY_ID = Object.fromEntries(
  PRODUCTS.map((product) => [product.id, product])
);

/**
 * Six curated Pit Stop Diecast collections integrating all 9 products.
 */
export const SHOWCASE_SETS = [
  {
    id: 'fast-furious-25',
    name: 'Fast & Furious 25',
    heroProductId: 'toyota-supra',
    productIds: ['toyota-supra', 'honda-civic-eg-92', 'subaru-brat'],
    pins: [
      { left: '34%', top: '66%' },
      { left: '54%', top: '59%' },
      { left: '72%', top: '64%' },
    ],
    packHotspots: [
      {
        left: '35%',
        top: '36%',
        area: 'Card Header',
        tip: 'Card Header — Hot Wheels Premium artwork & factory hang-tab seal',
      },
      {
        left: '53%',
        top: '62%',
        area: 'Diecast Body',
        tip: 'Diecast Body — Twin-turbo Toyota Supra metal casting & rear wing',
      },
      {
        left: '68%',
        top: '78%',
        area: 'Real Riders & Blister',
        tip: 'Real Riders & Blister — Rubber tires sealed in clear blister (₹699)',
      },
    ],
  },
  {
    id: 'ferrari-series',
    name: 'Ferrari Series',
    heroProductId: 'ferrari-f40-competizione',
    productIds: ['ferrari-f40-competizione', 'mclaren-f1-gt', 'toyota-supra'],
    pins: [
      { left: '34%', top: '68%' },
      { left: '52%', top: '60%' },
      { left: '72%', top: '64%' },
    ],
    packHotspots: [
      {
        left: '36%',
        top: '36%',
        area: 'Blister Card',
        tip: 'Blister Card — Hot Wheels Ferrari Series cardback with mint edges',
      },
      {
        left: '53%',
        top: '62%',
        area: 'Aero Casting',
        tip: 'Aero Casting — Ferrari F40 Competizione louvered tail & wide stance',
      },
      {
        left: '68%',
        top: '78%',
        area: 'Wheels & Chassis',
        tip: 'Wheels & Chassis — Low-friction racing wheels & molded diffuser (₹199)',
      },
    ],
  },
  {
    id: 'magic-8-ball',
    name: 'Magic 8 Ball',
    heroProductId: 'decidedly-go',
    productIds: ['decidedly-go', 'bone-shaker', 'dodge-d100-87'],
    pins: [
      { left: '36%', top: '66%' },
      { left: '55%', top: '59%' },
      { left: '72%', top: '64%' },
    ],
    packHotspots: [
      {
        left: '36%',
        top: '36%',
        area: 'Magic 8 Ball Card',
        tip: 'Magic 8 Ball Card — Classic novelty series header & sealed card frame',
      },
      {
        left: '54%',
        top: '61%',
        area: 'Decidedly Go Shell',
        tip: 'Decidedly Go Shell — Gloss black Magic 8 Ball dome & track body',
      },
      {
        left: '68%',
        top: '78%',
        area: 'Track Blister',
        tip: 'Track Blister — High-speed 5-spoke wheels in clear collector blister (₹199)',
      },
    ],
  },
  {
    id: 'matchbox-new-2026',
    name: 'Matchbox New 2026',
    heroProductId: 'mclaren-f1-gt',
    productIds: ['mclaren-f1-gt', 'ferrari-f40-competizione', 'toyota-supra'],
    pins: [
      { left: '34%', top: '66%' },
      { left: '52%', top: '58%' },
      { left: '72%', top: '64%' },
    ],
    packHotspots: [
      {
        left: '36%',
        top: '36%',
        area: 'Matchbox 2026 Card',
        tip: 'Matchbox 2026 Card — Authentic Matchbox badge & collector card frame',
      },
      {
        left: '54%',
        top: '61%',
        area: 'Longtail Shell',
        tip: 'Longtail Shell — Papaya orange McLaren F1 GT silhouette & cockpit',
      },
      {
        left: '68%',
        top: '78%',
        area: 'Sealed Blister',
        tip: 'Sealed Blister — Clear collector bubble with 5-spoke GT wheels (₹249)',
      },
    ],
  },
  {
    id: 'anniversary-blue-street',
    name: '58th Anniversary Blue',
    heroProductId: 'honda-civic-eg-92',
    productIds: ['honda-civic-eg-92', 'chevy-camaro-rs-70', 'subaru-brat'],
    pins: [
      { left: '34%', top: '66%' },
      { left: '53%', top: '58%' },
      { left: '72%', top: '64%' },
    ],
    packHotspots: [
      {
        left: '35%',
        top: '36%',
        area: 'Anniversary Card',
        tip: 'Anniversary Card — 58th Anniversary Blue graphic & reinforced hook slot',
      },
      {
        left: '53%',
        top: '62%',
        area: 'Civic Hatch Body',
        tip: 'Civic Hatch Body — Crisp ’92 Honda Civic EG proportions & window trim',
      },
      {
        left: '68%',
        top: '78%',
        area: 'Stance & Blister',
        tip: 'Stance & Blister — Tuned street wheels inside sealed pack tray (₹199)',
      },
    ],
  },
  {
    id: 'anniversary-blue-rods',
    name: '58th Anniversary Blue',
    heroProductId: 'bone-shaker',
    productIds: ['bone-shaker', 'dodge-d100-87', 'chevy-camaro-rs-70'],
    pins: [
      { left: '34%', top: '65%' },
      { left: '54%', top: '58%' },
      { left: '72%', top: '63%' },
    ],
    packHotspots: [
      {
        left: '35%',
        top: '36%',
        area: 'Anniversary Card',
        tip: 'Anniversary Card — 58th Anniversary Blue hot-rod cardback & sharp edges',
      },
      {
        left: '53%',
        top: '61%',
        area: 'Skull Grille Casting',
        tip: 'Skull Grille Casting — Iconic Bone Shaker open-wheel hot rod metal body',
      },
      {
        left: '68%',
        top: '78%',
        area: 'Wheels & Blister',
        tip: 'Wheels & Blister — Wide rear drag tires sealed in clear blister (₹199)',
      },
    ],
  },
];

export const BUNDLE_DISCOUNT_RATE = 0.1;

export function formatPrice(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0';
  return `₹${num.toLocaleString('en-IN')}`;
}

export function formatDecimalPrice(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0.00';
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function calculateBundlePricing(
  products,
  discountRate = BUNDLE_DISCOUNT_RATE
) {
  const list = Array.isArray(products) ? products : [];
  const originalTotal = list.reduce(
    (sum, prod) => sum + (Number(prod?.price) || 0),
    0
  );
  const discountedTotal =
    Math.round(originalTotal * (1 - discountRate) * 100) / 100;
  return {
    originalTotal,
    discountedTotal,
    discountPercent: Math.round(discountRate * 100),
  };
}

export const WHATSAPP_NUMBER = '919345016967';
export const WHATSAPP_DISPLAY_NUMBER = '+91 93450 16967';

export function buildWhatsAppOrderMessage(items) {
  const list = Array.isArray(items) ? items : [];
  if (list.length === 0) return '';

  let grandTotal = 0;
  const blocks = list.map((item) => {
    const qty = Math.max(1, Math.floor(Number(item?.qty) || 1));
    const unitPrice = Number(item?.price) || 0;
    const lineTotal = unitPrice * qty;
    grandTotal += lineTotal;
    const productLabel = item?.condition
      ? `${item.name} (${item.condition})`
      : item?.name || 'Diecast Model';
    return [
      `Product: ${productLabel}`,
      `Price: ${formatPrice(unitPrice)}`,
      `Quantity: ${qty}`,
      `Total: ${formatPrice(lineTotal)}`,
    ].join('\n');
  });

  return [
    'Hello Pit Stop Diecast!',
    '',
    'I would like to place an order.',
    '',
    'Order Details:',
    '',
    blocks.join('\n\n'),
    '',
    `Grand Total: ${formatPrice(grandTotal)}`,
    '',
    'Please confirm my order availability and delivery details.',
    '',
    'Thank you!',
  ].join('\n');
}

export function buildWhatsAppOrderUrl(items) {
  const message = buildWhatsAppOrderMessage(items);
  if (!message) return '';
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function getProductImage(product) {
  if (!product || typeof product.image !== 'string' || !product.image.trim()) {
    return FALLBACK_IMAGE;
  }
  return product.image.trim();
}

export function formatCategories(product) {
  if (!product || !Array.isArray(product.categories) || product.categories.length === 0) {
    return product?.brand || 'Diecast';
  }
  return product.categories.join(' · ');
}

export function applyImageFallback(img) {
  if (!(img instanceof HTMLImageElement)) return;
  if (img.dataset.fallbackBound === '1') return;
  img.dataset.fallbackBound = '1';

  const triggerFallback = () => {
    if (img.dataset.fallbackApplied === '1') return;
    img.dataset.fallbackApplied = '1';
    img.src = FALLBACK_IMAGE;
    img.classList.add('is-fallback', 'is-decoded');
  };

  if (!img.getAttribute('src')) {
    triggerFallback();
    return;
  }

  img.addEventListener('error', triggerFallback);

  if (img.complete && img.naturalWidth === 0) {
    triggerFallback();
  }
}
