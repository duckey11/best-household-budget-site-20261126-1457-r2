// Hearth & Ledger — all figures for the Marlowe household, November 2026.
// Every total on every page is computed from the arrays below, so the
// numbers can never drift apart between pages.
(function () {
  'use strict';

  var CATEGORIES = [
    { name: 'Housing',           budget: 1550, color: '#b4552d', oct: 1450 },
    { name: 'Groceries',         budget: 760,  color: '#c98a2e', oct: 720 },
    { name: 'Transport',         budget: 450,  color: '#5b7a8c', oct: 410 },
    { name: 'Utilities',         budget: 330,  color: '#7a6a53', oct: 310 },
    { name: 'Dining Out',        budget: 300,  color: '#a34a5e', oct: 310 },
    { name: 'Kids & School',     budget: 360,  color: '#6a8f5f', oct: 360 },
    { name: 'Health',            budget: 280,  color: '#4f7d6b', oct: 250 },
    { name: 'Entertainment',     budget: 220,  color: '#8a6fa8', oct: 195 },
    { name: 'Clothing',          budget: 240,  color: '#b0769a', oct: 195 },
    { name: 'Household & Pets',  budget: 270,  color: '#9a7b4f', oct: 280 }
  ];
  // October per-category spending above sums to $4,480.

  var INCOME = [
    { date: '2026-11-01', desc: 'Salary — Maya Marlowe', amount: 3100 },
    { date: '2026-11-09', desc: 'Insurance refund', amount: 200 },
    { date: '2026-11-15', desc: 'Salary — Daniel Marlowe', amount: 2400 },
    { date: '2026-11-21', desc: 'Garage sale', amount: 150 }
  ];

  // 80 transactions, 1–27 Nov 2026. Per-category sums:
  // Housing 1450, Groceries 718, Transport 402, Utilities 276,
  // Dining Out 291, Kids & School 348, Health 247, Entertainment 182,
  // Clothing 184, Household & Pets 214. Total spent $4,312.
  var TRANSACTIONS = [
    { id: 1,  date: '2026-11-01', desc: 'Monthly rent', cat: 'Housing', amount: 1450 },
    { id: 2,  date: '2026-11-01', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: 72 },
    { id: 3,  date: '2026-11-02', desc: 'Fuel — Shell station', cat: 'Transport', amount: 73 },
    { id: 4,  date: '2026-11-02', desc: 'Family dinner at Olive Table', cat: 'Dining Out', amount: 51 },
    { id: 5,  date: '2026-11-03', desc: 'GreenMart groceries', cat: 'Groceries', amount: 34 },
    { id: 6,  date: '2026-11-03', desc: 'School supplies — notebooks', cat: 'Kids & School', amount: 72 },
    { id: 7,  date: '2026-11-03', desc: 'Pet food — Biscuit', cat: 'Household & Pets', amount: 49 },
    { id: 8,  date: '2026-11-04', desc: 'Monthly bus pass', cat: 'Transport', amount: 67 },
    { id: 9,  date: '2026-11-04', desc: 'Lunch with coworkers', cat: 'Dining Out', amount: 46 },
    { id: 10, date: '2026-11-04', desc: 'Winter jacket — Leo', cat: 'Clothing', amount: 61 },
    { id: 11, date: '2026-11-05', desc: 'Farmers market produce', cat: 'Groceries', amount: 94 },
    { id: 12, date: '2026-11-05', desc: 'Pharmacy — cold medicine', cat: 'Health', amount: 94 },
    { id: 13, date: '2026-11-06', desc: 'Pizza night takeaway', cat: 'Dining Out', amount: 42 },
    { id: 14, date: '2026-11-06', desc: 'Movie night tickets', cat: 'Entertainment', amount: 47 },
    { id: 15, date: '2026-11-06', desc: 'Cleaning supplies', cat: 'Household & Pets', amount: 28 },
    { id: 16, date: '2026-11-07', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: 88 },
    { id: 17, date: '2026-11-07', desc: 'Fuel — Shell station', cat: 'Transport', amount: 62 },
    { id: 18, date: '2026-11-07', desc: 'Kids haircut — Mia', cat: 'Kids & School', amount: 51 },
    { id: 19, date: '2026-11-08', desc: 'Electric bill', cat: 'Utilities', amount: 132 },
    { id: 20, date: '2026-11-08', desc: 'Sunday brunch cafe', cat: 'Dining Out', amount: 39 },
    { id: 21, date: '2026-11-08', desc: 'School shoes — Mia', cat: 'Clothing', amount: 49 },
    { id: 22, date: '2026-11-09', desc: 'GreenMart groceries', cat: 'Groceries', amount: 81 },
    { id: 23, date: '2026-11-09', desc: 'Dental checkup — Daniel', cat: 'Health', amount: 68 },
    { id: 24, date: '2026-11-09', desc: 'Laundry detergent bulk', cat: 'Household & Pets', amount: 22 },
    { id: 25, date: '2026-11-09', desc: 'Board game night rental', cat: 'Entertainment', amount: 21 },
    { id: 26, date: '2026-11-10', desc: 'Parking — downtown', cat: 'Transport', amount: 56 },
    { id: 27, date: '2026-11-10', desc: 'Art class fee — Leo', cat: 'Kids & School', amount: 22 },
    { id: 28, date: '2026-11-10', desc: 'Internet bill', cat: 'Utilities', amount: 79 },
    { id: 29, date: '2026-11-11', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: 75 },
    { id: 30, date: '2026-11-11', desc: 'Takeaway Thai dinner', cat: 'Dining Out', amount: 30 },
    { id: 31, date: '2026-11-12', desc: 'Fuel — Shell station', cat: 'Transport', amount: 36 },
    { id: 32, date: '2026-11-12', desc: 'Water bill', cat: 'Utilities', amount: 40 },
    { id: 33, date: '2026-11-12', desc: 'Sewer charge', cat: 'Utilities', amount: 24 },
    { id: 34, date: '2026-11-12', desc: 'Sweater — Maya', cat: 'Clothing', amount: 26 },
    { id: 35, date: '2026-11-12', desc: 'Light bulbs and batteries', cat: 'Household & Pets', amount: 17 },
    { id: 36, date: '2026-11-13', desc: 'Fresh produce market', cat: 'Groceries', amount: 69 },
    { id: 37, date: '2026-11-13', desc: 'Coffee with friends', cat: 'Dining Out', amount: 27 },
    { id: 38, date: '2026-11-13', desc: 'Streaming add-on movie', cat: 'Entertainment', amount: 16 },
    { id: 39, date: '2026-11-13', desc: 'Vitamins and supplements', cat: 'Health', amount: 27 },
    { id: 40, date: '2026-11-14', desc: 'Piano lesson — Mia', cat: 'Kids & School', amount: 16 },
    { id: 41, date: '2026-11-14', desc: 'Utility paper statement fee', cat: 'Utilities', amount: 1 },
    { id: 42, date: '2026-11-15', desc: 'GreenMart groceries', cat: 'Groceries', amount: 44 },
    { id: 43, date: '2026-11-15', desc: 'Rideshare to airport', cat: 'Transport', amount: 31 },
    { id: 44, date: '2026-11-15', desc: 'Burger joint — family lunch', cat: 'Dining Out', amount: 15 },
    { id: 45, date: '2026-11-15', desc: 'Kitchen towels and sponge', cat: 'Household & Pets', amount: 14 },
    { id: 46, date: '2026-11-16', desc: 'Eye test — Maya', cat: 'Health', amount: 21 },
    { id: 47, date: '2026-11-16', desc: 'Kids e-book purchase', cat: 'Entertainment', amount: 13 },
    { id: 48, date: '2026-11-16', desc: 'Work shirt — Daniel', cat: 'Clothing', amount: 19 },
    { id: 49, date: '2026-11-17', desc: 'Bakery and dairy run', cat: 'Groceries', amount: 39 },
    { id: 50, date: '2026-11-17', desc: 'Sandwich bar lunch', cat: 'Dining Out', amount: 12 },
    { id: 51, date: '2026-11-18', desc: 'Toll road — family trip', cat: 'Transport', amount: 26 },
    { id: 52, date: '2026-11-18', desc: 'School field trip fee', cat: 'Kids & School', amount: 12 },
    { id: 53, date: '2026-11-18', desc: 'Pet treats and toy', cat: 'Household & Pets', amount: 11 },
    { id: 54, date: '2026-11-19', desc: 'GreenMart groceries', cat: 'Groceries', amount: 36 },
    { id: 55, date: '2026-11-19', desc: 'Puzzle book set', cat: 'Entertainment', amount: 11 },
    { id: 56, date: '2026-11-20', desc: 'Sushi takeaway', cat: 'Dining Out', amount: 10 },
    { id: 57, date: '2026-11-20', desc: 'Gym membership and joining fee', cat: 'Household & Pets', amount: 60 },
    { id: 58, date: '2026-11-20', desc: 'First-aid kit refill', cat: 'Health', amount: 16 },
    { id: 59, date: '2026-11-21', desc: 'Thanksgiving prep shop', cat: 'Groceries', amount: 32 },
    { id: 60, date: '2026-11-21', desc: 'Fuel — Shell station', cat: 'Transport', amount: 21 },
    { id: 61, date: '2026-11-21', desc: 'Pet grooming — Biscuit', cat: 'Household & Pets', amount: 6 },
    { id: 62, date: '2026-11-21', desc: 'Jeans — Leo', cat: 'Clothing', amount: 16 },
    { id: 63, date: '2026-11-22', desc: 'Ice cream parlour', cat: 'Dining Out', amount: 8 },
    { id: 64, date: '2026-11-22', desc: 'Streaming subscription', cat: 'Entertainment', amount: 9 },
    { id: 65, date: '2026-11-23', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: 29 },
    { id: 66, date: '2026-11-23', desc: 'Allergy tablets', cat: 'Health', amount: 12 },
    { id: 67, date: '2026-11-23', desc: 'Music app subscription', cat: 'Entertainment', amount: 7 },
    { id: 68, date: '2026-11-24', desc: 'Rideshare home', cat: 'Transport', amount: 17 },
    { id: 69, date: '2026-11-24', desc: 'Bakery breakfast', cat: 'Dining Out', amount: 6 },
    { id: 70, date: '2026-11-24', desc: 'Dish soap and sponges', cat: 'Household & Pets', amount: 4 },
    { id: 71, date: '2026-11-25', desc: 'Pantry top-up', cat: 'Groceries', amount: 25 },
    { id: 72, date: '2026-11-25', desc: 'School lunch program', cat: 'Kids & School', amount: 160 },
    { id: 73, date: '2026-11-25', desc: 'Streaming — annual plan top-up', cat: 'Entertainment', amount: 58 },
    { id: 74, date: '2026-11-25', desc: 'Socks and underwear — kids', cat: 'Clothing', amount: 13 },
    { id: 75, date: '2026-11-26', desc: 'Fuel — Shell station', cat: 'Transport', amount: 13 },
    { id: 76, date: '2026-11-26', desc: 'Library fine — Leo', cat: 'Kids & School', amount: 6 },
    { id: 77, date: '2026-11-26', desc: 'Toothpaste and floss', cat: 'Health', amount: 9 },
    { id: 78, date: '2026-11-26', desc: 'Donut shop treat', cat: 'Dining Out', amount: 5 },
    { id: 79, date: '2026-11-27', desc: 'Cat litter', cat: 'Household & Pets', amount: 3 },
    { id: 80, date: '2026-11-21', desc: 'Pencil case and crayons — Mia', cat: 'Kids & School', amount: 9 }
  ];

  var BILLS = [
    { id: 'b1',  name: 'Rent',          amount: 1450, due: '2026-11-01', paid: true },
    { id: 'b2',  name: 'Electric',      amount: 132,  due: '2026-11-08', paid: true },
    { id: 'b3',  name: 'Internet',      amount: 79,   due: '2026-11-10', paid: true },
    { id: 'b4',  name: 'Water',         amount: 64,   due: '2026-11-12', paid: true },
    { id: 'b5',  name: 'Phone',         amount: 110,  due: '2026-11-15', paid: true },
    { id: 'b6',  name: 'Car insurance', amount: 148,  due: '2026-11-18', paid: true },
    { id: 'b7',  name: 'Gym',           amount: 45,   due: '2026-11-20', paid: false },
    { id: 'b8',  name: 'Streaming',     amount: 38,   due: '2026-11-22', paid: false },
    { id: 'b9',  name: 'School lunch',  amount: 160,  due: '2026-11-25', paid: false },
    { id: 'b10', name: 'Credit card',   amount: 310,  due: '2026-11-27', paid: false },
    { id: 'b11', name: 'Car payment',   amount: 285,  due: '2026-11-28', paid: false },
    { id: 'b12', name: 'Pet vet',       amount: 96,   due: '2026-11-30', paid: false }
  ];

  var GOALS = [
    { id: 'g1', name: 'Emergency fund',      target: 6000, saved: 4850, step: 50, note: 'Six months of essentials, for peace of mind.' },
    { id: 'g2', name: 'Family vacation',     target: 1800, saved: 1240, step: 50, note: 'A week by the coast next summer.' },
    { id: 'g3', name: 'New laptop',          target: 900,  saved: 620,  step: 25, note: 'Replacing Maya\u2019s seven-year-old laptop.' },
    { id: 'g4', name: 'Kids college top-up', target: 2400, saved: 980,  step: 25, note: 'Monthly top-up into the kids\u2019 college fund.' },
    { id: 'g5', name: 'Christmas fund',      target: 600,  saved: 540,  step: 25, note: 'Gifts and the big family dinner.' }
  ];

  var ACCOUNTS = [
    { name: 'Checking',     balance: 2415, target: 2500, note: 'Day-to-day spending, bills and groceries.' },
    { name: 'Savings',      balance: 4850, target: 6000, note: 'Emergency fund — same pot as the Emergency fund goal.' },
    { name: 'Cash',         balance: 128,  target: 150,  note: 'Wallet cash for markets and small errands.' },
    { name: 'Kids savings', balance: 980,  target: 2400, note: 'College fund — same pot as the college top-up goal.' }
  ];

  var OCT = { income: 5700, spent: 4480 };
  var START_BALANCE = 2140; // balance at the start of 1 Nov 2026
  var TODAY = '2026-11-27';  // last day with data

  function money(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }
  function money2(n) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function pct(n) { return (n * 100).toFixed(1) + '%'; }

  function sum(arr, fn) {
    return arr.reduce(function (a, x) { return a + fn(x); }, 0);
  }

  // Computed totals — the single source of truth for every page.
  function totals(txns) {
    var spent = sum(txns, function (t) { return t.amount; });
    var income = sum(INCOME, function (i) { return i.amount; });
    var byCat = {};
    CATEGORIES.forEach(function (c) { byCat[c.name] = 0; });
    txns.forEach(function (t) { byCat[t.cat] = (byCat[t.cat] || 0) + t.amount; });
    return { income: income, spent: spent, remaining: income - spent, byCat: byCat };
  }

  function catInfo(name) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].name === name) return CATEGORIES[i];
    return null;
  }

  window.HL = {
    CATEGORIES: CATEGORIES, INCOME: INCOME, TRANSACTIONS: TRANSACTIONS,
    BILLS: BILLS, GOALS: GOALS, ACCOUNTS: ACCOUNTS, OCT: OCT,
    START_BALANCE: START_BALANCE, TODAY: TODAY,
    money: money, money2: money2, pct: pct, sum: sum, totals: totals, catInfo: catInfo
  };
})();
