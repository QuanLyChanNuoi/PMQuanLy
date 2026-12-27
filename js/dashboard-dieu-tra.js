// Dashboard dieu tra dung chung Trang chu + Dieu tra
function escHtml_(v){return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
// ================= DASHBOARD ĐIỀU TRA CHĂN NUÔI HÀNG QUÝ =================
// Tổng hợp từ dữ liệu phiếu thật (3 sheet Heo / Gia cầm / Trâu Bò Dê Cừu qua
// getAdminReportData) + tiến độ 9 trạm (getStationDashboardStats).
// Thiếu cột/dữ liệu thì ghi rõ "chưa có dữ liệu", không suy diễn số.
let DASH_RECORDS_ = null;      // null = chưa tải xong dữ liệu phiếu chi tiết
let DASH_RECORDS_ERR_ = "";
let DASH_LOADING_ = false;
let DASH_SECTION_ = "overview";
const DASH_SHEETS_ = ["Heo", "Gia cầm", "Trâu Bò Dê Cừu"];

function dashNorm_(s) {
  return String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/\s+/g, " ").trim();
}
function dashNum_(v) {
  if (typeof v === "number") return isFinite(v) ? v : 0;
  const s = String(v == null ? "" : v).trim().replace(/\./g, "").replace(",", ".");
  const n = parseFloat(s.replace(/[^0-9.\-]/g, ""));
  return isFinite(n) ? n : 0;
}
function dashFmt_(n) {
  if (n === null || n === undefined || !isFinite(n)) return "—";
  return Math.round(n).toLocaleString("vi-VN");
}
function dashEsc_(v) { return escHtml_(v); }
function dashFilters_() {
  const g = id => { const e = document.getElementById(id); return e ? e.value : "ALL"; };
  return { year: g("dashFilterYear"), quarter: g("dashFilterQuarter"), station: g("dashFilterStation"), ward: g("dashFilterWard") };
}
function dashCall_(fn, args) {
  return new Promise(function(resolve, reject) {
    try {
      google.script.run.withSuccessHandler(resolve).withFailureHandler(reject)[fn].apply(null, args);
    } catch (e) { reject(e); }
  });
}

function loadDashboardStats() {
  const f = dashFilters_();
  dashCall_("getStationDashboardStats", [f.year, f.quarter])
    .then(function(res) { renderDashboardData(res); })
    .catch(function(err) {
      const tb = document.getElementById("dashboardTableBody");
      if (tb) tb.innerHTML = '<tr><td colspan="8" class="text-center text-danger py-2">Lỗi tải tiến độ trạm: ' + dashEsc_(err && err.message) + "</td></tr>";
    });
  if (DASH_RECORDS_ === null && !DASH_LOADING_) dashLoadRecords_();
  else dashRenderAll_();
}

function dashLoadRecords_() {
  DASH_LOADING_ = true;
  const jobs = DASH_SHEETS_.map(function(sheet) {
    const cols = (typeof SCHEMAS !== "undefined" && SCHEMAS[sheet]) ? SCHEMAS[sheet] : [];
    const idx = cols.map(function(c, i) { return c.colIndex ? c.colIndex - 1 : i; });
    return dashCall_("getAdminReportData", [sheet, idx]).then(function(res) {
      return { sheet: sheet, res: res };
    }).catch(function(err) { return { sheet: sheet, err: err }; });
  });
  Promise.all(jobs).then(function(out) {
    DASH_LOADING_ = false;
    const records = [], errs = [];
    out.forEach(function(o) {
      if (o.err || !o.res || !o.res.success) {
        errs.push(o.sheet + ": " + ((o.err && o.err.message) || (o.res && o.res.message) || "không nhận được dữ liệu"));
        return;
      }
      const headers = o.res.colHeaders || [];
      (o.res.dataRows || []).forEach(function(row) {
        if (!row || !row.some(function(c) { return String(c == null ? "" : c).trim() !== ""; })) return;
        records.push(dashParseRecord_(o.sheet, headers, row));
      });
    });
    DASH_RECORDS_ = records;
    DASH_RECORDS_ERR_ = errs.join("; ");
    dashPopulateWardFilter_();
    dashRenderAll_();
  });
}

