/* Dashboard báo cáo tháng nhập tay Tab 1–6: Quy mô, CNC, VietGAHP, Giá thành.
   Dùng chung trang chủ + Tổng đàn. Số lấy nguyên từ bundle, thiếu ghi chưa có. */
(function () {
  "use strict";
  function fmt(n) { return Number(n || 0).toLocaleString("vi-VN"); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var state = {}; // containerId -> block key đang xem

  function card(key, title, main, sub, active) {
    return '<div class="col-12 col-md-4"><div class="p-3 rounded-3 bg-light border h-100' +
      (active ? " species-card-active" : "") + '" data-bct-card="' + key +
      '" style="cursor:pointer" title="Nhấn để xem chi tiết">' +
      '<div class="small fw-bold text-success">' + title + '</div>' +
      '<div class="fs-5 fw-bold my-1">' + main + '</div>' +
      '<div class="small text-muted">' + sub + '</div></div></div>';
  }
  function table(head, rows) {
    if (!rows.length) return '<div class="small text-muted py-2">Chưa có số liệu.</div>';
    return '<div class="table-responsive"><table class="table table-sm table-bordered table-hover align-middle mb-0" style="font-size:13px">' +
      '<thead class="table-success text-center"><tr>' + head.map(function (h) { return "<th>" + h + "</th>"; }).join("") +
      "</tr></thead><tbody>" + rows.join("") + "</tbody></table></div>";
  }
  function detailQuyMo(b) {
    var rows = (b.scaleSummary || []).map(function (r) {
      return "<tr><td class='fw-bold'>" + esc(r.species) + "</td>" +
        [r.nongHoFarms, r.nongHoHerd, r.nhoFarms, r.nhoHerd, r.vuaFarms, r.vuaHerd,
         r.lonFarms, r.lonHerd, r.totalFarms, r.totalHerd].map(function (v, i) {
          return "<td class='text-end" + (i >= 8 ? " fw-bold bg-light" : "") + "'>" + fmt(v) + "</td>";
        }).join("") + "</tr>";
    });
    return table(["Loài", "Nông hộ (CS)", "Đàn", "Nhỏ (CS)", "Đàn", "Vừa (CS)", "Đàn",
      "Lớn (CS)", "Đàn", "Tổng CS", "Tổng đàn"], rows) +
      '<div class="small text-muted mt-1">Phân loại quy mô theo loài, toàn thành phố; tệp quy mô chưa tách theo trạm.</div>';
  }
  function detailCnc(b, station) {
    var c = b.cncSummary; if (!c) return '<div class="small text-muted py-2">Chưa có số liệu CNC.</div>';
    var rows = (c.byStation || []).filter(function (s) {
      return !station || station === "ALL" || s.stationCode === station;
    }).map(function (s) {
      return "<tr><td class='text-center fw-bold text-primary'>" + esc(s.stationCode) + "</td>" +
        [s.heoFarms, s.heoHerd, s.boFarms, s.boHerd, s.gcFarms, s.gcHerd].map(function (v) {
          return "<td class='text-end'>" + fmt(v) + "</td>"; }).join("") + "</tr>";
    });
    return table(["Trạm", "Heo CNC (CS)", "Đàn heo", "Bò CNC (CS)", "Đàn bò",
      "Gia cầm CNC (CS)", "Đàn gia cầm"], rows);
  }
  function detailVietGahp(b, station) {
    var v = b.vietgahpSummary; if (!v) return '<div class="small text-muted py-2">Chưa có số liệu VietGAHP.</div>';
    var gop = v.gop || {};
    var num = station && station !== "ALL" ? station.replace("KV", "") : null;
    var rows = (gop.byStation || []).filter(function (r) {
      return !num || new RegExp("Khu vực\\s*" + num + "\\b").test(r.name) || /Tổng cộng/.test(r.name);
    }).map(function (r) {
      return "<tr><td class='fw-bold'>" + esc(r.name) + "</td>" +
        [r.total, r.valid, r.heo, r.bo, r.ga, r.vit, r.expired, r.herd, r.herdPrev, r.diff]
          .map(function (x) { return "<td class='text-end'>" + fmt(x) + "</td>"; }).join("") + "</tr>";
    });
    var grp = (gop.byGroup || []).map(function (r) {
      return "<tr><td class='fw-bold'>" + esc(r.name) + "</td>" +
        [r.valid, r.expired, r.total, r.herd, r.herdPrev, r.diff]
          .map(function (x) { return "<td class='text-end'>" + fmt(x) + "</td>"; }).join("") +
        "<td class='text-end'>" + esc(r.pct || "") + "</td></tr>";
    });
    return '<div class="small fw-bold text-success mb-1">Theo trạm khu vực (cơ sở đang nuôi, loại ngưng/trống chuồng ' +
      fmt(v.inactiveCount) + ' cơ sở)</div>' +
      table(["Địa bàn", "Tổng CS", "Còn hạn", "Heo", "Bò", "Gà", "Vịt", "Hết hạn",
        "Tổng đàn", "Cùng kỳ", "Chênh lệch"], rows) +
      '<div class="small fw-bold text-success mt-2 mb-1">Theo nhóm vật nuôi</div>' +
      table(["Nhóm", "Còn hạn", "Hết hạn", "Tổng CS", "Tổng đàn", "Cùng kỳ", "Chênh lệch", "Tỷ lệ"], grp);
  }
  function detailGia(b) {
    var m = b.costMarketSummary; if (!m) return '<div class="small text-muted py-2">Chưa có số liệu giá thành, thị trường.</div>';
    var rows = (m.breakdown || []).map(function (r) {
      return "<tr><td>" + esc(r.item) + "</td><td class='text-end fw-semibold'>" + fmt(r.amount) +
        "</td><td class='text-center'>" + esc(r.pct) + "%</td></tr>";
    });
    return table(["Khoản chi phí", "Số tiền (đ)", "Tỷ trọng"], rows);
  }

  function render(container, opts) {
    if (!container) return;
    var b = (opts && opts.bundle) || {};
    var station = (opts && opts.station) || "ALL";
    var id = container.id || "bct";
    if (!state[id]) state[id] = "quymo";
    var active = state[id];
    var period = b.periodLabel || "theo Tab 1–6";
    var scale = b.scaleSummary || [];
    var scaleFarms = scale.reduce(function (a, r) { return a + Number(r.totalFarms || 0); }, 0);
    var c = b.cncSummary, v = b.vietgahpSummary, m = b.costMarketSummary;
    var cncFarms = c ? (c.heo.farms + c.bo.farms + c.giaCam.farms) : 0;
    var cncHerd = c ? (c.heo.herd + c.bo.herd + c.giaCam.herd) : 0;

    var html = '<div class="pt-3 mt-3 border-top">' +
      '<div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">' +
      '<div class="fw-bold text-success">📑 BÁO CÁO THÁNG NHẬP TAY TAB 1–6: QUY MÔ · CÔNG NGHỆ CAO · VIETGAHP · GIÁ THÀNH</div>' +
      '<div class="small text-muted">Nguồn nhập tay Tab 1–6 · Kỳ: ' + esc(period) +
      (station !== "ALL" ? " · Đang lọc " + esc(station) : " · Toàn thành phố") + "</div></div>" +
      '<div class="row g-2 mb-2">' +
      card("quymo", "🏭 QUY MÔ CHĂN NUÔI",
        scale.length ? fmt(scaleFarms) + " lượt cơ sở theo loài" : "Chưa có số liệu",
        scale.map(function (r) { return esc(r.species) + " " + fmt(r.totalFarms) + " CS"; }).join(" · ") || "Chưa có số liệu quy mô",
        active === "quymo") +
      card("cnc", "🤖 CHĂN NUÔI CÔNG NGHỆ CAO (CNC)",
        c ? fmt(cncFarms) + " cơ sở · " + fmt(cncHerd) + " con" : "Chưa có số liệu",
        c ? ("Heo " + fmt(c.heo.farms) + " CS (" + c.heo.pctOfCityHerd + "% đàn TP) · Bò " +
             fmt(c.bo.farms) + " CS · Gia cầm " + fmt(c.giaCam.farms) + " CS") : "Chưa có số liệu CNC",
        active === "cnc") +
      card("vietgahp", "🌿 VIETGAHP & HỮU CƠ",
        v ? fmt(v.totalValid) + " cơ sở còn hạn · " + fmt(v.totalValidHerd) + " con" : "Chưa có số liệu",
        v ? ("Tổng danh sách " + fmt(v.totalFacilities) + " CS · Hết hạn " + fmt(v.expiredCount) +
             " · Sắp hết hạn " + fmt(v.expiringSoonCount) + " · Ngưng/trống " + fmt(v.inactiveCount)) :
            "Chưa có số liệu VietGAHP",
        active === "vietgahp") +
      (m ? card("gia", "💰 GIÁ THÀNH & THỊ TRƯỜNG",
        fmt(m.costPerKg) + " đ/kg",
        "Giá bán " + fmt(m.sellLow) + " – " + fmt(m.sellHigh) + " đ/kg · Thức ăn " + fmt(m.feedAvg) + " đ/kg",
        active === "gia") : "") +
      "</div><div data-bct-detail>" +
      (active === "quymo" ? detailQuyMo(b) :
       active === "cnc" ? detailCnc(b, station) :
       active === "vietgahp" ? detailVietGahp(b, station) : detailGia(b)) +
      "</div></div>";
    container.innerHTML = html;
    container.querySelectorAll("[data-bct-card]").forEach(function (el) {
      el.addEventListener("click", function () {
        state[id] = el.dataset.bctCard;
        render(container, opts);
      });
    });
  }
  function renderQuick(container,opts){
    if(!container)return; var b=(opts&&opts.bundle)||{}; var period=b.periodLabel||"theo Tab 1–6";
    var scale=b.scaleSummary||[]; var scaleFarms=scale.reduce(function(a,r){return a+Number(r.totalFarms||0);},0);
    var c=b.cncSummary,v=b.vietgahpSummary,m=b.costMarketSummary;
    var cncFarms=c?(c.heo.farms+c.bo.farms+c.giaCam.farms):0; var cncHerd=c?(c.heo.herd+c.bo.herd+c.giaCam.herd):0;
    function qcard(title,val,sub,hash){return '<div class="col-12 col-md-3"><div class="p-3 rounded-3 bg-light border h-100"><div class="small fw-bold text-success">'+title+'</div><div class="fs-5 fw-bold my-1">'+val+'</div><div class="small text-muted">'+sub+'</div><a class="btn btn-sm btn-outline-success fw-bold mt-2" href="./tongdan.html#'+hash+'">Xem chi tiết →</a></div></div>';}
    container.innerHTML='<div class="pt-3 mt-1 border-top"><div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2"><div class="fw-bold text-success">📑 BÁO CÁO THÁNG NHẬP TAY TAB 1–6</div><div class="small text-muted">Nguồn nhập tay Tab 1–6 · Kỳ: '+esc(period)+' · Toàn thành phố</div></div><div class="row g-2">'
      +qcard("🏭 QUY MÔ CHĂN NUÔI",scale.length?fmt(scaleFarms)+" lượt cơ sở":"Chưa có số liệu",scale.map(function(r){return esc(r.species)+" "+fmt(r.totalFarms)+" CS";}).join(" · ")||"Chưa có số liệu quy mô","paneQuyMo")
      +qcard("🤖 CÔNG NGHỆ CAO",c?fmt(cncFarms)+" cơ sở · "+fmt(cncHerd)+" con":"Chưa có số liệu",c?("Heo "+fmt(c.heo.farms)+" CS · Bò "+fmt(c.bo.farms)+" CS · Gia cầm "+fmt(c.giaCam.farms)+" CS"):"Chưa có số liệu CNC","paneCnc")
      +qcard("🌿 VIETGAHP & HỮU CƠ",v?fmt(v.totalValid)+" cơ sở còn hạn":"Chưa có số liệu",v?("Tổng đàn "+fmt(v.totalValidHerd)+" con · Hết hạn "+fmt(v.expiredCount)+" · Sắp hết hạn "+fmt(v.expiringSoonCount)):"Chưa có số liệu VietGAHP","paneVietGahp")
      +qcard("💰 GIÁ THÀNH & THỊ TRƯỜNG",m?fmt(m.costPerKg)+" đ/kg":"Chưa có số liệu",m?("Giá bán "+fmt(m.sellLow)+" – "+fmt(m.sellHigh)+" đ/kg · Thức ăn "+fmt(m.feedAvg)+" đ/kg"):"Chưa có số liệu giá","paneGiaThanh")
      +'</div></div>';
  }
  window.TdBaoCaoThang = { render: render, renderQuick: renderQuick };
})();
