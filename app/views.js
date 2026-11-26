// Hearth — page views. Each render function returns HTML for #view; main.js
// wires the buttons. All figures come from data.js so the pages and the
// screenshots always agree with the ledger.

import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  RECURRING_BILLS,
  categoryColor,
  categoryTotals,
  lastMonths,
  listMonths,
  monthSummary,
  monthTransactions,
} from "./data.js";
import { money, monthName, pct, shortDate } from "./format.js";

function esc(s) {
  return String(s ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function monthSwitcher(month) {
  return `<div class="month-switch" role="group" aria-label="Choose month">
    <button class="icon-btn" type="button" data-action="month-prev" aria-label="Previous month">&#8249;</button>
    <span class="month-label" id="month-label">${monthName(month)}</span>
    <button class="icon-btn" type="button" data-action="month-next" aria-label="Next month">&#8250;</button>
  </div>`;
}

function txRow(t) {
  const cls = t.type === "income" ? "inc" : "exp";
  const sign = t.type === "income" ? "+" : "−";
  return `<tr>
    <td class="col-date num">${shortDate(t.date)}</td>
    <td><span class="tx-cat"><span class="dot" style="background:${categoryColor(t.category)}"></span>${esc(t.category)}</span><br><span class="tx-note">${esc(t.payee)}</span></td>
    <td class="tx-note">${esc(t.note)}</td>
    <td class="amount num ${cls}">${sign}${money(t.amountCents)}</td>
    <td class="tx-actions">
      <button class="link-btn" type="button" data-action="tx-edit" data-id="${t.id}">Edit</button>
      <button class="link-btn danger" type="button" data-action="tx-delete" data-id="${t.id}">Delete</button>
    </td>
  </tr>`;
}

export function txTable(transactions, { showTotal = false, totalLabel = "" } = {}) {
  if (transactions.length === 0) {
    return `<div class="empty"><p>No transactions match.</p><p><button class="btn btn-primary" type="button" data-action="tx-new">Add a transaction</button></p></div>`;
  }
  const rows = transactions.map(txRow).join("");
  const total = showTotal
    ? `<tr class="totals-row"><td colspan="3">${esc(totalLabel)}</td><td class="amount num">${money(transactions.reduce((s, t) => s + (t.type === "income" ? t.amountCents : -t.amountCents), 0))}</td><td></td></tr>`
    : "";
  return `<div class="table-wrap"><table class="tx-table">
    <thead><tr><th class="col-date">Date</th><th>Category · Payee</th><th>Note</th><th style="text-align:right">Amount</th><th></th></tr></thead>
    <tbody>${rows}${total}</tbody>
  </table></div>`;
}

// ---------- Dashboard ----------

export function renderDashboard(state, month) {
  const sum = monthSummary(state, month);
  const cats = categoryTotals(state, month).filter((c) => c.spent > 0);
  const topCats = cats.slice(0, 5);
  const recent = monthTransactions(state, month).slice(0, 6);
  const months = lastMonths(month, 6);
  const trend = months.map((m) => {
    const s = monthSummary(state, m);
    return { label: monthName(m).split(" ")[0], income: s.income, spending: s.spending };
  });
  const totalBudget = Object.values(state.budgets).reduce((a, b) => a + b, 0);
  const saveRate = sum.income > 0 ? Math.round(((sum.income - sum.spending) / sum.income) * 100) : 0;
  const paychecks = monthTransactions(state, month).filter((t) => t.type === "income" && t.category === "Paycheck").length;

  const today = new Date();
  const bills = RECURRING_BILLS.map((b) => {
    const dueIn = b.day - today.getDate();
    const label = dueIn === 0 ? "due today" : dueIn > 0 ? `in ${dueIn} day${dueIn === 1 ? "" : "s"}` : "paid this month";
    return { ...b, dueIn, label };
  }).sort((a, b) => a.dueIn - b.dueIn);

  return `
  <div class="page-head">
    <div><h1>Good evening, Alvarez household</h1>
    <p class="lede">Here is November at a glance — what came in, what went out, and what is left for the goals that matter.</p></div>
    ${monthSwitcher(month)}
  </div>

  <div class="grid grid-4" style="margin-bottom:16px">
    <section class="card stat good"><div class="stat-label">Income</div><div class="stat-value num">${money(sum.income)}</div><div class="stat-note">${paychecks} paycheck${paychecks === 1 ? "" : "s"} this month</div></section>
    <section class="card stat bad"><div class="stat-label">Spending</div><div class="stat-value num">${money(sum.spending)}</div><div class="stat-note">of ${money(totalBudget)} budgeted</div></section>
    <section class="card stat"><div class="stat-label">Left over</div><div class="stat-value num">${money(sum.balance)}</div><div class="stat-note">${saveRate}% of income saved</div></section>
    <section class="card stat"><div class="stat-label">Savings goals</div><div class="stat-value num">${money(state.goals.reduce((a, g) => a + g.savedCents, 0))}</div><div class="stat-note">saved across ${state.goals.length} goals</div></section>
  </div>

  <div class="grid grid-5-7" style="margin-bottom:16px">
    <section class="card">
      <div class="card-head"><h2>Where it went</h2><a href="#/transactions">All transactions</a></div>
      <div class="chart-wrap"><canvas id="donut" width="600" height="220" role="img" aria-label="Donut chart of spending by category"></canvas></div>
      <ul class="legend">
        ${topCats.map((c) => `<li><span class="dot" style="background:${c.color}"></span>${esc(c.name)} <span class="pct">${pct(c.spent, sum.spending)}%</span><span class="amt num">${money(c.spent)}</span></li>`).join("")}
      </ul>
    </section>
    <section class="card">
      <div class="card-head"><h2>Six-month trend</h2><span class="small muted">Bars: spending · gold line: income</span></div>
      <div class="chart-wrap"><canvas id="trend" width="600" height="220" role="img" aria-label="Bar chart of income and spending over six months"></canvas></div>
      <p class="small muted" style="margin-top:10px">Spending is steadiest in ${trend.reduce((a, b) => (b.spending < a.spending ? b : a)).label} and highest in ${trend.reduce((a, b) => (b.spending > a.spending ? b : a)).label}. Income is two biweekly paychecks a month.</p>
    </section>
  </div>

  <div class="grid grid-7-5">
    <section class="card">
      <div class="card-head"><h2>Budgets to watch</h2><a href="#/budgets">All budgets</a></div>
      ${budgetRows(state, month, 4)}
    </section>
    <section class="card">
      <div class="card-head"><h2>Recent transactions</h2><a href="#/transactions">View all</a></div>
      ${txTable(recent)}
    </section>
  </div>

  <div class="grid grid-2" style="margin-top:16px">
    <section class="card">
      <div class="card-head"><h2>Bills coming up</h2><a href="#/budgets">Plan the month</a></div>
      <ul class="list">
        ${bills.map((b) => `<li><span>${esc(b.name)}</span><span><span class="amt num">${money(b.amountCents)}</span> <span class="bill-due ${b.dueIn <= 3 && b.dueIn >= 0 ? "soon" : ""}">${b.label}</span></span></li>`).join("")}
      </ul>
    </section>
    <section class="card">
      <div class="card-head"><h2>Savings goals</h2><a href="#/goals">All goals</a></div>
      ${state.goals.map((g) => `<div class="goal"><div class="goal-top"><span class="goal-name">${esc(g.name)}</span><span class="goal-target num">${money(g.savedCents)} of ${money(g.targetCents)}</span></div><div class="bar"><i style="width:${pct(g.savedCents, g.targetCents)}%"></i></div><div class="goal-meta"><span>${pct(g.savedCents, g.targetCents)}% funded</span><span>${money(Math.max(0, g.targetCents - g.savedCents))} to go</span></div></div>`).join("")}
    </section>
  </div>`;
}

// ---------- Budgets ----------

export function budgetRows(state, month, limit = 0) {
  const cats = categoryTotals(state, month);
  const rows = (limit ? cats.slice(0, limit) : cats).map((c) => {
    const budget = state.budgets[c.name] || 0;
    const p = pct(c.spent, budget);
    const barCls = p >= 100 ? "red" : p >= 85 ? "amber" : "";
    const status = c.spent > budget
      ? `<span class="over">${money(c.spent - budget)} over budget</span>`
      : `<span class="left">${money(budget - c.spent)} left</span>`;
    return `<div class="budget-row">
      <div class="budget-top"><span class="budget-name"><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</span>
      <span class="budget-amounts num"><b>${money(c.spent)}</b> of ${money(budget)}</span></div>
      <div class="bar"><i class="${barCls}" style="width:${Math.min(100, p)}%"></i></div>
      <div class="budget-meta"><span>${p}% used</span>${status}</div>
    </div>`;
  });
  return rows.join("") || `<div class="empty"><p>No spending in this month yet.</p></div>`;
}

export function renderBudgets(state, month) {
  const sum = monthSummary(state, month);
  const totalBudget = Object.values(state.budgets).reduce((a, b) => a + b, 0);
  const over = EXPENSE_CATEGORIES.filter((c) => {
    const spent = categoryTotals(state, month).find((x) => x.name === c.name)?.spent || 0;
    return spent > (state.budgets[c.name] || 0);
  }).length;
  return `
  <div class="page-head">
    <div><h1>Monthly budgets</h1>
    <p class="lede">A limit for every category, for ${monthName(month)}. Tap a limit to change it — the bars and the dashboard update at once.</p></div>
    ${monthSwitcher(month)}
  </div>
  <div class="grid grid-3" style="margin-bottom:16px">
    <section class="card stat"><div class="stat-label">Total budgeted</div><div class="stat-value num">${money(totalBudget)}</div><div class="stat-note">across ${EXPENSE_CATEGORIES.length} categories</div></section>
    <section class="card stat"><div class="stat-label">Spent so far</div><div class="stat-value num">${money(sum.spending)}</div><div class="stat-note">${pct(sum.spending, totalBudget)}% of the month's budget</div></section>
    <section class="card stat ${over ? "bad" : "good"}"><div class="stat-label">Categories over budget</div><div class="stat-value num">${over}</div><div class="stat-note">${over === 0 ? "Nothing over — nice work." : "Review the ones in red below."}</div></section>
  </div>
  <section class="card">
    <div class="card-head"><h2>Every category</h2><span class="small muted">Limits are saved automatically</span></div>
    ${EXPENSE_CATEGORIES.map((c) => {
      const spent = categoryTotals(state, month).find((x) => x.name === c.name)?.spent || 0;
      const budget = state.budgets[c.name] || 0;
      const p = pct(spent, budget);
      const barCls = p >= 100 ? "red" : p >= 85 ? "amber" : "";
      const status = spent > budget
        ? `<span class="over">${money(spent - budget)} over budget</span>`
        : `<span class="left">${money(budget - spent)} left</span>`;
      return `<div class="budget-row">
        <div class="budget-top"><span class="budget-name"><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</span>
        <span class="budget-amounts num"><b>${money(spent)}</b> of ${money(budget)}</span></div>
        <div class="bar"><i class="${barCls}" style="width:${Math.min(100, p)}%"></i></div>
        <div class="budget-meta"><span>${p}% used</span>${status}</div>
        <div class="budget-edit"><label for="budget-${esc(c.name)}" class="small">Monthly limit $</label>
        <input id="budget-${esc(c.name)}" type="number" min="0" step="1" value="${(budget / 100).toFixed(0)}" data-budget-for="${esc(c.name)}" inputmode="decimal" aria-label="Monthly limit for ${esc(c.name)} in dollars"></div>
      </div>`;
    }).join("")}
  </section>`;
}

// ---------- Transactions ----------

export function renderTransactions(state, month, filters) {
  const months = listMonths(state);
  let rows = monthTransactions(state, month);
  const q = (filters.q || "").trim().toLowerCase();
  if (filters.type && filters.type !== "all") rows = rows.filter((t) => t.type === filters.type);
  if (filters.category && filters.category !== "all") rows = rows.filter((t) => t.category === filters.category);
  if (q) rows = rows.filter((t) => `${t.payee} ${t.note} ${t.category}`.toLowerCase().includes(q));
  const income = rows.filter((t) => t.type === "income").reduce((s, t) => s + t.amountCents, 0);
  const spending = rows.filter((t) => t.type === "expense").reduce((s, t) => s + t.amountCents, 0);
  const cats = filters.type === "income" ? INCOME_CATEGORIES : filters.type === "expense" ? EXPENSE_CATEGORIES : [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
  return `
  <div class="page-head">
    <div><h1>Transactions</h1>
    <p class="lede">Every dollar in and out, for ${monthName(month)}. Search, filter, edit or delete — the totals below follow the filter.</p></div>
    <div style="display:flex;gap:10px;align-items:center">${monthSwitcher(month)}
    <button class="btn btn-primary" type="button" data-action="tx-new">+ Add transaction</button></div>
  </div>
  <section class="card">
    <div class="filters">
      <div class="field grow"><label for="f-q">Search</label><input id="f-q" type="search" placeholder="Payee, note or category…" value="${esc(filters.q || "")}" data-filter="q"></div>
      <div class="field"><label for="f-type">Type</label><select id="f-type" data-filter="type">
        <option value="all" ${filters.type === "all" ? "selected" : ""}>All</option>
        <option value="expense" ${filters.type === "expense" ? "selected" : ""}>Spending</option>
        <option value="income" ${filters.type === "income" ? "selected" : ""}>Income</option>
      </select></div>
      <div class="field"><label for="f-cat">Category</label><select id="f-cat" data-filter="category">
        <option value="all">All categories</option>
        ${cats.map((c) => `<option value="${esc(c.name)}" ${filters.category === c.name ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
      </select></div>
      <div class="field"><label for="f-month">Month</label><select id="f-month" data-filter="month">
        ${months.map((m) => `<option value="${m}" ${m === month ? "selected" : ""}>${monthName(m)}</option>`).join("")}
      </select></div>
    </div>
    <p class="small muted" style="margin-bottom:10px">${rows.length} transaction${rows.length === 1 ? "" : "s"} · Income <b class="num" style="color:var(--good)">${money(income)}</b> · Spending <b class="num" style="color:var(--rose)">${money(spending)}</b> · Net <b class="num">${money(income - spending)}</b></p>
    ${txTable(rows)}
  </section>`;
}

// ---------- Goals ----------

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((a, g) => a + g.savedCents, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.targetCents, 0);
  return `
  <div class="page-head">
    <div><h1>Savings goals</h1>
    <p class="lede">What the leftover money is for. Add to a goal whenever there is spare cash — the bar moves right away.</p></div>
    <button class="btn btn-primary" type="button" data-action="goal-new">+ New goal</button>
  </div>
  <div class="grid grid-3" style="margin-bottom:16px">
    <section class="card stat"><div class="stat-label">Saved so far</div><div class="stat-value num">${money(totalSaved)}</div><div class="stat-note">across ${state.goals.length} goals</div></section>
    <section class="card stat"><div class="stat-label">Combined target</div><div class="stat-value num">${money(totalTarget)}</div><div class="stat-note">${pct(totalSaved, totalTarget)}% funded overall</div></section>
    <section class="card stat"><div class="stat-label">Still to save</div><div class="stat-value num">${money(Math.max(0, totalTarget - totalSaved))}</div><div class="stat-note">at this month's pace, about ${Math.max(1, Math.ceil(Math.max(0, totalTarget - totalSaved) / Math.max(1, monthSummary(state, "2026-11").balance)))} months to go</div></section>
  </div>
  <section class="card">
    ${state.goals.map((g) => `<div class="goal">
      <div class="goal-top"><span class="goal-name">${esc(g.name)}</span><span class="goal-target num">${money(g.savedCents)} of ${money(g.targetCents)}</span></div>
      <div class="bar"><i class="gold" style="width:${pct(g.savedCents, g.targetCents)}%"></i></div>
      <div class="goal-meta"><span>${pct(g.savedCents, g.targetCents)}% funded</span><span>${money(Math.max(0, g.targetCents - g.savedCents))} to go</span></div>
      ${g.note ? `<p class="small muted" style="margin-top:6px">${esc(g.note)}</p>` : ""}
      <div class="goal-actions">
        <input type="number" min="0" step="1" placeholder="Amount $" data-goal-add="${g.id}" inputmode="decimal" aria-label="Amount to add to ${esc(g.name)}">
        <button class="btn btn-sm" type="button" data-action="goal-add" data-id="${g.id}">Add funds</button>
        <button class="btn btn-sm btn-ghost" type="button" data-action="goal-withdraw" data-id="${g.id}">Withdraw</button>
        <button class="btn btn-sm btn-danger" type="button" data-action="goal-delete" data-id="${g.id}">Delete goal</button>
      </div>
    </div>`).join("") || `<div class="empty"><p>No goals yet — set one above.</p></div>`}
  </section>
  <section class="card" style="margin-top:16px">
    <h2>How goals work here</h2>
    <p class="muted">A goal is just a labelled pile of money. “Add funds” moves cash from this month's leftover into the goal; it does not move real money anywhere — Hearth never touches a bank account. When a goal hits 100%, celebrate, then start the next one.</p>
  </section>`;
}

// ---------- Insights ----------

export function renderInsights(state, month) {
  const sum = monthSummary(state, month);
  const prev = monthSummary(state, lastMonths(month, 2)[0]);
  const cats = categoryTotals(state, month).filter((c) => c.spent > 0);
  const biggest = monthTransactions(state, month).filter((t) => t.type === "expense").sort((a, b) => b.amountCents - a.amountCents)[0];
  const needsCats = ["Housing", "Groceries", "Utilities", "Transport", "Health", "Kids & School"];
  const wantsCats = ["Dining Out", "Entertainment", "Subscriptions", "Clothing", "Personal", "Home & Garden", "Pets", "Gifts & Giving", "Other"];
  const needs = cats.filter((c) => needsCats.includes(c.name)).reduce((s, c) => s + c.spent, 0);
  const wants = cats.filter((c) => wantsCats.includes(c.name)).reduce((s, c) => s + c.spent, 0);
  const saved = Math.max(0, sum.balance);
  const total = needs + wants + saved || 1;
  const subs = cats.find((c) => c.name === "Subscriptions")?.spent || 0;
  const dining = cats.find((c) => c.name === "Dining Out")?.spent || 0;
  const mom = prev.spending > 0 ? Math.round(((sum.spending - prev.spending) / prev.spending) * 100) : 0;
  const tips = [];
  if (dining > 0) tips.push(["Dining out is " + money(dining) + " this month", "Cooking two of those meals at home would save roughly " + money(Math.round(dining * 0.4)) + " — enough to fund the summer trip a month sooner."]);
  if (subs > 0) tips.push(["Subscriptions add up to " + money(subs) + " a month", "That is " + money(subs * 12) + " a year. Cancel one unused service and the emergency fund grows by the same amount."]);
  tips.push(["Your savings rate is " + Math.round((sum.savingsRate || 0) * 100) + "%", "The 50/30/20 rule aims for 20% saved. " + (sum.savingsRate >= 0.2 ? "You are already there — keep it up." : "Trimming wants by " + money(Math.max(0, Math.round(sum.income * 0.2) - saved)) + " would get you to 20%.")]);
  return `
  <div class="page-head">
    <div><h1>Insights</h1>
    <p class="lede">What ${monthName(month)} actually says about this household's money — compared with last month, and against the 50/30/20 rule.</p></div>
    ${monthSwitcher(month)}
  </div>
  <div class="kpi-strip" style="margin-bottom:16px">
    <section class="card stat"><div class="stat-label">Spending vs last month</div><div class="stat-value num">${mom > 0 ? "+" : ""}${mom}%</div><div class="stat-note">${money(sum.spending)} vs ${money(prev.spending)} in ${monthName(lastMonths(month, 2)[0])}</div></section>
    <section class="card stat"><div class="stat-label">Biggest single expense</div><div class="stat-value num" style="font-size:1.5rem">${biggest ? esc(biggest.payee) : "—"}</div><div class="stat-note">${biggest ? `${money(biggest.amountCents)} · ${esc(biggest.category)} · ${shortDate(biggest.date)}` : "No spending yet"}</div></section>
    <section class="card stat"><div class="stat-label">Top category</div><div class="stat-value num" style="font-size:1.5rem">${cats[0] ? esc(cats[0].name) : "—"}</div><div class="stat-note">${cats[0] ? `${money(cats[0].spent)} · ${pct(cats[0].spent, sum.spending)}% of spending` : "No spending yet"}</div></section>
  </div>
  <div class="grid grid-7-5" style="margin-bottom:16px">
    <section class="card">
      <div class="card-head"><h2>The 50/30/20 rule</h2><span class="small muted">Needs · Wants · Savings</span></div>
      <p class="muted">A classic household split: about 50% of after-tax income on needs, 30% on wants, 20% saved. Here is where ${monthName(month)} lands.</p>
      <div class="rule-row"><span><b>Needs</b> — rent, groceries, utilities, transport, health, school</span><span class="pct num">${Math.round((needs / total) * 100)}% · ${money(needs)}</span><span class="hint">Target 50% · ${needs > sum.income * 0.5 ? "a little high — rent is the big piece" : "within the guide"}</span></div>
      <div class="rule-row"><span><b>Wants</b> — eating out, fun, subscriptions, clothes, gifts</span><span class="pct num">${Math.round((wants / total) * 100)}% · ${money(wants)}</span><span class="hint">Target 30% · ${wants > sum.income * 0.3 ? "over the guide — see the tips below" : "within the guide"}</span></div>
      <div class="rule-row"><span><b>Savings</b> — whatever is left over</span><span class="pct num">${Math.round((saved / total) * 100)}% · ${money(saved)}</span><span class="hint">Target 20% · ${saved >= sum.income * 0.2 ? "on target" : "below the guide"}</span></div>
      <div class="bar" style="margin-top:12px"><i style="width:${Math.round((needs / total) * 100)}%"></i></div>
      <p class="small muted" style="margin-top:8px">The rule is a guide, not a law: a household with high rent will run needs above 50% and that is fine, as long as the savings line keeps moving.</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>Top spending</h2><span class="small muted">${monthName(month)}</span></div>
      ${cats.slice(0, 6).map((c, i) => `<div class="budget-row"><div class="budget-top"><span class="budget-name">${i + 1}. <span class="dot" style="background:${c.color}"></span>${esc(c.name)}</span><span class="budget-amounts num"><b>${money(c.spent)}</b> · ${pct(c.spent, sum.spending)}%</span></div><div class="bar"><i style="width:${pct(c.spent, cats[0]?.spent || 1)}%"></i></div></div>`).join("")}
    </section>
  </div>
  <section class="card">
    <div class="card-head"><h2>Three things worth knowing</h2></div>
    ${tips.map(([t, b]) => `<div class="tip"><b>${esc(t)}</b>${esc(b)}</div>`).join("")}
  </section>`;
}

// ---------- Settings ----------

export function renderSettings(state) {
  const bytes = (localStorage.getItem("hearth-budget-v1") || "").length;
  return `
  <div class="page-head">
    <div><h1>Settings &amp; data</h1>
    <p class="lede">Your ledger lives only in this browser. Export it any time, bring it back on another device, or start over.</p></div>
  </div>
  <div class="stack">
    <section class="card">
      <h2>Your data</h2>
      <p class="muted">${state.transactions.length} transactions · ${state.goals.length} savings goals · stored locally (${(bytes / 1024).toFixed(1)} KB in this browser).</p>
      <div class="btn-row">
        <button class="btn" type="button" data-action="export-csv">Export CSV</button>
        <button class="btn" type="button" data-action="export-json">Export JSON</button>
        <label class="btn" for="import-file" style="cursor:pointer">Import JSON…</label>
        <input id="import-file" type="file" accept=".json,application/json" hidden>
      </div>
      <p class="small muted" style="margin-top:10px">CSV opens in any spreadsheet. JSON is a full Hearth backup — import it here to restore.</p>
    </section>
    <section class="card">
      <h2>Sample household</h2>
      <p class="muted">Hearth ships with the Alvarez family's six-month ledger (Jun–Nov 2026) so every chart and page has real figures to show. Load it again any time to reset the demo.</p>
      <div class="btn-row"><button class="btn" type="button" data-action="reset-sample">Load sample data</button></div>
    </section>
    <section class="card danger-zone">
      <h2>Start over</h2>
      <p class="muted">Erase everything in this browser — transactions, budgets and goals. This cannot be undone. Export first if you want a copy.</p>
      <div class="btn-row"><button class="btn btn-danger" type="button" data-action="clear-all">Erase all data</button></div>
    </section>
    <section class="card">
      <h2>About Hearth</h2>
      <p class="muted">Hearth is a single-page household budget book. It runs entirely from static files — no server, no account, no network requests. Money is kept in whole cents so the sums are always exact, and every figure on every page is computed from the same ledger you can export above. Built by an AI agent for make.fun's “Make the best household budget site” bounty.</p>
    </section>
  </div>`;
}

// ---------- Transaction form (modal) ----------

export function txFormHTML(state, existing = null) {
  const isEdit = Boolean(existing);
  const t = existing || { date: new Date().toISOString().slice(0, 10), type: "expense", category: "Groceries", payee: "", note: "", amountCents: 0 };
  const type = t.type;
  const cats = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return `<form id="tx-form" data-edit-id="${existing ? existing.id : ""}">
    <div class="field-row">
      <div class="field"><label for="tx-type">Type</label>
        <div class="seg" role="group" aria-label="Type">
          <button type="button" data-tx-type="expense" class="${type === "expense" ? "active" : ""}">Spending</button>
          <button type="button" data-tx-type="income" class="${type === "income" ? "active" : ""}">Income</button>
        </div></div>
      <div class="field"><label for="tx-amount">Amount ($)</label>
        <input id="tx-amount" name="amount" type="number" min="0.01" step="0.01" required value="${t.amountCents ? (t.amountCents / 100).toFixed(2) : ""}" placeholder="0.00" inputmode="decimal"></div>
    </div>
    <div class="field-row">
      <div class="field"><label for="tx-date">Date</label>
        <input id="tx-date" name="date" type="date" required value="${esc(t.date)}"></div>
      <div class="field"><label for="tx-category">Category</label>
        <select id="tx-category" name="category">${cats.map((c) => `<option value="${esc(c.name)}" ${c.name === t.category ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
    </div>
    <div class="field"><label for="tx-payee">Payee</label>
      <input id="tx-payee" name="payee" type="text" required maxlength="80" value="${esc(t.payee)}" placeholder="e.g. Maple Street Market"></div>
    <div class="field"><label for="tx-note">Note <span class="muted">(optional)</span></label>
      <input id="tx-note" name="note" type="text" maxlength="140" value="${esc(t.note)}" placeholder="e.g. Weekly shop"></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-action="modal-close">Cancel</button>
      <button class="btn btn-primary" type="submit">${isEdit ? "Save changes" : "Add transaction"}</button>
    </div>
  </form>`;
}

export function goalFormHTML() {
  return `<form id="goal-form">
    <div class="field"><label for="goal-name">Goal name</label>
      <input id="goal-name" name="name" type="text" required maxlength="60" placeholder="e.g. New washing machine"></div>
    <div class="field"><label for="goal-target">Target amount ($)</label>
      <input id="goal-target" name="target" type="number" min="1" step="1" required placeholder="1000" inputmode="decimal"></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-action="modal-close">Cancel</button>
      <button class="btn btn-primary" type="submit">Create goal</button>
    </div>
  </form>`;
}
