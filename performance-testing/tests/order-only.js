import http from "k6/http";
import { check, sleep } from "k6";
import { BASE_URL, CUSTOMERS, PRODUCT_IDS, THRESHOLDS } from "../lib/config.js";

export const options = {
  stages: [
    { duration: "30s", target: 20 },
    { duration: "2m", target: 20 },
    { duration: "15s", target: 0 }
  ],
  thresholds: THRESHOLDS
};

export function setup() {
  return CUSTOMERS.map((account) => {
    const res = http.post(`${BASE_URL}/auth/login`, JSON.stringify(account),
      { headers: { "Content-Type": "application/json" } });
    return res.json().token;
  });
}

export default function (tokens) {
  const auth = { headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokens[(__VU - 1) % tokens.length]}` } };
  const productId = PRODUCT_IDS[Math.floor(Math.random() * PRODUCT_IDS.length)];
  const res = http.post(`${BASE_URL}/orders`, JSON.stringify({ items: [{ product_id: productId, quantity: 1 }] }),
    { ...auth, tags: { name: "POST /orders" } });
  check(res, { "create order: status 200/201": (r) => r.status === 200 || r.status === 201 });
  const list = http.get(`${BASE_URL}/orders`, { ...auth, tags: { name: "GET /orders" } });
  check(list, { "order history: status 200": (r) => r.status === 200 });
  sleep(1);
}
