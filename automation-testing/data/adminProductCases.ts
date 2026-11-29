import type { EditableField } from "../pages/AdminProductPage.js";

export const createCases = [
  { id: "TC-MGMT-001", category: "Electronics", price: 99.99, stock: 5 },
  { id: "TC-MGMT-001", category: "Books", price: 12.5, stock: 100 },
  { id: "TC-MGMT-001", category: "Clothing", price: 0.99, stock: 1 },
  { id: "TC-MGMT-001", category: "Home", price: 1000, stock: 0 }
];

export const editCases: { id: string; field: EditableField; value: string; expected: string }[] = [
  { id: "TC-MGMT-002", field: "name", value: "Updated Automation Product", expected: "Updated Automation Product" },
  { id: "TC-MGMT-AUTO-001", field: "stock", value: "77", expected: "77" },
  { id: "TC-MGMT-010", field: "price", value: "49.99", expected: "49.99"}
];
