export const ACCOUNTS = {
  admin: { email: "admin@qaplayground.test", password: "Admin123!", role: "admin" },
  charlie: { email: "charlie@qaplayground.test", password: "Customer123!", role: "customer" },
  priya: { email: "priya@qaplayground.test", password: "Priya123!", role: "customer" },
  sam: { email: "sam@qaplayground.test", password: "Sam123!", role: "customer" }
} as const;

export const PRODUCTS = {
  mouse: { name: "Wireless Mouse", price: 19.99 },
  hub: { name: "USB-C Hub", price: 24.5 },
  keyboard: { name: "Mechanical Keyboard", price: 59.99 },
  headphones: { name: "Noise Cancelling Headphones", price: 129.99 },
  mug: { name: "Ceramic Mug - 99 Bugs", price: 9.99 },
  outOfStock: { name: "Webcam 1080p", price: 44.99 }
} as const;

export const CATEGORIES = ["Electronics", "Books", "Clothing", "Home"] as const;
export const money = (n: number) => Math.round(n * 100) / 100;
export const toMoney = (text: string) => Number(text.replace("$", "").trim());
