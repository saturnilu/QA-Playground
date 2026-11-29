import http from "k6/http";
import { check, group, sleep } from "k6";
import { BASE_URL, CUSTOMERS, PRODUCT_IDS, CATEGORIES, SEARCH_WORDS } from "./config.js";

const JSON_HEADERS = { "Content-Type": "application/json" };
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function getJson(res) {
  try { return res.json(); } catch (e) { return null; }
}

export function customerJourney() {
  group("Browse products", () => {
    let res = http.get(`${BASE_URL}/products`, { tags: { name: "GET /products" } });
    check(res, {
      "list products: status 200": (r) => r.status === 200,
      "list products: products returned": (r) => (getJson(r) || {}).count > 0
    });

    res = http.get(`${BASE_URL}/products?category=${pick(CATEGORIES)}`, { tags: { name: "GET /products" } });
    check(res, { "filter category: status 200": (r) => r.status === 200 });

    res = http.get(`${BASE_URL}/products?search=${pick(SEARCH_WORDS)}`, { tags: { name: "GET /products" } });
    check(res, { "search: status 200": (r) => r.status === 200 });

    const id = pick(PRODUCT_IDS);
    res = http.get(`${BASE_URL}/products/${id}`, { tags: { name: "GET /products/:id" } });
    check(res, {
      "product detail: status 200": (r) => r.status === 200,
      "product detail: correct product": (r) => ((getJson(r) || {}).product || {}).id === id
    });
    sleep(1);
  });

  let token = null;
  group("Login", () => {
    const account = CUSTOMERS[(__VU - 1) % CUSTOMERS.length];
    const res = http.post(`${BASE_URL}/auth/login`, JSON.stringify(account),
      { headers: JSON_HEADERS, tags: { name: "POST /auth/login" } });
    token = (getJson(res) || {}).token || null;
    check(res, {
      "login: status 200": (r) => r.status === 200,
      "login: token returned": () => token !== null
    });
    sleep(1);
  });
  if (!token) return;

  const auth = { headers: { ...JSON_HEADERS, Authorization: `Bearer ${token}` } };

  group("Place order", () => {
    const body = JSON.stringify({ items: [{ product_id: pick(PRODUCT_IDS), quantity: 1 }] });
    const res = http.post(`${BASE_URL}/orders`, body, { ...auth, tags: { name: "POST /orders" } });
    check(res, {
      "create order: status 200/201": (r) => r.status === 200 || r.status === 201,
      "create order: order is placed": (r) => ((getJson(r) || {}).order || {}).status === "placed"
    });

    const list = http.get(`${BASE_URL}/orders`, { ...auth, tags: { name: "GET /orders" } });
    check(list, { "order history: status 200": (r) => r.status === 200 });
    sleep(1);
  });
}
