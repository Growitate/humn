import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonArray(filePath) {
  try {
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonArray(filePath, data) {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

export function saveOrder(order) {
  const orders = readJsonArray(ORDERS_FILE);
  const idx = orders.findIndex((o) => o.orderId === order.orderId);
  if (idx >= 0) {
    orders[idx] = order;
  } else {
    orders.unshift(order);
  }
  writeJsonArray(ORDERS_FILE, orders);
  return order;
}

export function findOrderById(orderId) {
  const orders = readJsonArray(ORDERS_FILE);
  return orders.find((o) => o.orderId === orderId) || null;
}

export function saveInquiry(inquiry) {
  const inquiries = readJsonArray(INQUIRIES_FILE);
  inquiries.unshift(inquiry);
  writeJsonArray(INQUIRIES_FILE, inquiries);
  return inquiry;
}