function dashFindCol_(normHeaders, patterns, exclude) {
  for (let p = 0; p < patterns.length; p++) {
    for (let i = 0; i < normHeaders.length; i++) {
      if (exclude && exclude.test(normHeaders[i])) continue;
      if (patterns[p].test(normHeaders[i])) return i;
    }
  }
  return -1;
}
function dashParseRecord_(sheet, headers, row) {
  const nh = headers.map(dashNorm_);
  const get = function(patterns, exclude) {
    const i = dashFindCol_(nh, patterns, exclude);
    return i >= 0 ? row[i] : "";
  };
  const stationRaw = String(get([/^ma tram/, /tram khu vuc/, /^tram/]) || "");
  const kv = stationRaw.toUpperCase().match(/KV\s*([1-9])/);
  const rec = {
    sheet: sheet,
    year: String(get([/^nam/]) || "").replace(/[^0-9]/g, ""),
    quarter: String(get([/^quy/]) || "").replace(/[^0-9]/g, ""),
    station: kv ? "KV" + kv[1] : "",
    ward: String(get([/xa\/phuong/, /xa phuong/, /^xa/, /^phuong/, /dia ban/]) || "").trim(),
    facility: String(get([/ten co so/, /ten don vi/, /chu co so/, /ho va ten/, /^ho ten/]) || "").trim(),
    status: String(get([/trang thai/]) || "").trim(),
    dateRaw: String(get([/ngay dieu tra/, /ngay bao cao/, /thoi gian/, /ngay tao/, /^ngay/]) || "").trim(),
    herd: 0, species: {}, breeds: {}, breedText: []
  };
  // Tổng đàn + chi tiết loài: cột "Tổng đàn X (con)" / "Tổng X (con)", tránh cột con chi tiết.
  const totalCols = [];
  nh.forEach(function(h, i) {
    if (/^tong dan /.test(h) || /^tong (trau|bo|de|cuu|gia cam|heo)( \(con\))?$/.test(h)) {
      totalCols.push({ header: headers[i], norm: h, value: dashNum_(row[i]) });
    }
  });
  if (sheet === "Heo") {
    const t = totalCols.filter(function(c) { return /heo/.test(c.norm); })[0];
    rec.herd = t ? t.value : 0;
    rec.species["Heo"] = rec.herd;
  } else {
    totalCols.forEach(function(c) {
      const label = String(c.header).replace(/^Tổng đàn\s*/i, "").replace(/^Tổng\s*/i, "").replace(/\s*\(con\)\s*$/i, "").trim();
      if (label) rec.species[label] = (rec.species[label] || 0) + c.value;
      rec.herd += c.value;
    });
  }
  // Giống: cột số có chữ "giống" cộng theo tên cột; cột chữ ghi tên giống đếm cơ sở.
  nh.forEach(function(h, i) {
    if (!/giong|yorkshire|landrace|pietrain|duroc|2 mau|3 mau|4 mau|thuan|thuong pham|boer|saanen|alpine|bach thao|phan rang|dorper|beetal|jumnapari|barbari/.test(h)) return;
    const v = row[i];
    if (typeof v === "number" || /^[\d.,\s]+$/.test(String(v || "").trim())) {
      const n = dashNum_(v);
      if (n > 0) rec.breeds[headers[i]] = (rec.breeds[headers[i]] || 0) + n;
    } else if (String(v || "").trim()) {
      String(v).split(/[,;]/).forEach(function(t) {
        t = t.trim(); if (t) rec.breedText.push(t);
      });
    }
  });
  rec.confirmed = /xac nhan|da duyet|hoan thanh/i.test(dashNorm_(rec.status)) && !/cho|chua/i.test(dashNorm_(rec.status));
  rec.pending = !rec.confirmed;
  return rec;
}

