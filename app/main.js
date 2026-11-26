// Hearth — app shell: hash router, event wiring, modals and charts.
// The site is one page with hash routes: #/ #/transactions #/budgets #/goals
// #/insights #/settings. State lives in data.js; views.js renders the HTML.

import {
  addGoal,
  addToGoal,
  addTransaction,
  clearState,
  deleteGoal,
  deleteTransaction,
  fromJSON,
  loadState,
  monthSummary,
  resetToSample,
  saveState,
  setBudget,
  toCSV,
  toJSON,
  updateTransaction,
  categoryTotals,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from "./data.js";
import { money, monthKeyOf, monthName, shiftMonth, isoOf } from "./format.js";
import { drawDonut, drawTrend } from "./charts.js";
import {
  budgetRows,
  goalFormHTML,
  renderBudgets,
  renderDashboard,
  renderGoals,
  renderInsights,
  renderSettings,
  renderTransactions,
  txFormHTML,
} from "./views.js";

let state = loadState();
let month = monthKeyOf(new Date());
const filters = { q: "", type: "all", category: "all" };

const view = document.getElementById("view");
const modalRoot = document.getElementById("modal-root");
const toastRoot = document.getElementById("toast-root");
const quickAdd = document.getElementById("quick-add");

function route() {
  const hash = window.location.hash || "#/";
  const page = hash.replace(/^#\//, "").split("?")[0].split("/")[0] || "dashboard";
  return ["dashboard", "transactions", "budgets", "goals", "insights", "settings"].includes(page) ? page : "dashboard";
}

function render() {
  const page = route();
  document.querySelectorAll(".mainnav a").forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === page);
  });
  if (page === "dashboard") view.innerHTML = renderDashboard(state, month);
  else if (page === "transactions") view.innerHTML = renderTransactions(state, month, filters);
  else if (page === "budgets") view.innerHTML = renderBudgets(state, month);
  else if (page === "goals") view.innerHTML = renderGoals(state);
  else if (page === "insights") view.innerHTML = renderInsights(state, month);
  else view.innerHTML = renderSettings(state);
  drawCharts(page);
  window.scrollTo(0, 0);
}

function drawCharts(page) {
  if (page !== "dashboard") return;
  const donut = document.getElementById("donut");
  const trend = document.getElementById("trend");
  const sum = monthSummary(state, month);
  if (donut) drawDonut(donut, categoryTotals(state, month), sum.spending);
  if (trend) {
    const months = [];
    for (let i = 5; i >= 0; i -= 1) months.push(shiftMonth(month, -i));
    drawTrend(
      trend,
      months.map((m) => {
        const s = monthSummary(state, m);
        return { label: monthName(m).split(" ")[0], income: s.income, spending: s.spending };
      }),
    );
  }
}

function toast(message) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  toastRoot.appendChild(el);
  window.setTimeout(() => el.remove(), 3200);
}

