// Hearth & Ledger — hash router, live state, and all the controls.
(function () {
  'use strict';
  var HL = window.HL;

  var state = {
    txns: HL.TRANSACTIONS.map(function (t) { return { id: t.id, date: t.date, desc: t.desc, cat: t.cat, amount: t.amount }; }),
    bills: HL.BILLS.map(function (b) { return { id: b.id, name: b.name, amount: b.amount, due: b.due, paid: b.paid }; }),
    goals: HL.GOALS.map(function (g) { return { id: g.id, name: g.name, target: g.target, saved: g.saved, step: g.step, note: g.note }; }),
    accounts: HL.ACCOUNTS,
    txSearch: '', txCat: '', txSort: { key: 'date', dir: -1 }
  };
  var nextId = 1000;

  var ROUTES = [
    { hash: '#/', label: 'Dashboard', view: 'dashboard' },
    { hash: '#/transactions', label: 'Transactions', view: 'transactions' },
    { hash: '#/budgets', label: 'Budgets', view: 'budgets' },
    { hash: '#/bills', label: 'Bills', view: 'bills' },
    { hash: '#/goals', label: 'Goals', view: 'goals' },
    { hash: '#/reports', label: 'Reports', view: 'reports' },
    { hash: '#/cashflow', label: 'Cash Flow', view: 'cashflow' },
    { hash: '#/accounts', label: 'Accounts', view: 'accounts' },
    { hash: '#/insights', label: 'Insights', view: 'insights' }
  ];

  var viewEl = document.getElementById('view');
  var navEl = document.getElementById('nav');

  navEl.innerHTML = ROUTES.map(function (r) {
    return '<a href="' + r.hash + '" data-route="' + r.hash + '">' + r.label + '</a>';
  }).join('');

  function currentRoute() {
    var h = location.hash || '#/';
    for (var i = 0; i < ROUTES.length; i++) {
      if (h === ROUTES[i].hash) return ROUTES[i];
    }
    return ROUTES[0];
  }

  function render() {
    var route = currentRoute();
    navEl.querySelectorAll('a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-route') === route.hash);
    });
    viewEl.innerHTML = HLViews[route.view](state);
    bindView(route.view);
  }

  function bindView(view) {
    if (view === 'transactions') {
      var search = document.getElementById('tx-search');
      var cat = document.getElementById('tx-cat');
      var toggle = document.getElementById('tx-add-toggle');
      var form = document.getElementById('tx-form');
      var cancel = document.getElementById('tx-cancel');
      if (search) search.addEventListener('input', function () { state.txSearch = search.value; render(); var s = document.getElementById('tx-search'); s.focus(); s.setSelectionRange(s.value.length, s.value.length); });
      if (cat) cat.addEventListener('change', function () { state.txCat = cat.value; render(); });
      if (toggle) toggle.addEventListener('click', function () { form.classList.toggle('hidden'); });
      if (cancel) cancel.addEventListener('click', function () { form.classList.add('hidden'); });
      if (form) form.addEventListener('submit', function (e) {
        e.preventDefault();
        var date = document.getElementById('tx-date').value;
        var desc = document.getElementById('tx-desc').value.trim();
        var newCat = document.getElementById('tx-newcat').value;
        var amount = Math.round(Number(document.getElementById('tx-amount').value));
        if (!date || !desc || !amount || amount <= 0) return;
        state.txns.push({ id: nextId++, date: date, desc: desc, cat: newCat, amount: amount });
        render();
      });
      viewEl.querySelectorAll('[data-sort]').forEach(function (th) {
        th.addEventListener('click', function () {
          var key = th.getAttribute('data-sort');
          if (state.txSort.key === key) state.txSort.dir *= -1;
          else state.txSort = { key: key, dir: key === 'amount' ? -1 : 1 };
          render();
        });
      });
      viewEl.querySelectorAll('[data-delete]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = Number(btn.getAttribute('data-delete'));
          state.txns = state.txns.filter(function (t) { return t.id !== id; });
          render();
        });
      });
    }
    if (view === 'budgets') {
      viewEl.querySelectorAll('[data-cat]').forEach(function (card) {
        var go = function () {
          state.txCat = card.getAttribute('data-cat');
          state.txSearch = '';
          location.hash = '#/transactions';
          if (currentRoute().view === 'transactions') render();
        };
        card.addEventListener('click', go);
        card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
    }
    if (view === 'bills') {
      viewEl.querySelectorAll('[data-pay]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-pay');
          state.bills.forEach(function (b) { if (b.id === id) b.paid = true; });
          render();
        });
      });
    }
    if (view === 'goals') {
      viewEl.querySelectorAll('[data-contribute]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-contribute');
          state.goals.forEach(function (g) { if (g.id === id) g.saved += g.step; });
          render();
        });
      });
    }
  }

  window.addEventListener('hashchange', render);
  render();
})();
