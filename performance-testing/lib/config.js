export const BASE_URL = __ENV.BASE_URL || "http://localhost:3000/api";

export const CUSTOMERS = [
  { email: "charlie@qaplayground.test", password: "Customer123!" },
  { email: "priya@qaplayground.test", password: "Priya123!" },
  { email: "sam@qaplayground.test", password: "Sam123!" }
];

export const PRODUCT_IDS = [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
export const CATEGORIES = ["Electronics", "Books", "Clothing", "Home"];
export const SEARCH_WORDS = ["mouse", "keyboard", "code", "mug", "desk"];
export const THRESHOLDS = {
  http_req_failed: ["rate<0.01"],             
  http_req_duration: ["p(95)<500", "p(99)<1000"],
  checks: ["rate>0.99"],                       
  "http_req_duration{name:GET /products}": ["p(95)<500"],
  "http_req_duration{name:GET /products/:id}": ["p(95)<500"],
  "http_req_duration{name:POST /auth/login}": ["p(95)<500"],
  "http_req_duration{name:POST /orders}": ["p(95)<500"],
  "http_req_duration{name:GET /orders}": ["p(95)<500"]
};
