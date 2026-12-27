/**
 * Chi tiết tổng đàn theo Trạm Khu vực, hiển thị dưới phần chung toàn thành phố.
 * Dùng chung cho trang chủ (index.html) và trang Tổng đàn (tongdan.html).
 * Số liệu tính trực tiếp từ wardBreakdown của bundle toàn thành phố,
 * nên chọn trạm không làm mất số chung của thành phố ở phía trên.
 */
(function () {
  var SPECIES = [
    { key: "heo", label: "🐖 Heo", total: "heoTotal", farms: "heoFarms", unit: "con", farmUnit: "hộ/CS" },
    { key: "trauBo", label: "🐂 Trâu, Bò", total: "trauBoTotal", farms: "trauBoFarms", unit: "con", farmUnit: "hộ/CS" },
    { key: "deCuu", label: "🐐 Dê, Cừu", total: "deCuuTotal", farms: "deCuuFarms", unit: "con", farmUnit: "hộ/CS" },
    { key: "giaCam", label: "🐓 Gia cầm", total: "giaCamTotal", farms: "giaCamFarms", unit: "con", farmUnit: "hộ/CS" },
    { key: "choMeo", label: "🐕 Chó, Mèo", total: "choMeoTotal", farms: "choMeoFarms", unit: "con", farmUnit: "hộ" },
    { key: "chimYen", label: "🕊️ Nhà yến", total: "chimYenHouses", farms: "chimYenFarms", unit: "nhà", farmUnit: "chủ" },
    { key: "dvKhac", label: "🦌 Động vật khác", total: "dvKhacTotal", farms: "dvKhacFarms", unit: "con/đàn", farmUnit: "hộ/CS" }
  ];

  function fmt(n) {
    if (n === null || n === undefined || isNaN(n)) return "0";
    return Number(n).toLocaleString("vi-VN");
  }
  function pct(part, whole) {
    if (!whole || whole <= 0) return "—";
    return (part * 100 / whole).toFixed(1).replace(".", ",") + "%";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function isUnassigned(w) { return /chưa gắn xã/i.test(w.wardName || ""); }

  function sumRows(rows, sp) {
    var total = 0, farms = 0, wardsWith = 0;
    rows.forEach(function (w) {
      total += Number(w[sp.total] || 0);
      farms += Number(w[sp.farms] || 0);
      if (!isUnassigned(w) && Number(w[sp.total] || 0) > 0) wardsWith++;
    });
    return { total: total, farms: farms, wardsWith: wardsWith };
  }

  /**
   * Vẽ panel chi tiết trạm vào container.
   * opts: { bundle, station, species, onSpecies(key) }
   */
  function render(container, opts) {
    if (!container) return;
    var bundle = opts.bundle || {};
    var station = String(opts.station || "ALL").toUpperCase();
    var speciesKey = opts.species || "heo";
    var rows = Array.isArray(bundle.wardBreakdown) ? bundle.wardBreakdown : [];

    if (!rows.length) {
      container.innerHTML =
        '<div class="border rounded-3 p-3 mb-3 bg-light small text-muted">' +
        'Chi tiết theo Trạm Khu vực sẽ hiện ở đây, dưới phần chung toàn thành phố, khi dữ liệu tổng đàn tải xong.</div>';
      return;
    }

    if (station === "ALL") {
      container.innerHTML =
        '<div class="border border-success-subtle rounded-3 p-3 mb-3 bg-success-subtle small">' +
        '<b>Đang xem: Toàn thành phố.</b> Chọn một Trạm Khu vực (KV1–KV9) ở ô chọn phía trên, ' +
        'số liệu chi tiết của trạm đó sẽ hiện ngay tại đây, dưới phần chung của cả thành phố. ' +
        'Nhấn vào thẻ từng loại vật nuôi để xem chi tiết loại đó.</div>';
      return;
    }

    var stRows = rows.filter(function (w) {
      return String(w.stationCode || "").toUpperCase() === station;
    });
    var stWards = stRows.filter(function (w) { return !isUnassigned(w); });
    var reported = stWards.filter(function (w) { return w.hasReport; }).length;
    var stInfo = (bundle.stationBreakdown || []).filter(function (s) {
      return String(s.stationCode || "").toUpperCase() === station;
    })[0] || {};
    var stName = stInfo.stationName ? " — " + esc(stInfo.stationName) : "";

    var bodyRows = SPECIES.map(function (sp) {
      var st = sumRows(stRows, sp);
      var city = sumRows(rows, sp);
      var active = sp.key === speciesKey;
      return '<tr data-td-species-row="' + sp.key + '" style="cursor:pointer"' +
        (active ? ' class="table-warning fw-bold"' : "") +
        ' title="Nhấn để xem chi tiết ' + esc(sp.label) + ' của ' + station + '">' +
        '<td>' + sp.label + (active
          ? ' <span class="badge bg-warning text-dark ms-1">● Đang xem</span>' : "") + '</td>' +
        '<td class="text-end fw-bold">' + fmt(st.total) + ' <span class="text-muted fw-normal small">' + sp.unit + '</span></td>' +
        '<td class="text-end">' + fmt(st.farms) + ' <span class="text-muted small">' + sp.farmUnit + '</span></td>' +
        '<td class="text-center">' + st.wardsWith + '/' + stWards.length + '</td>' +
        '<td class="text-end">' + pct(st.total, city.total) + '</td>' +
        '<td class="text-center">' + (active
          ? '<span class="badge bg-warning text-dark">Đang xem</span>'
          : '<span class="btn btn-sm btn-outline-primary py-0 px-2 fw-bold">Xem chi tiết</span>') + '</td></tr>';
    }).join("");

    var spSel = SPECIES.filter(function (s) { return s.key === speciesKey; })[0] || SPECIES[0];
    var stSel = sumRows(stRows, spSel);
    var top = stWards.filter(function (w) { return Number(w[spSel.total] || 0) > 0; })
      .sort(function (a, b) { return Number(b[spSel.total]) - Number(a[spSel.total]); })
      .slice(0, 10);
    var topHtml = top.length
      ? '<div class="table-responsive"><table class="table table-sm table-bordered bg-white align-middle mb-0" style="font-size:13px">' +
        '<thead class="table-light text-center"><tr><th>Xã / Phường / Đặc khu</th><th>Tổng đàn ' +
        esc(spSel.label) + '</th><th>' + spSel.farmUnit + '</th><th>Tỷ trọng trong trạm</th></tr></thead><tbody>' +
        top.map(function (w) {
          return '<tr><td class="fw-semibold">' + esc(w.wardName) + '</td>' +
            '<td class="text-end fw-bold">' + fmt(w[spSel.total]) + '</td>' +
            '<td class="text-end">' + fmt(w[spSel.farms]) + '</td>' +
            '<td class="text-end">' + pct(Number(w[spSel.total] || 0), stSel.total) + '</td></tr>';
        }).join("") + '</tbody></table></div>'
      : '<div class="small text-muted">Chưa có địa bàn nào của ' + station + ' có số liệu ' + esc(spSel.label) + ' kỳ này.</div>';

    container.innerHTML =
      '<div class="border border-success rounded-3 p-3 mb-3 bg-white">' +
      '<div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">' +
      '<h6 class="fw-bold text-success m-0">📍 Chi tiết Trạm ' + station + stName +
      ' <span class="badge bg-warning text-dark ms-1">● Đang xem: ' + station + '</span></h6>' +
      '<span class="small text-muted">Địa bàn đã báo cáo: <b>' + reported + '/' + stWards.length +
      '</b> xã/phường/đặc khu · Số chung toàn thành phố ở phía trên</span></div>' +
      '<div class="table-responsive"><table class="table table-sm table-bordered table-hover align-middle mb-2" style="font-size:13px">' +
      '<thead class="table-success text-center"><tr><th class="text-start">Loại vật nuôi</th><th>Tổng đàn của trạm</th>' +
      '<th>Hộ / Cơ sở</th><th>Địa bàn có đàn</th><th>Tỷ trọng toàn thành phố</th><th>Chi tiết</th></tr></thead>' +
      '<tbody>' + bodyRows + '</tbody></table></div>' +
      '<div class="small fw-bold text-primary mb-1">' + spSel.label + ' — 10 xã/phường lớn nhất của Trạm ' + station +
      ' <span class="badge bg-warning text-dark">● Đang xem</span></div>' + topHtml +
      '</div>';

    if (typeof opts.onSpecies === "function") {
      container.querySelectorAll("[data-td-species-row]").forEach(function (tr) {
        tr.addEventListener("click", function () { opts.onSpecies(tr.dataset.tdSpeciesRow); });
      });
    }
  }

  window.TdStationDetail = { SPECIES: SPECIES, render: render, fmt: fmt, pct: pct };
})();
