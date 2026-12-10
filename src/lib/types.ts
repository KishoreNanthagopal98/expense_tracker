export type EntryType = "Expense" | "Income" | "Additional Income";

export function isCredit(type: EntryType): boolean {
  return type === "Income" || type === "Additional Income";
}

export function parseEntryType(value: unknown): EntryType {
  if (value === "Income" || value === "Additional Income") return value;
  return "Expense";
}

export interface AppUser {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  category: string;
  amount: number;
  type: EntryType;
  paymentMethod: string;
  notes: string;
  userId: string;
  user: string;
  createdAt: string;
}

export type ExpenseInput = Omit<Expense, "id" | "user" | "createdAt">;

export type SavingType = "Deposit" | "Withdrawal";

export interface Saving {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: SavingType;
  userId: string;
  user: string;
  notes: string;
}

export type SavingInput = Omit<Saving, "id" | "user">;

export const CATEGORIES = [
  "Baby expenses",
  "Food & Dining",
  "Snacks",
  "Groceries",
  "Utilities",
  "Fuel",
  "Shopping",
  "Health",
  "Entertainment",
  "EMI / Loans",
  "Investments",
  "Other",
];

const HIDDEN_EXPENSE_CATEGORIES = new Set(["Salary", "Gifts", "Education"]);

export function expenseCategories(current?: string): string[] {
  const list = CATEGORIES.filter((category) => !HIDDEN_EXPENSE_CATEGORIES.has(category));
  if (current && !list.includes(current) && !HIDDEN_EXPENSE_CATEGORIES.has(current)) list.push(current);
  return list;
}

export const PAYMENT_METHODS = ["UPI", "Cash", "Credit Card", "Debit Card", "Bank Transfer", "Other"];

export const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export function currentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