function dashFiltered_(periodOverride) {
  const f = dashFilters_();
  const year = periodOverride ? periodOverride.year : f.year;
  const quarter = periodOverride ? periodOverride.quarter : f.quarter;
  return (DASH_RECORDS_ || []).filter(function(r) {
    if (year !== "ALL" && r.year && r.year !== String(year)) return false;
    if (year !== "ALL" && !r.year) return false;
    if (quarter !== "ALL" && r.quarter !== String(quarter)) return false;
    if (f.station !== "ALL" && r.station !== f.station) return false;
    if (f.ward !== "ALL" && dashNorm_(r.ward) !== dashNorm_(f.ward)) return false;
    return true;
  });
}
function dashHerdBySheet_(records) {
  const out = { "Heo": 0, "Gia cầm": 0, "Trâu Bò Dê Cừu": 0 };
  records.forEach(function(r) { out[r.sheet] = (out[r.sheet] || 0) + r.herd; });
  return out;
}
function dashPopulateWardFilter_() {
  const sel = document.getElementById("dashFilterWard");
  if (!sel) return;
  const cur = sel.value;
  const wards = {};
  (DASH_RECORDS_ || []).forEach(function(r) { if (r.ward) wards[r.ward] = 1; });
  if (typeof DIA_BAN_LIST !== "undefined") DIA_BAN_LIST.forEach(function(d) { if (d.xaPhuong) wards[d.xaPhuong] = 1; });
  const list = Object.keys(wards).sort(function(a, b) { return a.localeCompare(b, "vi"); });
  sel.innerHTML = '<option value="ALL">Tất cả xã/phường</option>' + list.map(function(w) {
    return '<option value="' + dashEsc_(w) + '">' + dashEsc_(w) + "</option>";
  }).join("");
  sel.value = list.indexOf(cur) >= 0 ? cur : "ALL";
}
function switchDashSection_(name, btn) {
  DASH_SECTION_ = name;
  document.querySelectorAll(".dash-nav-btn").forEach(function(b) {
    const on = b.getAttribute("data-dash-section") === name;
    b.classList.toggle("btn-primary", on);
    b.classList.toggle("btn-outline-primary", !on);
  });
  ["overview", "progress", "species", "breed", "compare", "quality"].forEach(function(s) {
    const el = document.getElementById("dashSection_" + s);
    if (el) el.classList.toggle("d-none", s !== name);
  });
}
function dashNoData_(msg) {
  return '<div class="alert alert-warning py-2 px-3 small mb-0">⚠️ ' + dashEsc_(msg) + "</div>";
}
function dashDeltaHtml_(cur, prev, label) {
  if (prev === null || prev === undefined) return '<span class="text-muted">' + label + ": chưa có dữ liệu kỳ so sánh</span>";
  if (!prev) return '<span class="text-muted">' + label + ": kỳ so sánh bằng 0, không tính %</span>";
  const pct = ((cur - prev) / prev) * 100;
  const cls = pct > 0 ? "text-success" : (pct < 0 ? "text-danger" : "text-muted");
  const sign = pct > 0 ? "+" : "";
  return '<span class="' + cls + ' fw-bold">' + label + ": " + sign + pct.toFixed(1).replace(".", ",") + "%</span>" +
    ' <span class="text-muted">(' + dashFmt_(prev) + " → " + dashFmt_(cur) + ")</span>";
}
function dashPrevPeriods_() {
  const f = dashFilters_();
  if (f.year === "ALL" || f.quarter === "ALL") return null;
  const y = parseInt(f.year, 10), q = parseInt(f.quarter, 10);
  return {
    prevQ: q > 1 ? { year: String(y), quarter: String(q - 1) } : { year: String(y - 1), quarter: "4" },
    sameQ: { year: String(y - 1), quarter: String(q) }
  };
}

function dashRenderAll_() {
  const note = document.getElementById("dashDataNote");
  if (DASH_RECORDS_ === null) {
    if (note) note.innerHTML = "⏳ Đang tải dữ liệu phiếu chi tiết để tính tổng đàn, giống và chất lượng...";
    return;
  }
  if (note) {
    note.innerHTML = DASH_RECORDS_ERR_
      ? "⚠️ Chưa tải đủ dữ liệu phiếu chi tiết (" + dashEsc_(DASH_RECORDS_ERR_) + "). Phần tiến độ phiếu theo trạm vẫn hiển thị; tổng đàn/giống/chất lượng chỉ tính trên phiếu đã tải được (" + dashFmt_(DASH_RECORDS_.length) + " phiếu)."
      : "Dữ liệu tính trực tiếp từ " + dashFmt_(DASH_RECORDS_.length) + " phiếu điều tra đã lưu (Heo, Gia cầm, Trâu Bò Dê Cừu).";
  }
  const records = dashFiltered_();
  dashRenderOverview_(records);
  dashRenderSpecies_(records);
  dashRenderBreed_(records);
  dashRenderCompare_(records);
  dashRenderQuality_(records);
}

