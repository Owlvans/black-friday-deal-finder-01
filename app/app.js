// TagCheck finder logic: renders the spotlight and the deal cards, and
// wires up search, the category / store / discount filters and sorting.
// Plain script, no framework, no network — all data comes from deals.js.
(function () {
  "use strict";
  var deals = window.TAGCHECK_DEALS || [];

  var grid = document.getElementById("dealGrid");
  var emptyState = document.getElementById("emptyState");
  var resultLine = document.getElementById("resultLine");
  var heroStats = document.getElementById("heroStats");
  var spotlight = document.getElementById("spotlight");
  var searchBox = document.getElementById("searchBox");
  var categoryFilter = document.getElementById("categoryFilter");
  var storeFilter = document.getElementById("storeFilter");
  var discountFilter = document.getElementById("discountFilter");
  var sortSelect = document.getElementById("sortSelect");

  function money(n) {
    return "$" + n.toFixed(2);
  }

  function verdictClass(v) {
    return "verdict verdict-" + v.toLowerCase().replace(" ", "-");
  }

  function fillSelect(select, values, allLabel) {
    var html = '<option value="">' + allLabel + "</option>";
    values.forEach(function (v) {
      html += '<option value="' + v + '">' + v + "</option>";
    });
    select.innerHTML = html;
  }

  function uniqueSorted(key) {
    var seen = {};
    deals.forEach(function (d) { seen[d[key]] = true; });
    return Object.keys(seen).sort();
  }

  function renderStats() {
    var stores = uniqueSorted("store").length;
    var trueLows = deals.filter(function (d) { return d.verdict === "TRUE LOW"; }).length;
    var best = deals.reduce(function (m, d) { return d.pct > m ? d.pct : m; }, 0);
    heroStats.innerHTML =
      '<div class="stat"><strong>' + deals.length + "</strong><span>deals checked</span></div>" +
      '<div class="stat"><strong>' + stores + "</strong><span>stores covered</span></div>" +
      '<div class="stat"><strong>' + trueLows + "</strong><span>true lows found</span></div>" +
      '<div class="stat"><strong>' + best + "%</strong><span>biggest headline cut</span></div>";
  }

  // The spotlight is the strongest honest deal: a TRUE LOW with the
  // biggest discount, cheapest first when two tie.
  function renderSpotlight() {
    var lows = deals.filter(function (d) { return d.verdict === "TRUE LOW"; });
    lows.sort(function (a, b) { return b.pct - a.pct || a.sale - b.sale; });
    var d = lows[0];
    if (!d) { spotlight.hidden = true; return; }
    spotlight.innerHTML =
      '<div class="spot-card">' +
      '<p class="spot-kicker">Spotlight · True low · −' + d.pct + "%</p>" +
      '<div class="spot-main">' +
      '<p class="spot-name">' + d.name + "</p>" +
      '<p class="spot-store">' + d.store + " · Checked " + d.checkedAt + " · source: " + d.source + "</p>" +
      '<p class="spot-evidence">' + d.evidence + "</p>" +
      "</div>" +
      '<div class="spot-price">' +
      '<span class="spot-sale">' + money(d.sale) + '</span>' +
      '<span class="spot-usual">' + money(d.usual) + "</span><br>" +
      '<a class="spot-link" href="' + d.url + '" target="_blank" rel="noopener">View at ' + d.store + "</a>" +
      "</div>" +
      "</div>";
  }

  function cardHtml(d) {
    return (
      '<article class="card">' +
      '<div class="card-top"><span class="card-cat">' + d.category + '</span>' +
      '<span class="' + verdictClass(d.verdict) + '">' + d.verdict + "</span></div>" +
      "<h2>" + d.name + "</h2>" +
      '<span class="store-name">' + d.store + "</span>" +
      '<div class="price-row"><span class="sale-price">' + money(d.sale) + '</span>' +
      '<span class="usual-price">' + money(d.usual) + '</span>' +
      '<span class="unit">' + (d.unit || "") + '</span></div>' +
      '<div class="pct-row"><span class="pct">−' + d.pct + "%</span></div>" +
      '<p class="evidence">' + d.evidence + "</p>" +
      '<p class="checked">Checked ' + d.checkedAt + " · source: " + d.source + "</p>" +
      '<a class="store-link" href="' + d.url + '" target="_blank" rel="noopener">View at ' + d.store + " →</a>" +
      "</article>"
    );
  }

  function currentList() {
    var q = searchBox.value.trim().toLowerCase();
    var cat = categoryFilter.value;
    var store = storeFilter.value;
    var minPct = parseInt(discountFilter.value, 10) || 0;
    var list = deals.filter(function (d) {
      if (q && (d.name + " " + d.store + " " + d.category).toLowerCase().indexOf(q) === -1) return false;
      if (cat && d.category !== cat) return false;
      if (store && d.store !== store) return false;
      if (d.pct < minPct) return false;
      return true;
    });
    var mode = sortSelect.value;
    var verdictRank = { "TRUE LOW": 0, "STRONG": 1, "ROUTINE": 2, "INFLATED": 3 };
    if (mode === "verdict") list.sort(function (a, b) {
      var r = verdictRank[a.verdict] - verdictRank[b.verdict];
      return r !== 0 ? r : b.pct - a.pct;
    });
    if (mode === "discount") list.sort(function (a, b) { return b.pct - a.pct; });
    if (mode === "priceAsc") list.sort(function (a, b) { return a.sale - b.sale; });
    if (mode === "priceDesc") list.sort(function (a, b) { return b.sale - a.sale; });
    if (mode === "savings") list.sort(function (a, b) { return (b.usual - b.sale) - (a.usual - a.sale); });
    return list;
  }

  function render() {
    var list = currentList();
    grid.innerHTML = list.map(cardHtml).join("");
    emptyState.hidden = list.length > 0;
    resultLine.textContent = "Showing " + list.length + " of " + deals.length + " checked deals";
    // The spotlight belongs to the unfiltered front page; once the shopper
    // searches or filters, it steps aside so results lead.
    var filtering = searchBox.value.trim() !== "" || categoryFilter.value !== "" ||
      storeFilter.value !== "" || discountFilter.value !== "0";
    spotlight.style.display = filtering ? "none" : "";
  }

  fillSelect(categoryFilter, uniqueSorted("category"), "All categories");
  fillSelect(storeFilter, uniqueSorted("store"), "All stores");
  renderStats();
  renderSpotlight();
  render();

  [searchBox, categoryFilter, storeFilter, discountFilter, sortSelect].forEach(function (el) {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });
})();
