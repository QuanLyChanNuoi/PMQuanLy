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
      var cityWards = rows.filter(function (w) { return !isUnassigned(w); });
      var cityReported = cityWards.filter(function (w) { return w.hasReport; }).length;
      var spCity = SPECIES.filter(function (x) { return x.key === speciesKey; })[0] || SPECIES[0];
      var selCity = sumRows(rows, spCity);
      var cityBody = SPECIES.map(function (sp) {
        var c = sumRows(rows, sp);
        var active = sp.key === speciesKey;
        return '<tr data-td-species-row="' + sp.key + '" style="cursor:pointer"' +
          (active ? ' class="table-warning fw-bold"' : "") +
          ' title="Nhấn để xem chi tiết ' + esc(sp.label) + ' toàn thành phố">' +
          '<td>' + sp.label + (active
            ? ' <span class="badge bg-warning text-dark ms-1">● Đang xem</span>' : "") + '</td>' +
          '<td class="text-end fw-bold">' + fmt(c.total) + ' <span class="text-muted fw-normal small">' + sp.unit + '</span></td>' +
          '<td class="text-end">' + fmt(c.farms) + ' <span class="text-muted small">' + sp.farmUnit + '</span></td>' +
          '<td class="text-center">' + c.wardsWith + '/' + cityWards.length + '</td>' +
          '<td class="text-center">' + (active
            ? '<span class="badge bg-warning text-dark">Đang xem</span>'
            : '<span class="btn btn-sm btn-outline-primary py-0 px-2 fw-bold">Xem chi tiết</span>') + '</td></tr>';
      }).join("");
      var kvRows = [];
      for (var k = 1; k <= 9; k++) {
        var code = "KV" + k;
        var kRows = rows.filter(function (w) {
          return String(w.stationCode || "").toUpperCase() === code;
        });
        var kWards = kRows.filter(function (w) { return !isUnassigned(w); });
        var kSum = sumRows(kRows, spCity);
        var kInfo = (bundle.stationBreakdown || []).filter(function (x) {
          return String(x.stationCode || "").toUpperCase() === code;
        })[0] || {};
        kvRows.push('<tr><td class="fw-semibold">' + code +
          (kInfo.stationName ? ' <span class="text-muted small">' + esc(kInfo.stationName) + '</span>' : "") + '</td>' +
          '<td class="text-end fw-bold">' + fmt(kSum.total) + '</td>' +
          '<td class="text-end">' + fmt(kSum.farms) + '</td>' +
          '<td class="text-center">' + kSum.wardsWith + '/' + kWards.length + '</td>' +
          '<td class="text-end">' + pct(kSum.total, selCity.total) + '</td></tr>');
      }
      var unRows = rows.filter(isUnassigned);
      var unSum = sumRows(unRows, spCity);
      if (unSum.total > 0 || unSum.farms > 0) {
        kvRows.push('<tr class="table-light"><td class="fw-semibold">Chưa gắn địa bàn <span class="text-muted small">(đã tính trong tổng thành phố)</span></td>' +
          '<td class="text-end fw-bold">' + fmt(unSum.total) + '</td>' +
          '<td class="text-end">' + fmt(unSum.farms) + '</td>' +
          '<td class="text-center">—</td>' +
          '<td class="text-end">' + pct(unSum.total, selCity.total) + '</td></tr>');
      }
      kvRows.push('<tr class="table-success fw-bold"><td>Tổng tự động 168 địa bàn (đang kiểm chứng)</td>' +
        '<td class="text-end">' + fmt(selCity.total) + '</td>' +
        '<td class="text-end">' + fmt(selCity.farms) + '</td>' +
        '<td class="text-center">' + selCity.wardsWith + '/' + cityWards.length + '</td>' +
        '<td class="text-end">100%</td></tr>');
      var cityTop = cityWards.filter(function (w) { return Number(w[spCity.total] || 0) > 0; })
        .sort(function (a, b) { return Number(b[spCity.total]) - Number(a[spCity.total]); })
        .slice(0, 10);
      var cityTopHtml = cityTop.length
        ? '<div class="table-responsive"><table class="table table-sm table-bordered bg-white align-middle mb-0" style="font-size:13px">' +
          '<thead class="table-light text-center"><tr><th>Xã / Phường / Đặc khu</th><th>Trạm</th><th>Tổng đàn ' +
          esc(spCity.label) + '</th><th>' + spCity.farmUnit + '</th><th>Tỷ trọng toàn thành phố</th></tr></thead><tbody>' +
          cityTop.map(function (w) {
            return '<tr><td class="fw-semibold">' + esc(w.wardName) + '</td>' +
              '<td class="text-center">' + esc(String(w.stationCode || "").toUpperCase()) + '</td>' +
              '<td class="text-end fw-bold">' + fmt(w[spCity.total]) + '</td>' +
              '<td class="text-end">' + fmt(w[spCity.farms]) + '</td>' +
              '<td class="text-end">' + pct(Number(w[spCity.total] || 0), selCity.total) + '</td></tr>';
          }).join("") + '</tbody></table></div>'
        : '<div class="small text-muted">Chưa có địa bàn nào có số liệu ' + esc(spCity.label) + ' kỳ này.</div>';
      container.innerHTML =
        '<div class="border border-success rounded-3 p-3 mb-3 bg-white">' +
        '<div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">' +
        '<h6 class="fw-bold text-success m-0">🏙️ Chi tiết xã/phường toàn thành phố — nguồn tự động 168 (đang kiểm chứng) — ' + spCity.label +
        ' <span class="badge bg-warning text-dark ms-1">● Đang xem: Toàn thành phố</span></h6>' +
        '<span class="small text-muted">Địa bàn đã báo cáo: <b>' + cityReported + '/' + cityWards.length +
        '</b> xã/phường/đặc khu · Chọn KV1–KV9 ở ô chọn phía trên để xem riêng từng trạm</span></div>' +
        '<div class="row g-2 mb-2 text-center">' +
        '<div class="col-6 col-md-3"><div class="border rounded-3 p-2 bg-success-subtle"><div class="small text-muted">Tổng đàn toàn thành phố</div><div class="fw-bold fs-5">' + fmt(selCity.total) + ' <span class="small fw-normal">' + spCity.unit + '</span></div></div></div>' +
        '<div class="col-6 col-md-3"><div class="border rounded-3 p-2 bg-light"><div class="small text-muted">Hộ / Cơ sở</div><div class="fw-bold fs-5">' + fmt(selCity.farms) + ' <span class="small fw-normal">' + spCity.farmUnit + '</span></div></div></div>' +
        '<div class="col-6 col-md-3"><div class="border rounded-3 p-2 bg-light"><div class="small text-muted">Địa bàn có đàn</div><div class="fw-bold fs-5">' + selCity.wardsWith + '/' + cityWards.length + '</div></div></div>' +
        '<div class="col-6 col-md-3"><div class="border rounded-3 p-2 bg-light"><div class="small text-muted">Địa bàn đã báo cáo</div><div class="fw-bold fs-5">' + cityReported + '/' + cityWards.length + '</div></div></div>' +
        '</div>' +
        '<div class="table-responsive"><table class="table table-sm table-bordered table-hover align-middle mb-2" style="font-size:13px">' +
        '<thead class="table-success text-center"><tr><th class="text-start">Loại vật nuôi</th><th>Tổng đàn toàn thành phố</th>' +
        '<th>Hộ / Cơ sở</th><th>Địa bàn có đàn</th><th>Chi tiết</th></tr></thead>' +
        '<tbody>' + cityBody + '</tbody></table></div>' +
        '<div class="small fw-bold text-primary mb-1">' + spCity.label + ' — phân bổ theo Trạm Khu vực (KV1–KV9) ' +
        '<span class="badge bg-warning text-dark">● Đang xem</span></div>' +
        '<div class="table-responsive mb-2"><table class="table table-sm table-bordered bg-white align-middle mb-0" style="font-size:13px">' +
        '<thead class="table-light text-center"><tr><th class="text-start">Trạm Khu vực</th><th>Tổng đàn</th><th>' +
        spCity.farmUnit + '</th><th>Địa bàn có đàn</th><th>Tỷ trọng toàn thành phố</th></tr></thead>' +
        '<tbody>' + kvRows.join("") + '</tbody></table></div>' +
        '<div class="small fw-bold text-primary mb-1">' + spCity.label + ' — 10 xã/phường lớn nhất toàn thành phố</div>' +
        cityTopHtml + '</div>';
      if (typeof opts.onSpecies === "function") {
        container.querySelectorAll("[data-td-species-row]").forEach(function (tr) {
          tr.addEventListener("click", function () { opts.onSpecies(tr.dataset.tdSpeciesRow); });
        });
      }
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
      '</b> xã/phường/đặc khu · Chi tiết xã/phường từ tab 168 tự động — đang kiểm chứng</span></div>' +
      '<div class="table-responsive"><table class="table table-sm table-bordered table-hover align-middle mb-2" style="font-size:13px">' +
      '<thead class="table-success text-center"><tr><th class="text-start">Loại vật nuôi</th><th>Tổng đàn của trạm</th>' +
      '<th>Hộ / Cơ sở</th><th>Địa bàn có đàn</th><th>Tỷ trọng toàn thành phố</th><th>Chi tiết</th></tr></thead>' +
      '<tbody>' + bodyRows + '</tbody></table></div>' +
      '<div class="small fw-bold text-primary mb-1">' + spSel.label + ' — 10 xã/phường lớn nhất của Trạm ' + station +
      ' <span class="badge bg-warning text-dark">● Đang xem</span></div>' + topHtml +
      (function(){ var u=sumRows(stRows.filter(isUnassigned), spSel);
        return '<div class="small text-muted mt-2">Đối chiếu ' + esc(spSel.label) + ': tổng trạm <b>' + fmt(stSel.total) +
        '</b> = địa bàn đã gắn xã/phường <b>' + fmt(stSel.total - u.total) + '</b>' +
        (u.total>0 ? ' + chưa gắn địa bàn <b>' + fmt(u.total) + '</b> (' + fmt(u.farms) + ' ' + spSel.farmUnit + ')' : '') +
        '. Cộng 9 trạm và phần chưa gắn địa bàn bằng tổng tự động 168; đối chiếu với số nhập tay Tab 1–6 ở panel so sánh.</div>'; })() +
      '</div>';

    if (typeof opts.onSpecies === "function") {
      container.querySelectorAll("[data-td-species-row]").forEach(function (tr) {
        tr.addEventListener("click", function () { opts.onSpecies(tr.dataset.tdSpeciesRow); });
      });
    }
  }


  function manualTotals(bundle){
    var h=bundle.herdSummary||{}; var dv=h.dvKhac||{};
    var dvTotal=["huouSao","ngua","tho","khi","vet","ongMat","ongDu","ruoiLinhDen","chon"].reduce(function(a,k){return a+Number(dv[k]||0)},0);
    return {heo:Number((h.heo||{}).total||0),trauBo:Number((h.trauBo||{}).total||0),deCuu:Number((h.deCuu||{}).total||0),
      giaCam:Number((h.giaCam||{}).total||0),choMeo:Number((h.choMeo||{}).total||0),
      chimYen:Number((h.chimYen||{}).houses||0),dvKhac:dvTotal};
  }
  function manualStation(st, key){
    if(!st) return 0; var d=st.detail||{};
    if(key==="heo")return Number(st.heoTotal||0); if(key==="trauBo")return Number(st.trauBoTotal||0);
    if(key==="deCuu")return Number(st.deCuuTotal||0); if(key==="giaCam")return Number(st.giaCamTotal||0);
    if(key==="choMeo")return Number((d.choMeo||{}).total||0);
    if(key==="chimYen")return Number((d.chimYen||{}).houses||0);
    var dv=d.dvKhac||{}; return ["huouSao","ngua","tho","khi","vet","ongMat","ongDu","ruoiLinhDen","chon"].reduce(function(a,k){return a+Number(dv[k]||0)},0);
  }
  function renderCompare(container, opts){
    if(!container)return; var bundle=opts.bundle||{}; var rows=Array.isArray(bundle.wardBreakdown)?bundle.wardBreakdown:[];
    var manual=manualTotals(bundle); var station=String(opts.station||"ALL").toUpperCase();
    var body=SPECIES.map(function(sp){
      var auto=sumRows(rows,sp).total; var man=manual[sp.key]; var diff=auto-man;
      var pctDiff=man?diff*100/man:null; var match=man||auto?Math.max(0,100-Math.abs(man?diff*100/man:100)):100;
      var warn=Math.abs(diff)>0;
      return '<tr'+(warn?' class="table-warning"':' class="table-success"')+'><td class="fw-semibold">'+sp.label+'</td>'+
      '<td class="text-end fw-bold">'+fmt(man)+' '+sp.unit+'</td><td class="text-end fw-bold">'+fmt(auto)+' '+sp.unit+'</td>'+
      '<td class="text-end fw-bold '+(diff?'text-danger':'text-success')+'">'+(diff>0?'+':'')+fmt(diff)+'</td>'+
      '<td class="text-end">'+(pctDiff===null?'—':(pctDiff>0?'+':'')+pctDiff.toFixed(2).replace('.',',')+'%')+'</td>'+
      '<td class="text-end fw-bold">'+match.toFixed(2).replace('.',',')+'%</td>'+
      '<td class="text-center">'+(warn?'<span class="badge bg-warning text-dark">⚠️ Lệch</span>':'<span class="badge bg-success">✅ Khớp</span>')+'</td></tr>';
    }).join("");
    var stHtml="";
    if(station!=="ALL"){
      var st=(bundle.stationBreakdown||[]).filter(function(x){return String(x.stationCode).toUpperCase()===station})[0];
      var stRows=rows.filter(function(w){return String(w.stationCode||"").toUpperCase()===station});
      stHtml='<div class="small fw-bold text-primary mt-2 mb-1">So sánh riêng Trạm '+station+'</div>'+
      '<div class="table-responsive"><table class="table table-sm table-bordered bg-white mb-0" style="font-size:13px"><thead class="table-light text-center"><tr><th class="text-start">Loại</th><th>Nhập tay Tab 1–6</th><th>Tự động 168</th><th>Chênh lệch</th><th>Tỷ lệ khớp</th></tr></thead><tbody>'+
      SPECIES.map(function(sp){var man=manualStation(st,sp.key),auto=sumRows(stRows,sp).total,diff=auto-man;
        var match=man||auto?Math.max(0,100-Math.abs(man?diff*100/man:100)):100;
        return '<tr'+(diff?' class="table-warning"':'')+'><td>'+sp.label+'</td><td class="text-end">'+fmt(man)+'</td><td class="text-end">'+fmt(auto)+'</td><td class="text-end fw-bold '+(diff?'text-danger':'text-success')+'">'+(diff>0?'+':'')+fmt(diff)+'</td><td class="text-end">'+match.toFixed(2).replace('.',',')+'%</td></tr>'}).join("")+
      '</tbody></table></div>';
    }
    container.innerHTML='<div class="border border-warning rounded-3 p-3 mb-3 bg-white">'+
    '<h6 class="fw-bold text-dark mb-1">⚖️ So sánh tự động 168 (đang kiểm chứng) với nhập tay Tab 1–6 (số báo cáo chính thức)</h6>'+
    '<div class="small text-muted mb-2">Không cộng trộn hai nguồn. Chỉ khi khớp 100% mới chuyển hẳn sang báo cáo tự động. Kỳ nhập tay: <b>'+esc(bundle.periodLabel||"theo Tab 1–6")+'</b> · Kỳ tự động 168: <b>'+esc(bundle.selectedPeriod||"mới nhất")+'</b></div>'+
    '<div class="table-responsive"><table class="table table-sm table-bordered align-middle mb-0" style="font-size:13px"><thead class="table-warning text-center"><tr><th class="text-start">Loại vật nuôi</th><th>Nhập tay Tab 1–6</th><th>Tự động 168</th><th>Chênh lệch (tự động − nhập tay)</th><th>Chênh lệch %</th><th>Tỷ lệ khớp</th><th>Trạng thái</th></tr></thead><tbody>'+body+'</tbody></table></div>'+stHtml+'</div>';
  }

  window.TdStationDetail = { SPECIES: SPECIES, render: render, renderCompare: renderCompare, manualTotals: manualTotals, fmt: fmt, pct: pct };
})();