function dashRenderOverview_(records) {
  const el = document.getElementById("dashOverviewBody");
  if (!el) return;
  const total = records.length;
  const confirmed = records.filter(function(r) { return r.confirmed; }).length;
  const pending = total - confirmed;
  const facilities = {};
  records.forEach(function(r) { if (r.facility) facilities[dashNorm_(r.facility) + "|" + dashNorm_(r.ward)] = 1; });
  const herd = dashHerdBySheet_(records);
  const periods = dashPrevPeriods_();
  let deltaHtml = '<span class="text-muted">Chọn Năm và Quý cụ thể để xem biến động quý trước và cùng kỳ.</span>';
  if (periods) {
    const prevHerd = dashHerdBySheet_(dashFiltered_(periods.prevQ));
    const sameHerd = dashHerdBySheet_(dashFiltered_(periods.sameQ));
    const curAll = herd["Heo"] + herd["Gia cầm"] + herd["Trâu Bò Dê Cừu"];
    deltaHtml = dashDeltaHtml_(curAll, prevHerd["Heo"] + prevHerd["Gia cầm"] + prevHerd["Trâu Bò Dê Cừu"], "So với quý trước") +
      "<br>" + dashDeltaHtml_(curAll, sameHerd["Heo"] + sameHerd["Gia cầm"] + sameHerd["Trâu Bò Dê Cừu"], "So với cùng kỳ năm trước");
  }
  const card = function(label, value, cls) {
    return '<div class="col-6 col-md-3"><div class="p-2 rounded-3 border text-center h-100 ' + cls + '">' +
      '<div class="small fw-semibold">' + label + '</div><div class="fs-5 fw-bold">' + value + "</div></div></div>";
  };
  el.innerHTML =
    '<div class="row g-2 mb-2">' +
    card("Tổng số phiếu", dashFmt_(total), "bg-primary text-white") +
    card("✅ Đã duyệt", dashFmt_(confirmed), "bg-light text-success") +
    card("⏳ Chờ duyệt", dashFmt_(pending), "bg-light text-danger") +
    card("Tỷ lệ hoàn thành", total ? Math.round(confirmed / total * 100) + "%" : "—", "bg-light text-primary") +
    card("Cơ sở đã kê khai", dashFmt_(Object.keys(facilities).length), "bg-light") +
    card("🐖 Tổng đàn heo (con)", dashFmt_(herd["Heo"]), "bg-primary-subtle text-primary border-primary-subtle") +
    card("🐓 Tổng đàn gia cầm (con)", dashFmt_(herd["Gia cầm"]), "bg-success-subtle text-success border-success-subtle") +
    card("🐂 Trâu bò dê cừu (con)", dashFmt_(herd["Trâu Bò Dê Cừu"]), "bg-warning-subtle text-dark border-warning-subtle") +
    "</div>" +
    '<div class="small border rounded-3 p-2 bg-white"><b>Biến động tổng đàn:</b><br>' + deltaHtml + "</div>" +
    (total === 0 ? '<div class="mt-2">' + dashNoData_("Không có phiếu nào khớp bộ lọc hiện tại.") + "</div>" : "");
  // Đồng bộ thẻ KPI cũ ở mục Tiến độ
  const set = function(id, v) { const e = document.getElementById(id); if (e) e.innerText = dashFmt_(v); };
  if (total > 0) {
    set("kpiTotalAll", total); set("kpiTotalConfirmed", confirmed); set("kpiTotalPending", pending);
    set("kpiTotalHeo", records.filter(function(r) { return r.sheet === "Heo"; }).length);
    set("kpiTotalGiaCam", records.filter(function(r) { return r.sheet === "Gia cầm"; }).length);
    set("kpiTotalTrauBo", records.filter(function(r) { return r.sheet === "Trâu Bò Dê Cừu"; }).length);
  }
}

