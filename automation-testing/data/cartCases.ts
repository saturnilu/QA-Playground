import { PRODUCTS } from "./accounts.js";

const products = [PRODUCTS.mouse, PRODUCTS.hub, PRODUCTS.headphones];
const quantities = [1, 2, 5, 10];

export const quantityCases = products.flatMap((product) =>
  quantities.map((quantity) => ({
    id: "TC-CART-004",
    title: `${product.name} x ${quantity}`,
    product,
    quantity
  }))
);

export const checkoutCases = [
  { id: "TC-CHK-001", title: "1 x Wireless Mouse", product: PRODUCTS.mouse, quantity: 1 },
  { id: "TC-CHK-AUTO-001", title: "3 x Mechanical Keyboard", product: PRODUCTS.keyboard, quantity: 3 },
  { id: "TC-CHK-AUTO-002", title: "10 x Ceramic Mug (large quantity)", product: PRODUCTS.mug, quantity: 10 }
];
