/**
 * Authoritative server-side catalog prices, shipping rules, and input validation.
 * Never trusts client-submitted prices or totals.
 */

export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 99;
export const VALID_SIZES = new Set(['S', 'M', 'L', 'XL']);

export const CATALOG_BY_ID = {
  'humn-kindness-wins': {
    id: 'humn-kindness-wins',
    name: 'Kindness Wins Oversized Tee',
    price: 1299,
    defaultColor: 'Washed Ink Black',
  },
  'humn-equal-ground': {
    id: 'humn-equal-ground',
    name: 'Equal Ground Heavy Tee',
    price: 1199,
    defaultColor: 'Warm Ecru',
  },
  'humn-shared-humanity': {
    id: 'humn-shared-humanity',
    name: 'Shared Humanity Line Tee',
    price: 1349,
    defaultColor: 'Soft Sand',
  },
  'humn-speak-up': {
    id: 'humn-speak-up',
    name: 'Speak Up Acoustic Tee',
    price: 1249,
    defaultColor: 'Stone Grey',
  },
  'humn-choose-peace': {
    id: 'humn-choose-peace',
    name: 'Choose Peace Botanical Tee',
    price: 1099,
    defaultColor: 'Crisp Off-White',
  },
  'humn-one-world': {
    id: 'humn-one-world',
    name: 'One World Meridian Tee',
    price: 1399,
    defaultColor: 'Vintage Charcoal',
  },
  'humn-radical-kindness': {
    id: 'humn-radical-kindness',
    name: 'Radical Kindness Box Tee',
    price: 1199,
    defaultColor: 'Warm Oat Cream',
  },
  'humn-same-sky': {
    id: 'humn-same-sky',
    name: 'Same Sky Balance Tee',
    price: 1299,
    defaultColor: 'Jet Ink Black',
  },
  'humn-empathy-first': {
    id: 'humn-empathy-first',
    name: 'Empathy First Heavy Tee',
    price: 1149,
    defaultColor: 'Pale Stone',
  },
  'humn-core-manifesto': {
    id: 'humn-core-manifesto',
    name: 'HUMN Core Manifesto Tee',
    price: 1449,
    defaultColor: 'Earth Charcoal',
  },
  'humn-still-rising': {
    id: 'humn-still-rising',
    name: 'Still Rising Horizon Tee',
    price: 1249,
    defaultColor: 'Warm Sand',
  },
  'humn-stand-together': {
    id: 'humn-stand-together',
    name: 'Stand Together Unity Tee',
    price: 1199,
    defaultColor: 'Soft Off-White',
  },
};

export function normalizeIndianPhone(raw = '') {
  let digits = String(raw).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits;
}

export function validateCustomerAndAddress(customer = {}) {
  const errors = {};
  const fullName = String(customer.fullName || '').trim();
  const email = String(customer.email || '').trim();
  const phone = normalizeIndianPhone(customer.phone || '');
  const addressLine1 = String(customer.addressLine1 || '').trim();
  const addressLine2 = String(customer.addressLine2 || '').trim();
  const city = String(customer.city || '').trim();
  const state = String(customer.state || '').trim();
  const pincode = String(customer.pincode || '').replace(/\D/g, '');

  if (fullName.length < 2) errors.fullName = 'Valid full name is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Valid email address is required.';
  if (!/^[6-9]\d{9}$/.test(phone)) errors.phone = 'Valid 10-digit Indian mobile number is required.';
  if (addressLine1.length < 5) errors.addressLine1 = 'Street address is required.';
  if (city.length < 2) errors.city = 'City is required.';
  if (state.length < 2) errors.state = 'State is required.';
  if (!/^[1-9]\d{5}$/.test(pincode)) errors.pincode = 'Valid 6-digit Indian PIN code is required.';

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    normalized: {
      fullName,
      email,
      phone: `+91 ${phone}`,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      address: [addressLine1, addressLine2, `${city}, ${state} - ${pincode}`]
        .filter(Boolean)
        .join(', '),
    },
  };
}

export function calculateAuthoritativeOrder(rawItems = [], { codFee = 0 } = {}) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { valid: false, error: 'Cart is empty.' };
  }

  const items = [];
  for (const raw of rawItems) {
    const product = CATALOG_BY_ID[raw?.id];
    if (!product) {
      return { valid: false, error: `Unknown product: ${raw?.id}` };
    }
    const size = String(raw?.size || '').toUpperCase();
    if (!VALID_SIZES.has(size)) {
      return { valid: false, error: `Invalid size "${raw?.size}" for ${product.name}` };
    }
    const quantity = Number.parseInt(raw?.quantity, 10);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return { valid: false, error: `Invalid quantity for ${product.name}` };
    }
    const colorName = String(raw?.colorName || product.defaultColor).trim() || product.defaultColor;
    items.push({
      key: `${product.id}__${colorName}__${size}`,
      id: product.id,
      name: product.name,
      colorName,
      size,
      quantity,
      price: product.price,
      lineTotal: product.price * quantity,
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shippingFee = subtotal > FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const safeCodFee = Math.max(0, Number(codFee) || 0);
  const total = subtotal + shippingFee + safeCodFee;

  return {
    valid: true,
    items,
    subtotal,
    shippingFee,
    codFee: safeCodFee,
    total,
    amountPaise: total * 100,
  };
}
