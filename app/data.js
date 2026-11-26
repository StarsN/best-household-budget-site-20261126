// Hearth — the data layer: categories, sample household, storage and sums.
// Everything is plain objects; money is integer cents so sums never drift.
// Storage is this browser's localStorage only; nothing leaves the machine.

export const STORAGE_KEY = "hearth-budget-v1";

export const EXPENSE_CATEGORIES = [
  { name: "Housing", color: "#1d4d3b" },
  { name: "Groceries", color: "#2e7d4f" },
  { name: "Utilities", color: "#3a7ca5" },
  { name: "Transport", color: "#7c5cbf" },
  { name: "Dining Out", color: "#d97706" },
  { name: "Entertainment", color: "#c2417a" },
  { name: "Subscriptions", color: "#64748b" },
  { name: "Health", color: "#0e7490" },
  { name: "Clothing", color: "#a16207" },
  { name: "Kids & School", color: "#be185d" },
  { name: "Home & Garden", color: "#65a30d" },
  { name: "Personal", color: "#9333ea" },
  { name: "Pets", color: "#b45309" },
  { name: "Gifts & Giving", color: "#dc2626" },
  { name: "Other", color: "#78716c" },
];

export const INCOME_CATEGORIES = [
  { name: "Paycheck", color: "#2e7d4f" },
  { name: "Freelance", color: "#0e7490" },
  { name: "Refund", color: "#64748b" },
  { name: "Other Income", color: "#78716c" },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function categoryColor(name) {
  const found = ALL_CATEGORIES.find((c) => c.name === name);
  return found ? found.color : "#78716c";
}

/** Default monthly budget limits (cents) for each expense category. */
export const DEFAULT_BUDGETS = {
  Housing: 165000,
  Groceries: 72000,
  Utilities: 31000,
  Transport: 28000,
  "Dining Out": 22000,
  Entertainment: 12000,
  Subscriptions: 6500,
  Health: 18000,
  Clothing: 10000,
  "Kids & School": 25000,
  "Home & Garden": 15000,
  Personal: 12000,
  Pets: 9000,
  "Gifts & Giving": 8000,
  Other: 10000,
};

/** Recurring monthly bills, shown on the dashboard as "coming up". */
export const RECURRING_BILLS = [
  { name: "Rent — Maple Court Apt 4B", amountCents: 165000, day: 1 },
  { name: "Internet — Northline Fiber", amountCents: 7900, day: 10 },
  { name: "Electric — City Power & Light", amountCents: 13200, day: 15 },
  { name: "Water — City Water", amountCents: 6400, day: 18 },
  { name: "Phone — Northline Mobile (2 lines)", amountCents: 9800, day: 21 },
  { name: "Car insurance — Beacon Mutual", amountCents: 14200, day: 24 },
  { name: "Gym — Riverside Fitness", amountCents: 5500, day: 28 },
];

let uidCounter = 0;
function uid() {
  uidCounter += 1;
  return `t${Date.now().toString(36)}${uidCounter.toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

function tx(date, type, category, payee, amountCents, note = "") {
  return { id: uid(), date, type, category, payee, note, amountCents };
}

/** A realistic six-month household ledger: Jun–Nov 2026, through Nov 26. */
export function sampleTransactions() {
  const rows = [
    // ---- June 2026 ----
    tx("2026-06-01", "expense", "Housing", "Maple Court Apartments", 165000, "June rent"),
    tx("2026-06-02", "expense", "Groceries", "Maple Street Market", 15980, "Weekly shop"),
    tx("2026-06-03", "expense", "Transport", "Metro Transit", 6500, "Monthly pass"),
    tx("2026-06-05", "expense", "Dining Out", "Noodle House", 3860, "Dinner out"),
    tx("2026-06-07", "expense", "Groceries", "Green Basket Co-op", 11840, "Weekly shop"),
    tx("2026-06-09", "income", "Paycheck", "Harbor Foods — payroll", 270000, "Biweekly pay, Jun 9"),
    tx("2026-06-10", "expense", "Utilities", "Northline Fiber", 7900, "Internet"),
    tx("2026-06-11", "expense", "Health", "Riverside Pharmacy", 1980, "Prescription refill"),
    tx("2026-06-13", "expense", "Groceries", "Maple Street Market", 14220, "Weekly shop"),
    tx("2026-06-15", "expense", "Utilities", "City Power & Light", 11080, "Electric bill"),
    tx("2026-06-16", "expense", "Entertainment", "Riverside Cinema", 2740, "Movie night"),
    tx("2026-06-18", "expense", "Utilities", "City Water", 5900, "Water bill"),
    tx("2026-06-19", "expense", "Transport", "Shell — Route 9", 4710, "Gas"),
    tx("2026-06-20", "expense", "Groceries", "Green Basket Co-op", 12690, "Weekly shop"),
    tx("2026-06-21", "expense", "Kids & School", "Lincoln Elementary", 11000, "Summer camp deposit"),
    tx("2026-06-23", "income", "Paycheck", "Harbor Foods — payroll", 270000, "Biweekly pay, Jun 23"),
    tx("2026-06-24", "expense", "Utilities", "Northline Mobile", 9800, "Two phone lines"),
    tx("2026-06-25", "expense", "Dining Out", "Taco Barn", 2640, "Takeout"),
    tx("2026-06-27", "expense", "Personal", "Clip Joint Barbers", 3600, "Haircut"),
    tx("2026-06-28", "expense", "Groceries", "Maple Street Market", 13450, "Weekly shop"),
    tx("2026-06-29", "expense", "Pets", "Pet Pantry", 5100, "Food + treats for Biscuit"),
    tx("2026-06-30", "expense", "Subscriptions", "Streamline+", 1499, "Streaming"),
    // ---- July 2026 ----
    tx("2026-07-01", "expense", "Housing", "Maple Court Apartments", 165000, "July rent"),
    tx("2026-07-02", "expense", "Groceries", "Maple Street Market", 16720, "Weekly shop"),
    tx("2026-07-03", "expense", "Transport", "Metro Transit", 6500, "Monthly pass"),
    tx("2026-07-04", "expense", "Entertainment", "Riverside Park Fair", 5800, "Fourth of July fair"),
    tx("2026-07-06", "expense", "Groceries", "Green Basket Co-op", 12130, "Weekly shop"),
    tx("2026-07-07", "income", "Paycheck", "Harbor Foods — payroll", 270000, "Biweekly pay, Jul 7"),
    tx("2026-07-08", "expense", "Dining Out", "Corner Bakery", 1760, "Breakfast out"),
    tx("2026-07-10", "expense", "Utilities", "Northline Fiber", 7900, "Internet"),
    tx("2026-07-11", "expense", "Groceries", "Maple Street Market", 14960, "Weekly shop"),
    tx("2026-07-12", "expense", "Home & Garden", "Hardware Depot", 6480, "Patio chairs"),
    tx("2026-07-14", "expense", "Health", "Bright Smile Dental", 8900, "Checkup for Ana"),
    tx("2026-07-15", "expense", "Utilities", "City Power & Light", 12450, "Electric bill"),
    tx("2026-07-16", "expense", "Transport", "Shell — Route 9", 5340, "Gas"),
    tx("2026-07-18", "expense", "Groceries", "Green Basket Co-op", 13080, "Weekly shop"),
    tx("2026-07-19", "expense", "Clothing", "Thread & Pine", 6100, "Summer clothes"),
    tx("2026-07-21", "income", "Paycheck", "Harbor Foods — payroll", 270000, "Biweekly pay, Jul 21"),
    tx("2026-07-22", "expense", "Dining Out", "Noodle House", 4120, "Dinner out"),
    tx("2026-07-23", "expense", "Utilities", "City Water", 6200, "Water bill"),
    tx("2026-07-24", "expense", "Utilities", "Northline Mobile", 9800, "Two phone lines"),
    tx("2026-07-25", "expense", "Groceries", "Maple Street Market", 15210, "Weekly shop"),
    tx("2026-07-27", "expense", "Entertainment", "Streamline+", 1499, "Monthly streaming"),
    tx("2026-07-28", "expense", "Pets", "Paws & Claws Vet", 6300, "Checkup for Biscuit"),
    tx("2026-07-30", "expense", "Groceries", "Green Basket Co-op", 11970, "Weekly shop"),
    tx("2026-07-31", "expense", "Gifts & Giving", "Toy Chest", 2900, "Cousin's birthday"),
    // ---- August 2026 ----
    tx("2026-08-01", "expense", "Housing", "Maple Court Apartments", 165000, "August rent"),
    tx("2026-08-02", "expense", "Groceries", "Maple Street Market", 17140, "Weekly shop"),
    tx("2026-08-03", "expense", "Transport", "Metro Transit", 6500, "Monthly pass"),
    tx("2026-08-04", "income", "Paycheck", "Harbor Foods — payroll", 270000, "Biweekly pay, Aug 4"),
    tx("2026-08-05", "expense", "Dining Out", "Taco Barn", 2980, "Takeout"),
    tx("2026-08-06", "expense", "Groceries", "Green Basket Co-op", 12760, "Weekly shop"),
    tx("2026-08-08", "expense", "Kids & School", "Lincoln Elementary", 14200, "Back-to-school supplies"),
    tx("2026-08-10", "expense", "Utilities", "Northline Fiber", 7900, "Internet"),
    tx("2026-08-11", "expense", "Groceries", "Maple Street Market", 15530, "Weekly shop"),
    tx("2026-08-13", "expense", "Health", "Riverside Pharmacy", 3420, "Back-to-school checkups"),
    tx("2026-08-15", "expense", "Utilities", "City Power & Light", 12980, "Electric bill"),
    tx("2026-08-16", "expense", "Transport", "Shell — Route 9", 4960, "Gas"),
    tx("2026-08-17", "expense", "Entertainment", "Riverside Cinema", 3120, "Movie night"),
    tx("2026-08-18", "income", "Paycheck", "Harbor Foods — payroll", 270000, "Biweekly pay, Aug 18"),
    tx("2026-08-18", "expense", "Utilities", "City Water", 6050, "Water bill"),
    tx("2026-08-19", "expense", "Groceries", "Green Basket Co-op", 13890, "Weekly shop"),
    tx("2026-08-21", "expense", "Dining Out", "Corner Bakery", 2010, "Saturday brunch"),
    tx("2026-08-22", "expense", "Clothing", "Thread & Pine", 5800, "School shoes"),
    tx("2026-08-24", "expense", "Utilities", "Northline Mobile", 9800, "Two phone lines"),
    tx("2026-08-25", "expense", "Groceries", "Maple Street Market", 14980, "Weekly shop"),
    tx("2026-08-26", "expense", "Personal", "Clip Joint Barbers", 3600, "Haircut"),
    tx("2026-08-28", "expense", "Home & Garden", "Hardware Depot", 5210, "Garden tools"),
    tx("2026-08-29", "expense", "Groceries", "Green Basket Co-op", 12440, "Weekly shop"),
    tx("2026-08-30", "expense", "Entertainment", "Streamline+", 1499, "Monthly streaming"),
    tx("2026-08-31", "expense", "Pets", "Pet Pantry", 4900, "Food for Biscuit"),
    // ---- September 2026 ----
    tx("2026-09-01", "income", "Paycheck", "Harbor Foods — payroll", 270000, "Biweekly pay, Sep 1"),
    tx("2026-09-01", "expense", "Housing", "Maple Court Apartments", 165000, "September rent"),
    tx("2026-09-02", "expense", "Groceries", "Maple Street Market", 18420, "Weekly shop"),
    tx("2026-09-03", "expense", "Transport", "Metro Transit", 6500, "Monthly pass"),
    tx("2026-09-04", "expense", "Dining Out", "Noodle House", 4230, "Dinner with Sam"),
    tx("2026-09-05", "expense", "Entertainment", "Riverside Cinema", 3150, "Movie night"),
    tx("2026-09-06", "expense", "Groceries", "Maple Street Market", 9620, "Top-up shop"),
    tx("2026-09-08", "expense", "Health", "Bright Smile Dental", 12000, "Checkup + cleaning"),
    tx("2026-09-09", "expense", "Kids & School", "Lincoln Elementary", 18500, "After-school club, fall term"),
    tx("2026-09-10", "expense", "Utilities", "Northline Fiber", 7900, "Internet"),
    tx("2026-09-11", "expense", "Groceries", "Green Basket Co-op", 12740, "Weekly shop"),
    tx("2026-09-12", "expense", "Clothing", "Thread & Pine", 6850, "School shoes for Maya"),
    tx("2026-09-13", "expense", "Home & Garden", "Hardware Depot", 4320, "Garden hose + soil"),
    tx("2026-09-14", "expense", "Dining Out", "Corner Bakery", 1840, "Sunday breakfast"),
    tx("2026-09-15", "income", "Paycheck", "Harbor Foods — payroll", 270000, "Biweekly pay, Sep 15"),
    tx("2026-09-15", "expense", "Utilities", "City Power & Light", 12840, "Electric bill"),
    tx("2026-09-16", "expense", "Groceries", "Maple Street Market", 15380, "Weekly shop"),
    tx("2026-09-17", "expense", "Pets", "Paws & Claws Vet", 8900, "Annual shots for Biscuit"),
    tx("2026-09-18", "expense", "Utilities", "City Water", 6100, "Water bill"),
    tx("2026-09-19", "expense", "Transport", "Shell — Route 9", 4850, "Gas"),
    tx("2026-09-20", "expense", "Entertainment", "Streamline+", 1499, "Monthly streaming"),
    tx("2026-09-21", "expense", "Groceries", "Maple Street Market", 14110, "Weekly shop"),
    tx("2026-09-22", "expense", "Personal", "Clip Joint Barbers", 3600, "Haircut"),
    tx("2026-09-23", "expense", "Dining Out", "Taco Barn", 2875, "Takeout Tuesday"),
    tx("2026-09-24", "expense", "Utilities", "Northline Mobile", 9800, "Two phone lines"),
    tx("2026-09-25", "expense", "Health", "Riverside Pharmacy", 2400, "Prescription refill"),
    tx("2026-09-26", "expense", "Groceries", "Green Basket Co-op", 11260, "Weekly shop"),
    tx("2026-09-27", "expense", "Gifts & Giving", "Book Nook", 2500, "Birthday gift for Ana"),
    tx("2026-09-28", "expense", "Transport", "Shell — Route 9", 4620, "Gas"),
    tx("2026-09-29", "income", "Paycheck", "Harbor Foods — payroll", 270000, "Biweekly pay, Sep 29"),
    tx("2026-09-30", "expense", "Subscriptions", "Streamline+", 1499, "Streaming"),
    tx("2026-09-30", "expense", "Other", "City Parking", 1200, "Downtown parking"),
    // ---- October 2026 ----
    tx("2026-10-01", "expense", "Housing", "Maple Court Apartments", 165000, "October rent"),
    tx("2026-10-02", "expense", "Groceries", "Maple Street Market", 17230, "Weekly shop"),
    tx("2026-10-03", "expense", "Entertainment", "Riverside Cinema", 2890, "Family movie"),
    tx("2026-10-05", "expense", "Transport", "Metro Transit", 6500, "Monthly pass"),
    tx("2026-10-06", "expense", "Dining Out", "Noodle House", 3980, "Dinner out"),
    tx("2026-10-08", "expense", "Groceries", "Green Basket Co-op", 13150, "Weekly shop"),
    tx("2026-10-09", "expense", "Kids & School", "Lincoln Elementary", 12000, "School supplies"),
    tx("2026-10-10", "expense", "Utilities", "Northline Fiber", 7900, "Internet"),
    tx("2026-10-12", "expense", "Health", "Riverside Pharmacy", 3150, "Allergy meds"),
    tx("2026-10-13", "income", "Paycheck", "Harbor Foods — payroll", 270000, "Biweekly pay, Oct 13"),
    tx("2026-10-13", "expense", "Groceries", "Maple Street Market", 14890, "Weekly shop"),
    tx("2026-10-14", "expense", "Home & Garden", "Hardware Depot", 7840, "Fix leaking tap"),
    tx("2026-10-15", "expense", "Utilities", "City Power & Light", 11960, "Electric bill"),
    tx("2026-10-16", "expense", "Transport", "Shell — Route 9", 5210, "Gas"),
    tx("2026-10-17", "expense", "Dining Out", "Corner Bakery", 2140, "Saturday brunch"),
    tx("2026-10-18", "expense", "Groceries", "Green Basket Co-op", 12980, "Weekly shop"),
    tx("2026-10-19", "expense", "Clothing", "Thread & Pine", 5400, "Rain jackets"),
    tx("2026-10-20", "expense", "Entertainment", "Streamline+", 1499, "Monthly streaming"),
    tx("2026-10-21", "expense", "Groceries", "Maple Street Market", 16040, "Weekly shop"),
    tx("2026-10-22", "expense", "Personal", "Clip Joint Barbers", 3600, "Haircut"),
    tx("2026-10-23", "expense", "Utilities", "City Water", 6350, "Water bill"),
    tx("2026-10-24", "expense", "Transport", "Shell — Route 9", 4980, "Gas"),
    tx("2026-10-25", "expense", "Dining Out", "Taco Barn", 3120, "Takeout"),
    tx("2026-10-26", "expense", "Pets", "Pet Pantry", 5400, "Food + treats for Biscuit"),
    tx("2026-10-27", "income", "Paycheck", "Harbor Foods — payroll", 270000, "Biweekly pay, Oct 27"),
    tx("2026-10-27", "income", "Freelance", "Weekend market stall", 42000, "Craft stall, Oct market"),
    tx("2026-10-28", "expense", "Groceries", "Maple Street Market", 13720, "Weekly shop"),
    tx("2026-10-29", "expense", "Gifts & Giving", "Toy Chest", 3800, "Nephew's birthday"),
    tx("2026-10-30", "expense", "Health", "Bright Smile Dental", 4500, "Filling for Leo"),
    tx("2026-10-31", "expense", "Entertainment", "Pumpkin Patch Farm", 4600, "Halloween outing"),
    // ---- November 2026 (through Nov 26) ----
    tx("2026-11-01", "expense", "Housing", "Maple Court Apartments", 165000, "November rent"),
    tx("2026-11-02", "expense", "Groceries", "Maple Street Market", 17840, "Weekly shop"),
    tx("2026-11-03", "expense", "Transport", "Metro Transit", 6500, "Monthly pass"),
    tx("2026-11-04", "expense", "Dining Out", "Noodle House", 4520, "Dinner with friends"),
    tx("2026-11-05", "expense", "Groceries", "Green Basket Co-op", 12460, "Weekly shop"),
    tx("2026-11-06", "expense", "Utilities", "City Power & Light", 13200, "Electric bill"),
    tx("2026-11-08", "expense", "Kids & School", "Lincoln Elementary", 9500, "Field trip fee"),
    tx("2026-11-09", "expense", "Groceries", "Maple Street Market", 15230, "Weekly shop"),
    tx("2026-11-10", "income", "Paycheck", "Harbor Foods — payroll", 270000, "Biweekly pay, Nov 10"),
    tx("2026-11-10", "expense", "Utilities", "Northline Fiber", 7900, "Internet"),
    tx("2026-11-11", "expense", "Health", "Riverside Pharmacy", 2850, "Vitamins + cold meds"),
    tx("2026-11-12", "expense", "Transport", "Shell — Route 9", 5120, "Gas"),
    tx("2026-11-13", "expense", "Dining Out", "Corner Bakery", 1980, "Breakfast pastries"),
    tx("2026-11-14", "expense", "Groceries", "Green Basket Co-op", 13980, "Weekly shop"),
    tx("2026-11-15", "expense", "Entertainment", "Riverside Cinema", 3420, "Movie night"),
    tx("2026-11-16", "expense", "Clothing", "Thread & Pine", 7200, "Winter coats for the kids"),
    tx("2026-11-17", "expense", "Groceries", "Maple Street Market", 14650, "Weekly shop"),
    tx("2026-11-18", "expense", "Home & Garden", "Hardware Depot", 5960, "Winterizing supplies"),
    tx("2026-11-19", "expense", "Utilities", "City Water", 6400, "Water bill"),
    tx("2026-11-20", "expense", "Dining Out", "Taco Barn", 3340, "Takeout Friday"),
    tx("2026-11-21", "expense", "Groceries", "Green Basket Co-op", 15820, "Thanksgiving prep"),
    tx("2026-11-22", "expense", "Gifts & Giving", "Book Nook", 4200, "Holiday gifts, early start"),
    tx("2026-11-23", "expense", "Transport", "Shell — Route 9", 4890, "Gas"),
    tx("2026-11-24", "income", "Paycheck", "Harbor Foods — payroll", 270000, "Biweekly pay, Nov 24"),
    tx("2026-11-24", "expense", "Groceries", "Maple Street Market", 16480, "Weekly shop"),
    tx("2026-11-25", "expense", "Entertainment", "Streamline+", 1499, "Monthly streaming"),
    tx("2026-11-26", "expense", "Personal", "Clip Joint Barbers", 3600, "Haircut"),
    tx("2026-11-26", "expense", "Pets", "Pet Pantry", 4750, "Food for Biscuit"),
  ];
  return rows;
}

export function sampleGoals() {
  return [
    { id: uid(), name: "Emergency fund", targetCents: 600000, savedCents: 415000, note: "Three months of essentials, for peace of mind." },
    { id: uid(), name: "Summer trip to the coast", targetCents: 240000, savedCents: 90000, note: "A week by the sea in July — cabin booked, fares to go." },
    { id: uid(), name: "Next family car", targetCents: 1200000, savedCents: 320000, note: "Replacing the old sedan before next winter." },
  ];
}

export function sampleState() {
  return {
    version: 1,
    transactions: sampleTransactions(),
    budgets: { ...DEFAULT_BUDGETS },
    goals: sampleGoals(),
    seededAt: new Date().toISOString(),
  };
}

/** Load state; seed the sample household on first run. */
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const state = sampleState();
      saveState(state);
      return state;
    }
    const state = JSON.parse(raw);
    if (!state || !Array.isArray(state.transactions)) throw new Error("bad state");
    state.budgets = { ...DEFAULT_BUDGETS, ...(state.budgets || {}) };
    state.goals = Array.isArray(state.goals) ? state.goals : sampleGoals();
    return state;
  } catch {
    const state = sampleState();
    saveState(state);
    return state;
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}

export function resetToSample() {
  const state = sampleState();
  saveState(state);
  return state;
}

// ---------- queries ----------

export function monthOf(txRow) {
  return txRow.date.slice(0, 7);
}

export function listMonths(state) {
  const keys = new Set(state.transactions.map(monthOf));
  return [...keys].sort().reverse();
}

export function monthTransactions(state, monthKey) {
  return state.transactions
    .filter((t) => monthOf(t) === monthKey)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthSummary(state, monthKey) {
  let income = 0;
  let spending = 0;
  for (const t of state.transactions) {
    if (monthOf(t) !== monthKey) continue;
    if (t.type === "income") income += t.amountCents;
    else spending += t.amountCents;
  }
  return { income, spending, balance: income - spending, savingsRate: income > 0 ? (income - spending) / income : 0 };
}

/** Spending per expense category in a month, sorted high to low. */
export function categoryTotals(state, monthKey) {
  const totals = new Map();
  for (const t of state.transactions) {
    if (monthOf(t) !== monthKey || t.type !== "expense") continue;
    totals.set(t.category, (totals.get(t.category) || 0) + t.amountCents);
  }
  return EXPENSE_CATEGORIES.map((c) => ({ name: c.name, color: c.color, spent: totals.get(c.name) || 0 })).sort(
    (a, b) => b.spent - a.spent,
  );
}

/** Last n month keys ending at `endKey`, oldest first. */
export function lastMonths(endKey, n) {
  const [y, m] = endKey.split("-").map(Number);
  const out = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(y, m - 1 - i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}

// ---------- mutations ----------

export function addTransaction(state, fields) {
  const row = {
    id: uid(),
    date: fields.date,
    type: fields.type,
    category: fields.category,
    payee: fields.payee.trim(),
    note: (fields.note || "").trim(),
    amountCents: Math.round(Number(fields.amount) * 100),
  };
  state.transactions.push(row);
  saveState(state);
  return row;
}

export function updateTransaction(state, id, fields) {
  const row = state.transactions.find((t) => t.id === id);
  if (!row) return null;
  row.date = fields.date;
  row.type = fields.type;
  row.category = fields.category;
  row.payee = fields.payee.trim();
  row.note = (fields.note || "").trim();
  row.amountCents = Math.round(Number(fields.amount) * 100);
  saveState(state);
  return row;
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function setBudget(state, category, limitCents) {
  state.budgets[category] = Math.max(0, Math.round(limitCents));
  saveState(state);
}

export function addGoal(state, name, targetCents) {
  const goal = { id: uid(), name: name.trim(), targetCents: Math.round(targetCents), savedCents: 0, note: "" };
  state.goals.push(goal);
  saveState(state);
  return goal;
}

export function addToGoal(state, id, amountCents) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return null;
  goal.savedCents = Math.max(0, goal.savedCents + Math.round(amountCents));
  saveState(state);
  return goal;
}

export function deleteGoal(state, id) {
  state.goals = state.goals.filter((g) => g.id !== id);
  saveState(state);
}

// ---------- import / export ----------

export function toCSV(state) {
  const esc = (v) => `"${String(v).replaceAll('"', '""')}"`;
  const lines = ["date,type,category,payee,amount_usd,note"];
  const sorted = [...state.transactions].sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const t of sorted) {
    lines.push([t.date, t.type, esc(t.category), esc(t.payee), (t.amountCents / 100).toFixed(2), esc(t.note || "")].join(","));
  }
  return lines.join("\n") + "\n";
}

export function toJSON(state) {
  return JSON.stringify(state, null, 2) + "\n";
}

export function fromJSON(text) {
  const parsed = JSON.parse(text);
  if (!parsed || !Array.isArray(parsed.transactions)) throw new Error("Not a Hearth export: no transactions list.");
  const clean = {
    version: 1,
    transactions: parsed.transactions
      .filter((t) => t && typeof t.date === "string" && typeof t.amountCents === "number")
      .map((t) => ({
        id: typeof t.id === "string" ? t.id : uid(),
        date: t.date,
        type: t.type === "income" ? "income" : "expense",
        category: String(t.category || "Other"),
        payee: String(t.payee || ""),
        note: String(t.note || ""),
        amountCents: Math.round(t.amountCents),
      })),
    budgets: { ...DEFAULT_BUDGETS, ...(parsed.budgets || {}) },
    goals: Array.isArray(parsed.goals) ? parsed.goals : sampleGoals(),
    seededAt: new Date().toISOString(),
  };
  return clean;
}