function dashRenderSpecies_(records) {
  const el = document.getElementById("dashSpeciesBody");
  if (!el) return;
  const bySpecies = {}, byStationSpecies = {};
  records.forEach(function(r) {
    Object.keys(r.species).forEach(function(sp) {
      bySpecies[sp] = (bySpecies[sp] || 0) + r.species[sp];
      const k = (r.station || "Chưa ghi trạm") + "|" + sp;
      byStationSpecies[k] = (byStationSpecies[k] || 0) + r.species[sp];
    });
  });
  const species = Object.keys(bySpecies).sort(function(a, b) { return bySpecies[b] - bySpecies[a]; });
  if (!species.length) { el.innerHTML = dashNoData_("Chưa có dữ liệu tổng đàn theo loài trong bộ lọc hiện tại."); return; }
  const grand = species.reduce(function(s, sp) { return s + bySpecies[sp]; }, 0);
  let html = '<div class="table-responsive"><table class="table table-sm table-bordered table-hover align-middle mb-2" style="font-size:13.5px">' +
    '<thead class="table-light text-center"><tr><th class="text-start">Loài / nhóm đàn</th><th>Tổng đàn (con)</th><th>Tỷ trọng</th></tr></thead><tbody>';
  species.forEach(function(sp) {
    html += "<tr><td class='fw-semibold'>" + dashEsc_(sp) + "</td><td class='text-end fw-bold'>" + dashFmt_(bySpecies[sp]) +
      "</td><td class='text-center'>" + (grand ? (bySpecies[sp] / grand * 100).toFixed(1).replace(".", ",") + "%" : "—") + "</td></tr>";
  });
  html += "</tbody></table></div>";
  html += '<div class="fw-bold text-primary small mb-1">Chi tiết theo trạm</div><div class="table-responsive">' +
    '<table class="table table-sm table-bordered align-middle mb-0" style="font-size:13px"><thead class="table-light text-center"><tr><th>Trạm</th>' +
    species.map(function(sp) { return "<th>" + dashEsc_(sp) + "</th>"; }).join("") + "</tr></thead><tbody>";
  ["KV1","KV2","KV3","KV4","KV5","KV6","KV7","KV8","KV9","Chưa ghi trạm"].forEach(function(st) {
    const vals = species.map(function(sp) { return byStationSpecies[st + "|" + sp] || 0; });
    if (!vals.some(function(v) { return v > 0; })) return;
    html += "<tr><td class='text-center fw-bold text-primary'>" + st + "</td>" +
      vals.map(function(v) { return "<td class='text-end'>" + dashFmt_(v) + "</td>"; }).join("") + "</tr>";
  });
  el.innerHTML = html + "</tbody></table></div>";
}

