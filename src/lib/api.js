/**
 * Lightweight frontend client for HUMN backend API (/api/*) and Razorpay Checkout SDK.
 */

export const DEFAULT_API_CONFIG = {
  apiReachable: false,
  razorpay: {
    enabled: false,
    mode: 'unconfigured',
    keyId: null,
  },
  cod: {
    enabled: true,
    fee: 0,
  },
  email: {
    enabled: false,
  },
};

export async function fetchStoreConfig() {
  try {
    const res = await fetch('/api/config', {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return DEFAULT_API_CONFIG;
    const data = await res.json();
    return {
      apiReachable: true,
      razorpay: {
        enabled: Boolean(data?.razorpay?.enabled),
        mode: data?.razorpay?.mode || 'unconfigured',
        keyId: data?.razorpay?.keyId || null,
      },
      cod: {
        enabled: data?.cod?.enabled !== false,
        fee: Math.max(0, Number(data?.cod?.fee || 0) || 0),
      },
      email: {
        enabled: Boolean(data?.email?.enabled),
      },
    };
  } catch {
    return DEFAULT_API_CONFIG;
  }
}

let razorpayScriptPromise = null;

export function loadRazorpayScript() {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true);
  }
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });
  return razorpayScriptPromise;
}

export async function apiPost(path, payload) {
  const res = await fetch(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}
