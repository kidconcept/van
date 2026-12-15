// Dimensions are outer legs and wall, in inches. Subtract the overlapping corner once.
function ouncesPerFoot([a, b, wall]) {
  return (a + b - wall) * wall * 12 * 0.0975 * 16;
}

function angleSize(inches) {
  const labels = {0.25: '¼', 0.375: '⅜', 0.5: '½', 0.75: '¾', 1.5: '1½', 0.125: '⅛', 0.0625: '1/16', 0.05: '1/20', 0.046875: '3/64'};
  return inches.map(n => labels[n] || String(n)).join(' × ');
}

// Show odd-length stock in inches while keeping rates and filters in feet.
function barLength(feet) {
  return Number.isInteger(feet * 2) ? feet + ' ft' : Number((feet * 12).toFixed(4)) + ' in';
}

function materialOffers(suppliers) {
  const offers = [];
  for (const source of suppliers) {
    for (const item of source.products) {
      const pieces = item.pieces || 1;
      // A per-foot listing can be useful even when no stock lengths are published.
      const lengths = item.unitOnly ? [null] : item.lengths_ft || Object.keys(item.prices).map(Number);
      for (const feet of lengths) {
        const price = item.unitOnly ? null : item.prices ? item.prices[feet] : item.per_ft * feet;
        const shipping = item.fulfillment || (feet >= source.freight_from_ft ? 'Freight' :
          feet >= source.oversize_from_ft ? 'Oversize' : 'Parcel');
        offers.push({
          name: source.name, source, item, feet, pieces, price, shipping,
          size: angleSize(item.inches), weight: ouncesPerFoot(item.inches),
          rate: item.per_ft ?? (price == null ? null : price / (pieces * feet))
        });
      }
    }
  }
  return offers;
}

function compareOffers(offers, {size, length, parcel, sort = 'rate', ascending = true}) {
  let rows = offers.filter(r => (!size || r.size === size) &&
    (!parcel || r.shipping === 'Parcel') &&
    (length === 'best' || length === 'all' || r.feet === Number(length)));
  if (length === 'best') {
    // Choose the lowest unrounded price per foot for each product after filtering.
    const best = new Map();
    for (const row of rows) {
      const old = best.get(row.item);
      if (!old || (row.rate ?? Infinity) < (old.rate ?? Infinity)) best.set(row.item, row);
    }
    rows = [...best.values()];
  }
  return rows.sort((a, b) => {
    if ((a.rate == null) !== (b.rate == null)) return a.rate == null ? 1 : -1;
    const diff = sort === 'name' ? a.name.localeCompare(b.name) : a[sort] - b[sort];
    return (ascending ? diff : -diff) || a.rate - b.rate || a.weight - b.weight || a.feet - b.feet;
  });
}

function renderMaterials(suppliers) {
  const offers = materialOffers(suppliers);
  const money = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});
  const filters = document.getElementById('material-filters');
  const size = document.getElementById('material-size');
  const length = document.getElementById('material-length');
  const parcel = document.getElementById('material-parcel');
  const count = document.getElementById('material-count');
  const sortButtons = document.querySelectorAll('[data-material-sort]');
  const body = document.querySelector('#materials-table tbody');
  let sort = 'rate', ascending = true;

  function detail(parent, text, cls = '') {
    const small = document.createElement('small');
    small.className = cls;
    small.append(text);
    parent.append(small);
  }
  const bySize = [...offers].sort((x, y) => {
    const a = x.item.inches, b = y.item.inches;
    return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
  });
  for (const label of new Set(bySize.map(r => r.size))) size.add(new Option(label, label));
  for (const feet of [...new Set(offers.map(r => r.feet).filter(Boolean))].sort((a,b) => a-b)) {
    length.add(new Option(barLength(feet), feet));
  }
  filters.hidden = false;

  function draw() {
    const rows = compareOffers(offers, {
      size: size.value, length: length.value, parcel: parcel.checked, sort, ascending
    });
    for (const btn of sortButtons) {
      const active = btn.dataset.materialSort === sort;
      btn.closest('th').setAttribute('aria-sort', active ? (ascending ? 'ascending' : 'descending') : 'none');
      btn.querySelector('[aria-hidden]').textContent = active ? (ascending ? '↑' : '↓') : '↕';
    }
    count.textContent = rows.length + (rows.length === 1 ? ' result' : ' results') +
      (length.value === 'best' ? ' · Best rate per product' : '') +
      (parcel.checked ? ' · Parcel only' : '');
    body.replaceChildren();
    if (!rows.length) return message(body, 5, 'No matches. Try another size or length, or clear the parcel filter.');
    for (const r of rows) {
      const row = body.insertRow();
      const vendor = cell(row, link(r.name, r.item.url || r.source.url));
      detail(vendor, r.size, 'compact profile');
      detail(vendor, r.item.description);
      if (r.source.id) detail(vendor, sourceLink(r.source.id));
      cell(row, r.size, 'wide profile');
      const price = cell(row, r.rate == null ? 'Quote' : money.format(r.rate), 'number rate');
      const unit = r.pieces > 1 ? r.pieces + ' × ' : '';
      detail(price, r.item.unitOnly ? 'Per foot' :
        (r.price == null ? '' : money.format(r.price) + ' / ') + unit + barLength(r.feet));
      const weight = cell(row, r.weight.toFixed(2), 'number');
      const shipping = link(r.shipping, r.source.shipping_url);
      shipping.title = r.source.shipping;
      const mobile = shipping.cloneNode(true);
      mobile.className = 'compact';
      weight.append(mobile);
      cell(row, shipping, 'wide');
    }
  }
  filters.addEventListener('change', draw);
  for (const button of sortButtons) {
    button.addEventListener('click', () => {
      ascending = sort !== button.dataset.materialSort || !ascending;
      sort = button.dataset.materialSort;
      draw();
    });
  }
  draw();
}

if (typeof module !== 'undefined') module.exports = {ouncesPerFoot, angleSize, barLength, materialOffers, compareOffers};
