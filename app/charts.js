// Hearth & Ledger — SVG charts, drawn from HL data. No libraries, no network.
(function () {
  'use strict';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  }

  // Donut of spending by category. Returns an SVG string.
  function donut(rows, size) {
    size = size || 220;
    var total = rows.reduce(function (a, r) { return a + r.value; }, 0) || 1;
    var cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r - 34;
    var a0 = -Math.PI / 2, parts = '';
    rows.forEach(function (row) {
      var frac = row.value / total;
      var a1 = a0 + frac * Math.PI * 2;
      var large = frac > 0.5 ? 1 : 0;
      var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      var xi1 = cx + inner * Math.cos(a1), yi1 = cy + inner * Math.sin(a1);
      var xi0 = cx + inner * Math.cos(a0), yi0 = cy + inner * Math.sin(a0);
      if (frac > 0.999) {
        parts += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + row.color + '" stroke-width="' + (r - inner) + '"/>';
      } else if (frac > 0) {
        parts += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) +
          ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
          ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) +
          ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ' ' + yi0.toFixed(1) +
          ' Z" fill="' + row.color + '"><title>' + esc(row.label) + ': $' + row.value.toLocaleString('en-US') + '</title></path>';
      }
      a0 = a1;
    });
    var legend = rows.map(function (row) {
      var pct = (row.value / total * 100).toFixed(1);
      return '<div class="legend-row"><span class="swatch" style="background:' + row.color + '"></span>' +
        '<span>' + esc(row.label) + '</span><span class="legend-val">$' + row.value.toLocaleString('en-US') + ' · ' + pct + '%</span></div>';
    }).join('');
    return '<div class="donut-wrap"><svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size +
      '" role="img" aria-label="Spending by category donut chart">' + parts +
      '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="donut-center-big">$' + total.toLocaleString('en-US') + '</text>' +
      '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" class="donut-center-small">spent in Nov</text></svg>' +
      '<div class="legend">' + legend + '</div></div>';
  }

  // Horizontal bars: spent vs budget per category.
  function budgetBars(rows) {
    var max = Math.max.apply(null, rows.map(function (r) { return r.budget; }));
    return rows.map(function (row) {
      var spentPct = Math.min(100, row.spent / max * 100);
      var budgetPct = row.budget / max * 100;
      var over = row.spent > row.budget;
      return '<div class="hbar-row"><div class="hbar-label">' + esc(row.label) + '</div>' +
        '<div class="hbar-track"><div class="hbar-budget" style="width:' + budgetPct.toFixed(1) + '%"></div>' +
        '<div class="hbar-spent' + (over ? ' over' : '') + '" style="width:' + spentPct.toFixed(1) + '%"></div></div>' +
        '<div class="hbar-val">$' + row.spent.toLocaleString('en-US') + ' / $' + row.budget.toLocaleString('en-US') + '</div></div>';
    }).join('');
  }

  // Grouped vertical bars: two series side by side.
  function groupedBars(groups, seriesA, seriesB, labelA, labelB) {
    var W = 640, H = 260, padL = 56, padB = 34, padT = 16;
    var max = 0;
    groups.forEach(function (g, i) {
      max = Math.max(max, seriesA[i], seriesB[i]);
    });
    max = Math.ceil(max / 500) * 500;
    var plotW = W - padL - 16, plotH = H - padT - padB;
    var slot = plotW / groups.length, bw = Math.min(34, slot / 3);
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart-svg" role="img" aria-label="Grouped bar chart">';
    for (var g = 0; g <= 4; g++) {
      var y = padT + plotH - (plotH * g / 4);
      out += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - 16) + '" y2="' + y + '" class="grid"/>' +
        '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" class="axis">$' + (max * g / 4).toLocaleString('en-US') + '</text>';
    }
    groups.forEach(function (label, i) {
      var x = padL + slot * i + slot / 2;
      var hA = seriesA[i] / max * plotH, hB = seriesB[i] / max * plotH;
      out += '<rect x="' + (x - bw - 3) + '" y="' + (padT + plotH - hA) + '" width="' + bw + '" height="' + hA + '" fill="#b4552d"><title>' + esc(label) + ' ' + labelA + ': $' + seriesA[i].toLocaleString('en-US') + '</title></rect>';
      out += '<rect x="' + (x + 3) + '" y="' + (padT + plotH - hB) + '" width="' + bw + '" height="' + hB + '" fill="#5b7a8c"><title>' + esc(label) + ' ' + labelB + ': $' + seriesB[i].toLocaleString('en-US') + '</title></rect>';
      out += '<text x="' + x + '" y="' + (H - 12) + '" text-anchor="middle" class="axis">' + esc(label) + '</text>';
    });
    out += '</svg><div class="chart-key"><span><i style="background:#b4552d"></i>' + esc(labelA) +
      '</span><span><i style="background:#5b7a8c"></i>' + esc(labelB) + '</span></div>';
    return out;
  }

  // Cash-flow weekly bars: income vs spending per week.
  function cashflowBars(weeks) {
    var W = 640, H = 260, padL = 56, padB = 34, padT = 16;
    var max = Math.max.apply(null, weeks.map(function (w) { return Math.max(w.income, w.spent); }));
    max = Math.ceil(max / 500) * 500;
    var plotW = W - padL - 16, plotH = H - padT - padB;
    var slot = plotW / weeks.length, bw = Math.min(52, slot / 3);
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart-svg" role="img" aria-label="Weekly cash flow bar chart">';
    for (var g = 0; g <= 4; g++) {
      var y = padT + plotH - (plotH * g / 4);
      out += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - 16) + '" y2="' + y + '" class="grid"/>' +
        '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" class="axis">$' + (max * g / 4).toLocaleString('en-US') + '</text>';
    }
    weeks.forEach(function (w, i) {
      var x = padL + slot * i + slot / 2;
      var hI = w.income / max * plotH, hS = w.spent / max * plotH;
      out += '<rect x="' + (x - bw - 3) + '" y="' + (padT + plotH - hI) + '" width="' + bw + '" height="' + hI + '" fill="#4f7d6b"><title>' + esc(w.label) + ' income: $' + w.income.toLocaleString('en-US') + '</title></rect>';
      out += '<rect x="' + (x + 3) + '" y="' + (padT + plotH - hS) + '" width="' + bw + '" height="' + hS + '" fill="#b4552d"><title>' + esc(w.label) + ' spending: $' + w.spent.toLocaleString('en-US') + '</title></rect>';
      out += '<text x="' + x + '" y="' + (H - 12) + '" text-anchor="middle" class="axis">' + esc(w.label) + '</text>';
    });
    out += '</svg><div class="chart-key"><span><i style="background:#4f7d6b"></i>Income</span>' +
      '<span><i style="background:#b4552d"></i>Spending</span></div>';
    return out;
  }

  window.HLCharts = { donut: donut, budgetBars: budgetBars, groupedBars: groupedBars, cashflowBars: cashflowBars };
})();
