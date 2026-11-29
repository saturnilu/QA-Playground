export interface SearchCase {
  id: string;
  title: string;
  keyword: string;
  mustInclude: string[];
  mustExclude: string[];
}

export const searchCases: SearchCase[] = [
  { id: "TC-SRCH-001", title: "exact product name", keyword: "Mechanical Keyboard", mustInclude: ["Mechanical Keyboard"], mustExclude: ["Wireless Mouse"] },
  { id: "TC-SRCH-AUTO-001", title: "exact product name (Wireless Mouse)", keyword: "Wireless Mouse", mustInclude: ["Wireless Mouse"], mustExclude: ["Mechanical Keyboard"] },
  { id: "TC-SRCH-003", title: "one word from the product name", keyword: "Keyboard", mustInclude: ["Mechanical Keyboard"], mustExclude: ["Wireless Mouse"] },
  { id: "TC-SRCH-AUTO-002", title: "partial keyword matches several products", keyword: "Desk", mustInclude: ["Standing Desk Mat", "Desk Lamp LED"], mustExclude: ["Wireless Mouse"] },
  { id: "TC-SRCH-AUTO-003", title: "lowercase keyword", keyword: "wireless", mustInclude: ["Wireless Mouse"], mustExclude: ["Mechanical Keyboard"]},
  { id: "TC-SRCH-AUTO-004", title: "UPPERCASE keyword", keyword: "WIRELESS", mustInclude: ["Wireless Mouse"], mustExclude: ["Mechanical Keyboard"]},
  { id: "TC-SRCH-AUTO-005", title: "mIxEd cAsE keyword", keyword: "mOuSe", mustInclude: ["Wireless Mouse"], mustExclude: []},
  { id: "TC-SRCH-002", title: "no matching product", keyword: "Nonexistent Product XYZ", mustInclude: [], mustExclude: ["Wireless Mouse", "Mechanical Keyboard"] },
  { id: "TC-SRCH-AUTO-006", title: "special characters / script tag are handled safely", keyword: "<script>alert(1)</script>", mustInclude: [], mustExclude: ["Wireless Mouse"] }
];
