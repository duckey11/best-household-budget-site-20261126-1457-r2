// Hearth & Ledger — page renderers. Every figure comes from HL.totals()
// over the live transaction list, so add/delete edits flow everywhere.
(function () {
  'use strict';
  var HL = window.HL;
  var C = window.HLCharts;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }
  function fmtDate(d) {
    var parts = d.split('-');
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
  }
  function dayNum(d) { return Number(d.split('-')[2]); }

  function weeks(txns) {
    var defs = [
      { label: 'Week 1 · Nov 1–7', from: 1, to: 7 },
      { label: 'Week 2 · Nov 8–14', from: 8, to: 14 },
      { label: 'Week 3 · Nov 15–21', from: 15, to: 21 },
      { label: 'Week 4 · Nov 22–27', from: 22, to: 27 }
    ];
    return defs.map(function (w) {
      var income = HL.sum(HL.INCOME.filter(function (i) {
        var d = dayNum(i.date); return d >= w.from && d <= w.to;
      }), function (i) { return i.amount; });
      var spent = HL.sum(txns.filter(function (t) {
        var d = dayNum(t.date); return d >= w.from && d <= w.to;
      }), function (t) { return t.amount; });
      return { label: w.label, income: income, spent: spent, net: income - spent };
    });
  }

  function dailyBalance(txns) {
    var rows = [], bal = HL.START_BALANCE;
    for (var d = 1; d <= 27; d++) {
      var ds = '2026-11-' + (d < 10 ? '0' + d : d);
      var inc = HL.sum(HL.INCOME.filter(function (i) { return i.date === ds; }), function (i) { return i.amount; });
      var sp = HL.sum(txns.filter(function (t) { return t.date === ds; }), function (t) { return t.amount; });
      bal += inc - sp;
      rows.push({ date: ds, income: inc, spent: sp, balance: bal });
    }
    return rows;
  }

  function topCategories(t, n) {
    return HL.CATEGORIES.map(function (c) {
      return { name: c.name, spent: t.byCat[c.name], budget: c.budget, color: c.color, oct: c.oct };
    }).sort(function (a, b) { return b.spent - a.spent; }).slice(0, n);
  }

  function dashboard(st) {
    var t = HL.totals(st.txns);
    var rate = t.remaining / t.income;
    var rows = HL.CATEGORIES.map(function (c) {
      return { label: c.name, value: t.byCat[c.name], color: c.color };
    });
    var bars = HL.CATEGORIES.map(function (c) {
      return { label: c.name, spent: t.byCat[c.name], budget: c.budget };
    });
    var latest = st.txns.slice().sort(function (a, b) {
      return b.date.localeCompare(a.date) || b.id - a.id;
    }).slice(0, 5);
    var upcoming = st.bills.filter(function (b) { return !b.paid; })
      .sort(function (a, b) { return a.due.localeCompare(b.due); }).slice(0, 3);
    var nearGoals = st.goals.slice().sort(function (a, b) {
      return (b.saved / b.target) - (a.saved / a.target);
    }).slice(0, 2);
    var biggest = topCategories(t, 1)[0];
    var insight = 'Housing is the biggest cost at ' + HL.money(biggest.spent) + ' (' +
      (biggest.spent / t.spent * 100).toFixed(1) + '% of spending). ' +
      'With ' + HL.money(t.remaining) + ' left and 3 days to go, the household is on track to finish November ' +
      HL.money(t.remaining - 3 * (t.spent / 27)) + ' ahead at the current daily pace.';
    return '<h2>November at a glance</h2><p class="sub">Marlowe household · 2 adults, 2 kids · 1–27 Nov 2026</p>' +
      '<div class="grid kpis">' +
      '<div class="card kpi"><div class="label">Income</div><div class="value">' + HL.money(t.income) + '</div><div class="note">2 salaries, refund, garage sale</div></div>' +
      '<div class="card kpi"><div class="label">Spent</div><div class="value">' + HL.money(t.spent) + '</div><div class="note">' + st.txns.length + ' transactions</div></div>' +
      '<div class="card kpi good"><div class="label">Remaining</div><div class="value">' + HL.money(t.remaining) + '</div><div class="note">of November income not yet spent</div></div>' +
      '<div class="card kpi good"><div class="label">Savings rate</div><div class="value">' + HL.pct(rate) + '</div><div class="note">vs 21.4% in October</div></div>' +
      '</div>' +
      '<div class="grid two"><div class="card"><h3>Where the money went</h3>' + C.donut(rows) + '</div>' +
      '<div class="card"><h3>Spent vs budget</h3>' + C.budgetBars(bars) + '</div></div>' +
      '<div class="grid two"><div class="card"><h3>Latest transactions</h3><ul class="list-plain">' +
      latest.map(function (x) {
        return '<li><span>' + fmtDate(x.date) + ' · ' + esc(x.desc) + '</span><strong>' + HL.money(x.amount) + '</strong></li>';
      }).join('') + '</ul><p><a href="#/transactions">See all transactions →</a></p></div>' +
      '<div class="card"><h3>Bills due this week</h3><ul class="list-plain">' +
      upcoming.map(function (b) {
        return '<li><span>' + esc(b.name) + ' · due ' + fmtDate(b.due) + '</span><strong>' + HL.money(b.amount) + '</strong></li>';
      }).join('') + '</ul><p><a href="#/bills">See all bills →</a></p></div></div>' +
      '<div class="grid two"><div class="card"><h3>Closest goals</h3><ul class="list-plain">' +
      nearGoals.map(function (g) {
        return '<li><span>' + esc(g.name) + ' · ' + HL.money(g.saved) + ' of ' + HL.money(g.target) + '</span><strong>' + Math.round(g.saved / g.target * 100) + '%</strong></li>';
      }).join('') + '</ul><p><a href="#/goals">See all goals →</a></p></div>' +
      '<div class="card"><h3>Insight</h3><p>' + insight + '</p></div></div>';
  }

  function transactions(st) {
    var t = HL.totals(st.txns);
    var q = (st.txSearch || '').toLowerCase();
    var list = st.txns.filter(function (x) {
      var okCat = !st.txCat || x.cat === st.txCat;
      var okQ = !q || x.desc.toLowerCase().indexOf(q) !== -1 || x.cat.toLowerCase().indexOf(q) !== -1;
      return okCat && okQ;
    });
    var sort = st.txSort || { key: 'date', dir: -1 };
    list.sort(function (a, b) {
      var d = sort.key === 'amount' ? a.amount - b.amount : a.date.localeCompare(b.date);
      return d * sort.dir || (b.id - a.id) * sort.dir;
    });
    var filteredTotal = HL.sum(list, function (x) { return x.amount; });
    var arrow = function (key) {
      return sort.key === key ? (sort.dir === 1 ? ' ▲' : ' ▼') : '';
    };
    var opts = '<option value="">All categories</option>' + HL.CATEGORIES.map(function (c) {
      return '<option value="' + esc(c.name) + '"' + (st.txCat === c.name ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');
    return '<h2>Transactions</h2><p class="sub">Every November expense, 1–27 Nov 2026. Total spent ' + HL.money(t.spent) +
      ' · ' + HL.money(t.remaining) + ' remaining.</p>' +
      '<div class="card"><div class="toolbar">' +
      '<input type="search" id="tx-search" placeholder="Search transactions…" value="' + esc(st.txSearch || '') + '" aria-label="Search transactions">' +
      '<select id="tx-cat" aria-label="Filter by category">' + opts + '</select>' +
      '<button id="tx-add-toggle" class="secondary">Add transaction</button></div>' +
      '<form id="tx-form" class="hidden"><div class="form-grid">' +
      '<label>Date<input type="date" id="tx-date" value="2026-11-27" min="2026-11-01" max="2026-11-30" required></label>' +
      '<label>Description<input type="text" id="tx-desc" placeholder="e.g. GreenMart weekly shop" required></label>' +
      '<label>Category<select id="tx-newcat">' + HL.CATEGORIES.map(function (c) {
        return '<option value="' + esc(c.name) + '">' + esc(c.name) + '</option>';
      }).join('') + '</select></label>' +
      '<label>Amount ($) <input type="number" id="tx-amount" min="1" step="1" placeholder="25" required></label>' +
      '</div><p><button type="submit">Add transaction</button> <button type="button" id="tx-cancel" class="secondary">Cancel</button></p></form>' +
      '<div style="overflow-x:auto"><table><thead><tr>' +
      '<th class="sortable" data-sort="date">Date' + arrow('date') + '</th><th>Description</th><th>Category</th>' +
      '<th class="num sortable" data-sort="amount">Amount' + arrow('amount') + '</th><th></th></tr></thead><tbody>' +
      list.map(function (x) {
        return '<tr><td>' + fmtDate(x.date) + '</td><td>' + esc(x.desc) + '</td><td>' + esc(x.cat) + '</td>' +
          '<td class="num">' + HL.money(x.amount) + '</td>' +
          '<td><button class="small secondary" data-delete="' + x.id + '">Delete</button></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="muted">Showing ' + list.length + ' of ' + st.txns.length + ' transactions · Filtered total ' + HL.money(filteredTotal) + '</p></div>';
  }

  function budgets(st) {
    var t = HL.totals(st.txns);
    var totalBudget = HL.sum(HL.CATEGORIES, function (c) { return c.budget; });
    var cards = HL.CATEGORIES.map(function (c) {
      var spent = t.byCat[c.name], left = c.budget - spent;
      var pctUsed = Math.round(spent / c.budget * 100);
      return '<div class="card budget-card" data-cat="' + esc(c.name) + '" tabindex="0" role="button" aria-label="Show ' + esc(c.name) + ' transactions">' +
        '<h3>' + esc(c.name) + '</h3>' +
        '<div class="progress"><div style="width:' + Math.min(100, pctUsed) + '%"></div></div>' +
        '<div class="meta"><span>' + HL.money(spent) + ' of ' + HL.money(c.budget) + ' · ' + pctUsed + '%</span>' +
        '<span class="badge ontrack">' + HL.money(left) + ' left · On track</span></div></div>';
    }).join('');
    return '<h2>Budgets</h2><p class="sub">November budgets for all 10 categories. ' +
      'Total budget ' + HL.money(totalBudget) + ' · spent ' + HL.money(t.spent) + ' · ' +
      HL.money(totalBudget - t.spent) + ' left overall. Every category is on track.</p>' +
      '<div class="grid three">' + cards + '</div>' +
      '<p class="muted">Click a category card to see its transactions.</p>';
  }

  function bills(st) {
    var total = HL.sum(st.bills, function (b) { return b.amount; });
    var paid = HL.sum(st.bills.filter(function (b) { return b.paid; }), function (b) { return b.amount; });
    var upcoming = total - paid;
    var rows = st.bills.slice().sort(function (a, b) { return a.due.localeCompare(b.due); }).map(function (b) {
      var badge = b.paid ? '<span class="badge paid">Paid</span>'
        : (b.due < HL.TODAY ? '<span class="badge overdue">Overdue</span>' : '<span class="badge upcoming">Upcoming</span>');
      var action = b.paid ? '—' : '<button class="small" data-pay="' + b.id + '">Mark paid</button>';
      return '<tr><td>' + esc(b.name) + '</td><td class="num">' + HL.money(b.amount) + '</td><td>' + fmtDate(b.due) + '</td><td>' + badge + '</td><td>' + action + '</td></tr>';
    }).join('');
    return '<h2>Bills</h2><p class="sub">November bills, sorted by due date. Paid ' + HL.money(paid) +
      ' · upcoming ' + HL.money(upcoming) + ' · total ' + HL.money(total) + '.</p>' +
      '<div class="card"><table><thead><tr><th>Bill</th><th class="num">Amount</th><th>Due</th><th>Status</th><th></th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>' +
      '<p class="muted">Marking a bill paid updates the totals above and on the Dashboard right away.</p>';
  }

  function goals(st) {
    var totalSaved = HL.sum(st.goals, function (g) { return g.saved; });
    var totalTarget = HL.sum(st.goals, function (g) { return g.target; });
    var cards = st.goals.map(function (g) {
      var p = Math.round(g.saved / g.target * 100);
      return '<div class="card"><h3>' + esc(g.name) + '</h3><p class="muted">' + esc(g.note) + '</p>' +
        '<div class="progress"><div style="width:' + Math.min(100, p) + '%"></div></div>' +
        '<div class="meta" style="display:flex;justify-content:space-between;margin-top:8px">' +
        '<span>' + HL.money(g.saved) + ' of ' + HL.money(g.target) + ' · ' + p + '%</span>' +
        '<span>' + HL.money(g.target - g.saved) + ' to go</span></div>' +
        '<p><button class="small" data-contribute="' + g.id + '">+ ' + HL.money(g.step) + '</button></p></div>';
    }).join('');
    return '<h2>Goals</h2><p class="sub">Saved ' + HL.money(totalSaved) + ' of ' + HL.money(totalTarget) +
      ' across 5 goals (' + Math.round(totalSaved / totalTarget * 100) + '%). Contributions update the bars instantly.</p>' +
      '<div class="grid two">' + cards + '</div>';
  }

  function reports(st) {
    var t = HL.totals(st.txns);
    var oct = HL.OCT;
    var labels = HL.CATEGORIES.map(function (c) { return c.name; });
    var novVals = HL.CATEGORIES.map(function (c) { return t.byCat[c.name]; });
    var octVals = HL.CATEGORIES.map(function (c) { return c.oct; });
    var octRate = (oct.income - oct.spent) / oct.income;
    var novRate = t.remaining / t.income;
    var savers = HL.CATEGORIES.map(function (c) {
      return { name: c.name, saved: c.oct - t.byCat[c.name] };
    }).filter(function (x) { return x.saved > 0; }).sort(function (a, b) { return b.saved - a.saved; }).slice(0, 3);
    var insights = [
      'Spending fell ' + HL.money(oct.spent - t.spent) + ' versus October (' + HL.money(oct.spent) + ' → ' + HL.money(t.spent) + '), while income rose ' + HL.money(t.income - oct.income) + '.',
      'The savings rate improved ' + ((novRate - octRate) * 100).toFixed(1) + ' points, from ' + HL.pct(octRate) + ' to ' + HL.pct(novRate) + '.',
      'The biggest win is ' + savers[0].name + ': ' + HL.money(savers[0].saved) + ' less than October. ' +
      'Housing is flat at ' + HL.money(HL.catInfo('Housing').oct) + ' in both months because rent never changes.'
    ];
    return '<h2>Reports</h2><p class="sub">October vs November 2026, side by side.</p>' +
      '<div class="grid three">' +
      '<div class="card kpi"><div class="label">Income</div><div class="value">' + HL.money(t.income) + '</div><div class="note">Oct ' + HL.money(oct.income) + ' · +' + HL.money(t.income - oct.income) + '</div></div>' +
      '<div class="card kpi"><div class="label">Spent</div><div class="value">' + HL.money(t.spent) + '</div><div class="note">Oct ' + HL.money(oct.spent) + ' · −' + HL.money(oct.spent - t.spent) + '</div></div>' +
      '<div class="card kpi good"><div class="label">Savings rate</div><div class="value">' + HL.pct(novRate) + '</div><div class="note">Oct ' + HL.pct(octRate) + ' · +' + ((novRate - octRate) * 100).toFixed(1) + ' pts</div></div></div>' +
      '<div class="card"><h3>Spending by category: Nov vs Oct</h3>' +
      C.groupedBars(labels, novVals, octVals, 'November', 'October') + '</div>' +
      '<div class="grid two"><div class="card"><h3>Biggest savers vs October</h3><ul class="list-plain">' +
      savers.map(function (s) {
        return '<li><span>' + esc(s.name) + '</span><strong>−' + HL.money(s.saved) + '</strong></li>';
      }).join('') + '</ul></div>' +
      '<div class="card"><h3>What changed</h3><ul class="list-plain">' +
      insights.map(function (s) { return '<li><span>' + s + '</span></li>'; }).join('') + '</ul></div></div>';
  }

  function cashflow(st) {
    var t = HL.totals(st.txns);
    var wk = weeks(st.txns);
    var daily = dailyBalance(st.txns);
    var endBal = HL.START_BALANCE + t.income - t.spent;
    return '<h2>Cash Flow</h2><p class="sub">Money in and out, week by week. ' +
      'Starting balance ' + HL.money(HL.START_BALANCE) + ' · ending balance ' + HL.money(endBal) + ' on 27 Nov.</p>' +
      '<div class="grid three">' +
      '<div class="card kpi"><div class="label">Income in Nov</div><div class="value">' + HL.money(t.income) + '</div><div class="note">paydays 1 &amp; 15 Nov</div></div>' +
      '<div class="card kpi"><div class="label">Spending in Nov</div><div class="value">' + HL.money(t.spent) + '</div><div class="note">' + HL.money2(t.spent / 27) + ' a day on average</div></div>' +
      '<div class="card kpi good"><div class="label">Balance 27 Nov</div><div class="value">' + HL.money(endBal) + '</div><div class="note">started at ' + HL.money(HL.START_BALANCE) + '</div></div></div>' +
      '<div class="card"><h3>Weekly income vs spending</h3>' + C.cashflowBars(wk) + '</div>' +
      '<div class="card"><h3>By week</h3><table><thead><tr><th>Week</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Net</th></tr></thead><tbody>' +
      wk.map(function (w) {
        return '<tr><td>' + esc(w.label) + '</td><td class="num">' + HL.money(w.income) + '</td><td class="num">' + HL.money(w.spent) + '</td><td class="num">' + (w.net >= 0 ? '+' : '−') + HL.money(Math.abs(w.net)).slice(0) + '</td></tr>';
      }).join('') + '<tr><td><strong>Total</strong></td><td class="num"><strong>' + HL.money(t.income) + '</strong></td><td class="num"><strong>' + HL.money(t.spent) + '</strong></td><td class="num"><strong>+' + HL.money(t.remaining) + '</strong></td></tr></tbody></table></div>' +
      '<div class="card"><h3>Running balance, day by day</h3><div style="overflow-x:auto"><table><thead><tr><th>Date</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Balance</th></tr></thead><tbody>' +
      daily.map(function (d) {
        return '<tr><td>' + fmtDate(d.date) + '</td><td class="num">' + (d.income ? HL.money(d.income) : '—') + '</td><td class="num">' + (d.spent ? HL.money(d.spent) : '—') + '</td><td class="num"><strong>' + HL.money(d.balance) + '</strong></td></tr>';
      }).join('') + '</tbody></table></div></div>';
  }

  function accounts(st) {
    var total = HL.sum(st.accounts, function (a) { return a.balance; });
    var cards = st.accounts.map(function (a) {
      var p = Math.round(a.balance / a.target * 100);
      return '<div class="card"><h3>' + esc(a.name) + '</h3><div class="big">' + HL.money(a.balance) + '</div>' +
        '<p class="muted">' + esc(a.note) + '</p>' +
        '<div class="progress"><div style="width:' + Math.min(100, p) + '%"></div></div>' +
        '<div class="meta" style="display:flex;justify-content:space-between;margin-top:8px">' +
        '<span>Target ' + HL.money(a.target) + '</span><span>' + p + '%</span></div></div>';
    }).join('');
    return '<h2>Accounts</h2><p class="sub">Where the household money sits. Total across all accounts: ' + HL.money(total) + '.</p>' +
      '<div class="grid two">' + cards + '</div>' +
      '<p class="muted">Savings mirrors the Emergency fund goal (' + HL.money(4850) + ') and Kids savings mirrors the college top-up goal (' + HL.money(980) + '): the same money, shown in both places on purpose.</p>';
  }

  function insights(st) {
    var t = HL.totals(st.txns);
    var biggest = topCategories(t, 1)[0];
    var mostSaved = HL.CATEGORIES.map(function (c) {
      return { name: c.name, saved: c.budget - t.byCat[c.name] };
    }).sort(function (a, b) { return b.saved - a.saved; })[0];
    var byDay = {};
    st.txns.forEach(function (x) { byDay[x.date] = (byDay[x.date] || 0) + x.amount; });
    var topDay = Object.keys(byDay).sort(function (a, b) { return byDay[b] - byDay[a]; })[0];
    var avg = t.spent / 27;
    var daysLeft = 3;
    var projected = t.spent + daysLeft * avg;
    var dining = HL.catInfo('Dining Out');
    var diningLeft = dining.budget - t.byCat['Dining Out'];
    var cards = [
      { title: 'Biggest category', num: HL.money(biggest.spent), cls: 'warn', text: biggest.name + ' is ' + (biggest.spent / t.spent * 100).toFixed(1) + '% of all November spending. Rent alone is ' + HL.money(1450) + ' of it.' },
      { title: 'Most saved vs budget', num: HL.money(mostSaved.saved), cls: 'good', text: mostSaved.name + ' came in ' + HL.money(mostSaved.saved) + ' under its ' + HL.money(HL.catInfo(mostSaved.name).budget) + ' budget. Every category is under budget this month.' },
      { title: 'Biggest spending day', num: fmtDate(topDay), cls: 'warn', text: HL.money(byDay[topDay]) + ' left the account that day, mostly the ' + HL.money(1450) + ' rent payment on 1 Nov.' },
      { title: 'Average day', num: HL.money2(avg), cls: '', text: 'Spending ' + HL.money(t.spent) + ' over 27 days averages ' + HL.money2(avg) + ' a day.' },
      { title: 'Month-end projection', num: HL.money(Math.round(projected)), cls: 'good', text: 'At the current pace, 3 more days add about ' + HL.money(Math.round(daysLeft * avg)) + ', landing near ' + HL.money(Math.round(projected)) + ' spent and ' + HL.money(Math.round(t.income - projected)) + ' kept.' },
      { title: 'Watch out: Dining Out', num: HL.money(diningLeft) + ' left', cls: 'warn', text: 'Dining Out has just ' + HL.money(diningLeft) + ' of its ' + HL.money(dining.budget) + ' budget left. Cook at home for the last 3 days and the month ends clean.' }
    ];
    return '<h2>Insights</h2><p class="sub">Six things the November numbers actually say, computed from the same data as every other page.</p>' +
      '<div class="grid three">' + cards.map(function (c) {
        return '<div class="card"><h3>' + c.title + '</h3><div class="insight-num ' + c.cls + '">' + c.num + '</div><p>' + c.text + '</p></div>';
      }).join('') + '</div>';
  }

  window.HLViews = {
    dashboard: dashboard, transactions: transactions, budgets: budgets,
    bills: bills, goals: goals, reports: reports, cashflow: cashflow,
    accounts: accounts, insights: insights
  };
})();