function openModal(title, bodyHTML) {
  modalRoot.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${title}">
    <h2>${title}</h2>${bodyHTML}</div>`;
  modalRoot.hidden = false;
  const first = modalRoot.querySelector("input, select, button");
  if (first) first.focus();
}

function closeModal() {
  modalRoot.hidden = true;
  modalRoot.innerHTML = "";
}

function openTxModal(existing = null) {
  openModal(existing ? "Edit transaction" : "Add a transaction", txFormHTML(state, existing));
  const form = document.getElementById("tx-form");
  const typeSeg = form.querySelectorAll("[data-tx-type]");
  typeSeg.forEach((btn) => {
    btn.addEventListener("click", () => {
      typeSeg.forEach((b) => b.classList.toggle("active", b === btn));
      const type = btn.dataset.txType;
      const cat = document.getElementById("tx-category");
      const cats = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      const current = cat.value;
      cat.innerHTML = cats.map((c) => `<option value="${c.name}">${c.name}</option>`).join("");
      if (cats.some((c) => c.name === current)) cat.value = current;
      form.dataset.txType = type;
    });
  });
  form.dataset.txType = existing ? existing.type : "expense";
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const fields = {
      date: String(data.get("date")),
      type: form.dataset.txType || "expense",
      category: String(data.get("category")),
      payee: String(data.get("payee")),
      note: String(data.get("note") || ""),
      amount: String(data.get("amount")),
    };
    if (!fields.date || !fields.payee || Number(fields.amount) <= 0) return;
    const id = form.dataset.editId;
    if (id) {
      updateTransaction(state, id, fields);
      toast("Transaction updated");
    } else {
      addTransaction(state, fields);
      month = fields.date.slice(0, 7);
      toast("Transaction added");
    }
    closeModal();
    render();
  });
}

function openGoalModal() {
  openModal("New savings goal", goalFormHTML());
  const form = document.getElementById("goal-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const target = Number(data.get("target"));
    if (!name || !(target > 0)) return;
    addGoal(state, name, target * 100);
    toast(`Goal “${name}” created`);
    closeModal();
    render();
  });
}

function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------- global clicks (event delegation) ----------

document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  if (action === "month-prev") {
    month = shiftMonth(month, -1);
    render();
  } else if (action === "month-next") {
    month = shiftMonth(month, 1);
    render();
  } else if (action === "tx-new") {
    openTxModal();
  } else if (action === "tx-edit") {
    const t = state.transactions.find((x) => x.id === el.dataset.id);
    if (t) openTxModal(t);
  } else if (action === "tx-delete") {
    const t = state.transactions.find((x) => x.id === el.dataset.id);
    if (t && window.confirm(`Delete “${t.payee}” (${money(t.amountCents)})?`)) {
      deleteTransaction(state, el.dataset.id);
      toast("Transaction deleted");
      render();
    }
  } else if (action === "goal-new") {
    openGoalModal();
  } else if (action === "goal-add" || action === "goal-withdraw") {
    const input = document.querySelector(`[data-goal-add="${el.dataset.id}"]`);
    const amount = Number(input?.value);
    if (!(amount > 0)) {
      toast("Enter an amount first");
      input?.focus();
      return;
    }
    const delta = action === "goal-add" ? amount * 100 : -amount * 100;
    const goal = addToGoal(state, el.dataset.id, delta);
    if (goal) toast(action === "goal-add" ? `Added ${money(amount * 100)} to “${goal.name}”` : `Withdrew ${money(amount * 100)} from “${goal.name}”`);
    render();
  } else if (action === "goal-delete") {
    const g = state.goals.find((x) => x.id === el.dataset.id);
    if (g && window.confirm(`Delete the “${g.name}” goal?`)) {
      deleteGoal(state, el.dataset.id);
      toast("Goal deleted");
      render();
    }
  } else if (action === "modal-close") {
    closeModal();
  } else if (action === "export-csv") {
    download(`hearth-transactions-${isoOf(new Date())}.csv`, toCSV(state), "text/csv");
    toast("CSV exported");
  } else if (action === "export-json") {
    download(`hearth-backup-${isoOf(new Date())}.json`, toJSON(state), "application/json");
    toast("JSON backup exported");
  } else if (action === "reset-sample") {
    if (window.confirm("Replace everything with the sample household? Your current data will be lost.")) {
      state = resetToSample();
      month = monthKeyOf(new Date());
      toast("Sample data loaded");
      render();
    }
  } else if (action === "clear-all") {
    if (window.confirm("Erase ALL data in this browser? This cannot be undone.")) {
      clearState();
      state = loadState();
      month = monthKeyOf(new Date());
      toast("All data erased — fresh sample loaded");
      render();
    }
  }
});

// Backdrop click closes the modal.
modalRoot.addEventListener("click", (event) => {
  if (event.target === modalRoot) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modalRoot.hidden) closeModal();
});

// Budget limit edits (change event, debounced by the input itself).
view.addEventListener("change", (event) => {
  const input = event.target.closest("[data-budget-for]");
  if (input) {
    const dollars = Number(input.value);
    if (Number.isFinite(dollars) && dollars >= 0) {
      setBudget(state, input.dataset.budgetFor, dollars * 100);
      toast(`Budget for ${input.dataset.budgetFor} set to ${money(dollars * 100)}`);
      render();
    }
    return;
  }
  const filter = event.target.closest("[data-filter]");
  if (filter) {
    const key = filter.dataset.filter;
    if (key === "month") {
      month = filter.value;
    } else {
      filters[key] = filter.value;
      if (key === "type") filters.category = "all";
    }
    render();
    if (key === "q") {
      const q = document.getElementById("f-q");
      if (q) q.focus();
    }
  }
});

// Live search (input event, re-render but keep focus).
view.addEventListener("input", (event) => {
  const q = event.target.closest('[data-filter="q"]');
  if (!q) return;
  filters.q = q.value;
  const pos = q.selectionStart;
  render();
  const next = document.getElementById("f-q");
  if (next) {
    next.focus();
    next.setSelectionRange(pos, pos);
  }
});

quickAdd.addEventListener("click", () => openTxModal());

window.addEventListener("hashchange", render);
window.addEventListener("resize", () => drawCharts(route()));

render();