function dashRenderBreed_(records) {
  const el = document.getElementById("dashBreedBody");
  if (!el) return;
  const numeric = {}, textCount = {};
  let missing = 0;
  records.forEach(function(r) {
    const hasNum = Object.keys(r.breeds).length > 0;
    Object.keys(r.breeds).forEach(function(k) { numeric[k] = (numeric[k] || 0) + r.breeds[k]; });
    r.breedText.forEach(function(t) { textCount[t] = (textCount[t] || 0) + 1; });
    if (!hasNum && !r.breedText.length) missing++;
  });
  const numKeys = Object.keys(numeric).sort(function(a, b) { return numeric[b] - numeric[a]; });
  const txtKeys = Object.keys(textCount).sort(function(a, b) { return textCount[b] - textCount[a]; });
  if (!numKeys.length && !txtKeys.length) {
    el.innerHTML = dashNoData_("Phiếu trong bộ lọc chưa ghi giống (" + dashFmt_(missing) + " phiếu chưa ghi giống).");
    return;
  }
  let html = "";
  if (numKeys.length) {
    const grand = numKeys.reduce(function(s, k) { return s + numeric[k]; }, 0);
    html += '<div class="fw-bold text-primary small mb-1">Cơ cấu giống theo số con ghi trong phiếu</div>' +
      '<div class="table-responsive"><table class="table table-sm table-bordered table-hover align-middle mb-2" style="font-size:13.5px">' +
      '<thead class="table-light text-center"><tr><th class="text-start">Giống / nhóm giống</th><th>Số con</th><th>Tỷ trọng</th></tr></thead><tbody>' +
      numKeys.map(function(k) {
        return "<tr><td class='fw-semibold'>" + dashEsc_(k) + "</td><td class='text-end fw-bold'>" + dashFmt_(numeric[k]) +
          "</td><td class='text-center'>" + (grand ? (numeric[k] / grand * 100).toFixed(1).replace(".", ",") + "%" : "—") + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }
  if (txtKeys.length) {
    html += '<div class="fw-bold text-primary small mb-1">Tên giống ghi trong phiếu (số phiếu có ghi)</div>' +
      '<div class="table-responsive"><table class="table table-sm table-bordered align-middle mb-2" style="font-size:13.5px">' +
      '<thead class="table-light text-center"><tr><th class="text-start">Tên giống</th><th>Số phiếu</th></tr></thead><tbody>' +
      txtKeys.slice(0, 30).map(function(k) {
        return "<tr><td class='fw-semibold'>" + dashEsc_(k) + "</td><td class='text-center fw-bold'>" + dashFmt_(textCount[k]) + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }
  html += '<div class="small text-muted">Phiếu chưa ghi giống: <b>' + dashFmt_(missing) + "</b> / " + dashFmt_(records.length) + " phiếu.</div>";
  el.innerHTML = html;
}

function dashRenderCompare_(records) {
  const el = document.getElementById("dashCompareBody");
  if (!el) return;
  const periods = dashPrevPeriods_();
  if (!periods) { el.innerHTML = dashNoData_("Chọn Năm và Quý cụ thể ở bộ lọc để so sánh quý trước và cùng kỳ năm trước."); return; }
  const cur = dashHerdBySheet_(records);
  const prev = dashHerdBySheet_(dashFiltered_(periods.prevQ));
  const same = dashHerdBySheet_(dashFiltered_(periods.sameQ));
  const prevCount = dashFiltered_(periods.prevQ).length;
  const sameCount = dashFiltered_(periods.sameQ).length;
  const rows = ["Heo", "Gia cầm", "Trâu Bò Dê Cừu"].map(function(sheet) {
    return "<tr><td class='fw-semibold'>" + sheet + "</td><td class='text-end fw-bold'>" + dashFmt_(cur[sheet]) + "</td>" +
      "<td class='small'>" + (prevCount ? dashDeltaHtml_(cur[sheet], prev[sheet], "Quý trước") : '<span class="text-muted">Quý trước: chưa có phiếu</span>') + "</td>" +
      "<td class='small'>" + (sameCount ? dashDeltaHtml_(cur[sheet], same[sheet], "Cùng kỳ") : '<span class="text-muted">Cùng kỳ: chưa có phiếu</span>') + "</td></tr>";
  }).join("");
  el.innerHTML = '<div class="table-responsive"><table class="table table-sm table-bordered align-middle mb-0" style="font-size:13.5px">' +
    '<thead class="table-light text-center"><tr><th class="text-start">Nhóm đàn</th><th>Kỳ này (con)</th><th>So với quý trước</th><th>So với cùng kỳ năm trước</th></tr></thead>' +
    "<tbody>" + rows + "</tbody></table></div>" +
    '<div class="small text-muted mt-1">Số phiếu kỳ so sánh: quý trước ' + dashFmt_(prevCount) + " phiếu, cùng kỳ " + dashFmt_(sameCount) + " phiếu. Kỳ nào chưa có phiếu thì không tính biến động.</div>";
}

function dashRenderQuality_(records) {
  const el = document.getElementById("dashQualityBody");
  if (!el) return;
  if (!records.length) { el.innerHTML = dashNoData_("Không có phiếu nào khớp bộ lọc để kiểm tra chất lượng."); return; }
  const missingFacility = records.filter(function(r) { return !r.facility; }).length;
  const missingWard = records.filter(function(r) { return !r.ward; }).length;
  const missingStation = records.filter(function(r) { return !r.station; }).length;
  const zeroHerd = records.filter(function(r) { return !(r.herd > 0); }).length;
  const seen = {}, dup = [];
  records.forEach(function(r) {
    const k = [r.sheet, dashNorm_(r.facility), dashNorm_(r.ward), r.year, r.quarter].join("|");
    if (r.facility && seen[k]) dup.push(r); else seen[k] = 1;
  });
  const herds = records.map(function(r) { return r.herd; }).filter(function(v) { return v > 0; }).sort(function(a, b) { return a - b; });
  const median = herds.length ? herds[Math.floor(herds.length / 2)] : 0;
  const anomaly = median ? records.filter(function(r) { return r.herd > median * 20; }) : [];
  const now = Date.now();
  const oldPending = records.filter(function(r) {
    if (!r.pending || !r.dateRaw) return false;
    const m = r.dateRaw.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    const d = m ? new Date(+m[3], +m[2] - 1, +m[1]).getTime() : Date.parse(r.dateRaw);
    return isFinite(d) && (now - d) > 14 * 24 * 3600 * 1000;
  });
  const wardsWith = {};
  records.forEach(function(r) { if (r.ward) wardsWith[dashNorm_(r.ward)] = 1; });
  let wardNote = "Chưa đủ danh mục địa bàn để đối chiếu xã/phường chưa kê khai.";
  if (typeof DIA_BAN_LIST !== "undefined" && DIA_BAN_LIST.length) {
    const missingWards = DIA_BAN_LIST.filter(function(d) { return d.xaPhuong && !wardsWith[dashNorm_(d.xaPhuong)]; });
    wardNote = "Địa bàn chưa có phiếu trong bộ lọc: <b>" + dashFmt_(missingWards.length) + "</b> / " + dashFmt_(DIA_BAN_LIST.length) +
      (missingWards.length ? " (ví dụ: " + missingWards.slice(0, 8).map(function(d) { return dashEsc_(d.xaPhuong); }).join(", ") + (missingWards.length > 8 ? "..." : "") + ")" : "");
  }
  const item = function(label, n, cls) {
    return '<div class="col-6 col-md-4"><div class="p-2 rounded-3 border text-center h-100 ' + (n > 0 ? cls : "bg-light text-success") + '">' +
      '<div class="small fw-semibold">' + label + '</div><div class="fs-5 fw-bold">' + dashFmt_(n) + "</div></div></div>";
  };
  el.innerHTML = '<div class="row g-2 mb-2">' +
    item("Phiếu thiếu tên cơ sở", missingFacility, "bg-warning-subtle text-dark") +
    item("Phiếu thiếu xã/phường", missingWard, "bg-warning-subtle text-dark") +
    item("Phiếu thiếu trạm KV", missingStation, "bg-warning-subtle text-dark") +
    item("Phiếu tổng đàn bằng 0 / trống", zeroHerd, "bg-warning-subtle text-dark") +
    item("Phiếu nghi trùng cơ sở + kỳ", dup.length, "bg-danger-subtle text-danger") +
    item("Chờ duyệt trên 14 ngày", oldPending.length, "bg-danger-subtle text-danger") +
    item("Tổng đàn bất thường (>20 lần trung vị)", anomaly.length, "bg-danger-subtle text-danger") +
    "</div>" +
    '<div class="small border rounded-3 p-2 bg-white">' + wardNote + "</div>" +
    (dup.length ? '<div class="small mt-2"><b>Nghi trùng:</b> ' + dup.slice(0, 10).map(function(r) {
      return dashEsc_(r.facility) + " (" + dashEsc_(r.sheet) + ", " + dashEsc_(r.ward || "chưa ghi xã") + ")";
    }).join("; ") + "</div>" : "") +
    (anomaly.length ? '<div class="small mt-1"><b>Bất thường:</b> ' + anomaly.slice(0, 10).map(function(r) {
      return dashEsc_(r.facility || "Chưa ghi tên cơ sở") + " — " + dashFmt_(r.herd) + " con (" + dashEsc_(r.sheet) + ")";
    }).join("; ") + "</div>" : "");
}

function dashExportRows_() {
  const records = dashFiltered_();
  const herd = dashHerdBySheet_(records);
  const confirmed = records.filter(function(r) { return r.confirmed; }).length;
  const f = dashFilters_();
  const rows = [
    ["DASHBOARD ĐIỀU TRA CHĂN NUÔI HÀNG QUÝ"],
    ["Bộ lọc", "Năm: " + f.year, "Quý: " + f.quarter, "Trạm: " + f.station, "Xã/phường: " + f.ward],
    ["Tổng số phiếu", records.length, "Đã duyệt", confirmed, "Chờ duyệt", records.length - confirmed],
    ["Tổng đàn heo (con)", herd["Heo"], "Tổng đàn gia cầm (con)", herd["Gia cầm"], "Trâu bò dê cừu (con)", herd["Trâu Bò Dê Cừu"]],
    [],
    ["Mẫu phiếu", "Cơ sở", "Xã/phường", "Trạm", "Năm", "Quý", "Trạng thái", "Tổng đàn (con)"]
  ];
  records.forEach(function(r) {
    rows.push([r.sheet, r.facility, r.ward, r.station, r.year, r.quarter, r.status, r.herd]);
  });
  return rows;
}
function exportDashExcel_() {
  if (DASH_RECORDS_ === null) { alert("Dữ liệu phiếu đang tải, vui lòng chờ rồi xuất lại."); return; }
  const rows = dashExportRows_();
  const f = dashFilters_();
  const name = "Dashboard_DieuTra_" + f.year + "_Q" + f.quarter + "_" + f.station + ".xlsx";
  if (typeof XLSX !== "undefined") {
    const ws = XLSX.utils.aoa_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Dashboard");
    XLSX.writeFile(wb, name);
  } else {
    const csv = rows.map(function(r) {
      return r.map(function(c) { return '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = name.replace(".xlsx", ".csv");
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
function printDashReport_() {
  const area = document.getElementById("portalDashboardArea");
  if (!area) return;
  const w = window.open("", "_blank");
  if (!w) { alert("Trình duyệt chặn cửa sổ in. Vui lòng cho phép mở cửa sổ mới rồi thử lại."); return; }
  const f = dashFilters_();
  w.document.write("<html><head><meta charset='utf-8'><title>Dashboard điều tra chăn nuôi hàng quý</title>" +
    "<link href='https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css' rel='stylesheet'>" +
    "<style>body{font-family:Arial,sans-serif;padding:16px} .d-none{display:block !important} button,select{display:none !important}</style></head><body>" +
    "<h4>DASHBOARD ĐIỀU TRA CHĂN NUÔI HÀNG QUÝ THEO TRẠM KHU VỰC (KV1 – KV9)</h4>" +
    "<p>Năm: " + dashEsc_(f.year) + " · Quý: " + dashEsc_(f.quarter) + " · Trạm: " + dashEsc_(f.station) +
    " · Xã/phường: " + dashEsc_(f.ward) + " · In lúc: " + new Date().toLocaleString("vi-VN") + "</p>" +
    area.innerHTML + "</body></html>");
  w.document.close();
  setTimeout(function() { w.focus(); w.print(); }, 600);
}

function renderDashboardData(res) {
  const tbody = document.getElementById("dashboardTableBody");
  if (!res || !res.success) {
    if (tbody) tbody.innerHTML = '<tr><td colspan="8" class="text-center text-danger py-3">Lỗi tải dữ liệu tiến độ trạm.</td></tr>';
    return;
  }
  const s = res.summary || {};
  if (DASH_RECORDS_ === null || !DASH_RECORDS_.length) {
    const set = function(id, v) { const e = document.getElementById(id); if (e) e.innerText = dashFmt_(v || 0); };
    set("kpiTotalAll", s.totalAll); set("kpiTotalHeo", s.totalHeo); set("kpiTotalGiaCam", s.totalGiaCam);
    set("kpiTotalTrauBo", s.totalTrauBo); set("kpiTotalConfirmed", s.totalConfirmed); set("kpiTotalPending", s.totalPending);
  }
  const lblTime = document.getElementById("dashUpdatedTime");
  if (lblTime) lblTime.innerText = "Cập nhật lúc: " + (res.updatedAt || "");
  const list = res.stations || [];
  const maxStationTotal = Math.max(1, ...list.map(function(it) { return it.total || 0; }));
  const grandTotal = Math.max(1, s.totalAll || 0);
  if (tbody) {
    tbody.innerHTML = list.map(function(st) {
      const pctOfGrand = s.totalAll > 0 ? Math.round((st.total / grandTotal) * 100) : 0;
      const barWidth = st.total > 0 ? Math.max(8, Math.round((st.total / maxStationTotal) * 100)) : 0;
      const slowest = st.total === 0;
      return "<tr" + (slowest ? ' class="table-warning"' : "") + ">" +
        '<td class="text-center fw-bold text-primary">' + dashEsc_(st.stationCode) + "</td>" +
        '<td class="fw-semibold">' + dashEsc_(st.stationName) + (slowest ? ' <span class="badge bg-warning text-dark">Chưa có phiếu</span>' : "") + "</td>" +
        '<td class="text-center">' + dashFmt_(st.heo) + '</td><td class="text-center">' + dashFmt_(st.giaCam) + "</td>" +
        '<td class="text-center">' + dashFmt_(st.trauBo) + "</td>" +
        '<td class="text-center fw-bold fs-6 text-primary bg-light">' + dashFmt_(st.total) + "</td>" +
        '<td class="text-center"><span class="badge bg-success-subtle text-success border border-success-subtle">' + dashFmt_(st.confirmed) + " duyệt</span>" +
        (st.pending > 0 ? ' <span class="badge bg-warning text-dark">' + dashFmt_(st.pending) + " chờ</span>" : "") + "</td>" +
        '<td><div class="d-flex align-items-center gap-2"><div class="progress flex-grow-1" style="height:10px">' +
        '<div class="progress-bar bg-primary" role="progressbar" style="width:' + barWidth + '%"></div></div>' +
        '<span class="small fw-bold text-secondary" style="min-width:34px;text-align:right">' + pctOfGrand + "%</span></div></td></tr>";
    }).join("");
  }
}


