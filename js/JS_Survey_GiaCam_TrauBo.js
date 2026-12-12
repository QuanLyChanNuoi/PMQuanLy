// ==============================================================================
// 3. JS_Survey_GiaCam_TrauBo: GIAO DIỆN CHUẨN 100% MẪU 02-GIACẦM & MẪU 03-TRAUBO
// ==============================================================================

function appendBreedSuggestion(colName, breedText) {
  const el = document.querySelector(`[data-col="${colName}"]`);
  if (!el) return;
  let cur = String(el.value || "").trim();
  if (!cur) el.value = breedText;
  else if (cur.indexOf(breedText) === -1) el.value = cur + ", " + breedText;
  if (typeof onFieldChange === "function") onFieldChange(el);
}

function onMultiBreedOriginChange(chkClass) {
  const selected = Array.from(document.querySelectorAll("." + chkClass + ":checked"))
    .map(chk => chk.value);
  FORM_STATE["Nguồn giống"] = selected.join(", ");
  if (typeof saveSessionCache === "function") saveSessionCache();
}

// ================= MẪU 02-GIACẦM (ĐÚNG THỨ TỰ 1 -> 10 THEO PHIẾU GỐC) =================
const GC_SPECIES_LIST = [
  { key: "bo_cau", label: "🕊️ 1. Bồ câu", checkCols: ["Bồ câu giống (con)", "Bồ câu thịt (con)", "Bồ câu - Xuất bán thương phẩm (con)"], clearPrefixes: ["Bồ câu"] },
  { key: "ga_mau", label: "🐓 2. Gà lông màu", checkCols: ["Gà lông màu (con)", "Gà lông màu - hướng thịt (con)", "Gà lông màu - hướng trứng (con)", "Gà lông màu - giống (con)", "Gà thịt lông màu - tên giống", "Gà kiêm dụng - tên giống", "Gà thịt lông màu - Xuất bán thương phẩm (con)"], clearPrefixes: ["Gà lông màu", "Gà thịt lông màu", "Gà kiêm dụng"] },
  { key: "ga_trang", label: "🐔 3. Gà lông trắng", checkCols: ["Gà lông trắng (con)", "Gà lông trắng - hướng thịt (con)", "Gà lông trắng - hướng trứng (con)", "Gà lông trắng - giống (con)", "Gà thịt lông trắng - tên giống", "Gà chuyên trứng - tên giống", "Gà thịt lông trắng - Xuất bán thương phẩm (con)"], clearPrefixes: ["Gà lông trắng", "Gà thịt lông trắng", "Gà chuyên trứng"] },
  { key: "vit", label: "🦆 4. Vịt", checkCols: ["Vịt (con)", "Vịt - hướng thịt (con)", "Vịt - hướng trứng (con)", "Vịt - giống (con)", "Vịt thịt - tên giống", "Vịt chuyên trứng - tên giống", "Vịt kiêm dụng - tên giống", "Vịt thịt - Xuất bán thương phẩm (con)"], clearPrefixes: ["Vịt (con)", "Vịt - ", "Vịt thịt", "Vịt chuyên trứng", "Vịt kiêm dụng", "Vịt sinh sản"] },
  { key: "ngan", label: "🦢 5. Ngan", checkCols: ["Ngan (con)", "Ngan - hướng thịt (con)", "Ngan - hướng trứng (con)", "Ngan - giống (con)", "Ngan - Xuất bán thương phẩm (con)"], clearPrefixes: ["Ngan"] },
  { key: "ngong", label: "🪿 6. Ngỗng", checkCols: ["Ngỗng (con)", "Ngỗng - hướng thịt (con)", "Ngỗng - hướng trứng (con)", "Ngỗng - giống (con)", "Ngỗng - Xuất bán thương phẩm (con)", "Trứng ngỗng - số lượng (con/quả)"], clearPrefixes: ["Ngỗng", "Trứng ngỗng"] },
  { key: "cut", label: "🐦 7. Chim cút", checkCols: ["Chim cút (con)", "Chim cút - hướng thịt (con)", "Chim cút - hướng trứng (con)", "Chim cút - giống (con)", "Cút - tên giống", "Chim cút - Xuất bán thương phẩm (con)", "Trứng cút - số lượng (con/quả)"], clearPrefixes: ["Chim cút", "Cút - ", "Trứng cút"] },
  { key: "da_dieu", label: "🦅 8. Đà điểu", checkCols: ["Đà điểu (con)", "Đà điểu - hướng thịt (con)", "Đà điểu - hướng trứng (con)", "Đà điểu - giống (con)", "Đà điểu - tên giống", "Đà điểu thương phẩm - số lượng (con/quả)"], clearPrefixes: ["Đà điểu", "Trứng đà điểu"] },
  { key: "vit_troi", label: "🦆 9. Vịt trời", checkCols: ["Vịt trời (con)", "Vịt trời - tên giống", "Vịt trời - Xuất bán thương phẩm (con)", "Vịt trời thịt - số lượng (con/quả)"], clearPrefixes: ["Vịt trời", "Trứng vịt trời"] },
  { key: "khac", label: "➕ 10. Khác", checkCols: ["Khác (con)", "Tên gia cầm khác", "Khác - tên giống", "Tên vật nuôi khác"], clearPrefixes: ["Khác (con)", "Tên gia cầm khác", "Khác - "] }
];

function ensureSelectedGcSpeciesFromData() {
  const detected = [];
  GC_SPECIES_LIST.forEach(sp => {
    if (sp.checkCols.some(c => FORM_STATE[c] && String(FORM_STATE[c]).trim() !== "" && String(FORM_STATE[c]).trim() !== "0")) detected.push(sp.key);
  });
  if (detected.length > 0) detected.forEach(k => { if (SELECTED_GC_SPECIES.indexOf(k) === -1) SELECTED_GC_SPECIES.push(k); });
  if (!SELECTED_GC_SPECIES || SELECTED_GC_SPECIES.length === 0) SELECTED_GC_SPECIES = ["ga_mau"];
}

function isGcKeySelected(keysCsv) {
  if (!keysCsv) return true;
  return keysCsv.split(",").some(k => SELECTED_GC_SPECIES.indexOf(k.trim()) !== -1);
}

function toggleGcSpecies(spKey) {
  const idx = SELECTED_GC_SPECIES.indexOf(spKey);
  if (idx !== -1) {
    const spObj = GC_SPECIES_LIST.find(s => s.key === spKey);
    if (spObj && spObj.checkCols.some(c => FORM_STATE[c] && String(FORM_STATE[c]).trim() !== "" && String(FORM_STATE[c]).trim() !== "0")) {
      if (!confirm(`Bạn vừa bỏ chọn "${spObj.label}". Xóa số liệu đã nhập của loài này?`)) return;
      clearGcSpeciesData(spObj);
    }
    SELECTED_GC_SPECIES.splice(idx, 1);
  } else {
    SELECTED_GC_SPECIES.push(spKey);
  }
  applyGcSpeciesVisibility();
  if (typeof saveSessionCache === "function") saveSessionCache();
}

function selectAllGcSpecies(showAll) {
  SELECTED_GC_SPECIES = showAll ? GC_SPECIES_LIST.map(s => s.key) : [];
  applyGcSpeciesVisibility();
  if (typeof saveSessionCache === "function") saveSessionCache();
}

function clearGcSpeciesData(spObj) {
  if (!spObj || !spObj.clearPrefixes) return;
  Object.keys(FORM_STATE).forEach(col => {
    if (spObj.clearPrefixes.some(pref => col.indexOf(pref) === 0)) {
      if (typeof setVal === "function") setVal(col, "");
      else FORM_STATE[col] = "";
    }
  });
  if (typeof recalculateFormulas === "function") recalculateFormulas();
}

function applyGcSpeciesVisibility() {
  document.querySelectorAll(".gc-chip-btn").forEach(btn => {
    const k = btn.getAttribute("data-sp-key");
    const spObj = GC_SPECIES_LIST.find(s => s.key === k);
    const isAct = SELECTED_GC_SPECIES.indexOf(k) !== -1;
    if (isAct) {
      btn.classList.add("active");
      if (spObj) btn.innerText = "✓ " + spObj.label;
    } else {
      btn.classList.remove("active");
      if (spObj) btn.innerText = spObj.label;
    }
  });
  document.querySelectorAll(".gc-species-block").forEach(block => {
    block.classList.toggle("d-none", !isGcKeySelected(block.getAttribute("data-gc-keys") || ""));
  });
  const emptyMsg = document.getElementById("gcNoSpeciesNotice");
  if (emptyMsg) emptyMsg.classList.toggle("d-none", SELECTED_GC_SPECIES.length !== 0);
}

function buildGcSpeciesSelectorBanner(posId) {
  const chips = GC_SPECIES_LIST.map(sp => {
    const active = SELECTED_GC_SPECIES.indexOf(sp.key) !== -1;
    return `<button type="button" class="species-toggle-chip gc-chip-btn ${active ? "active" : ""}" data-sp-key="${sp.key}" onclick="toggleGcSpecies('${sp.key}')">${active ? "✓ " : ""}${sp.label}</button>`;
  }).join("");
  return `<div class="card card-section border-primary shadow-sm mb-3"><div class="card-header bg-primary text-white d-flex justify-content-between align-items-center flex-wrap gap-1"><span>🎯 BỘ LỌC NHANH: CƠ SỞ ĐANG NUÔI LOÀI GIA CẦM NÀO? (10 NHÓM THEO PHIẾU)</span><div><button type="button" class="btn btn-sm btn-warning fw-bold py-0 px-2 me-1" onclick="selectAllGcSpecies(true)">Hiện tất cả 10 loài</button><button type="button" class="btn btn-sm btn-light fw-bold py-0 px-2" onclick="selectAllGcSpecies(false)">Thu gọn hết</button></div></div><div class="card-body py-2 px-2 px-md-3 bg-white"><div class="small text-muted mb-2">👉 <b>Chạm để bật/tắt loài đang điều tra</b> (khi xuất PDF vẫn giữ đầy đủ 100% khung biểu mẫu gốc)</div><div class="d-flex flex-wrap gap-1" id="gcChipContainer_${posId}">${chips}</div></div></div>`;
}

function buildCustomSectionII_GiaCam() {
  ensureSelectedGcSpeciesFromData();
  const wrapper = document.createElement("div");
  const speciesBlocks = [
    { id: "gc_sp_1", spKey: "bo_cau", title: "1. Bồ câu", rows: [{ label: "• Bồ câu giống (con)", col: "Bồ câu giống (con)", cls: "v-sub-row" }, { label: "• Bồ câu thịt (con)", col: "Bồ câu thịt (con)", cls: "v-sub-row" }] },
    { id: "gc_sp_2", spKey: "ga_mau", title: "2. Gà lông màu", rows: [{ label: "Tổng đàn Gà lông màu (con)", col: "Gà lông màu (con)", cls: "v-total-row", ro: true }, { label: "+ Gà hướng thịt (con)", col: "Gà lông màu - hướng thịt (con)", cls: "v-sub-row fw-semibold" }, { label: "↳ Trong đó: Gà công nghiệp thịt (con)", col: "Gà lông màu - công nghiệp thịt (con)", cls: "v-sub2-row" }, { label: "+ Gà hướng trứng (con)", col: "Gà lông màu - hướng trứng (con)", cls: "v-sub-row fw-semibold" }, { label: "↳ Trong đó: Gà công nghiệp trứng (con)", col: "Gà lông màu - công nghiệp trứng (con)", cls: "v-sub2-row" }, { label: "+ Gà giống (con)", col: "Gà lông màu - giống (con)", cls: "v-sub-row fw-semibold" }] },
    { id: "gc_sp_3", spKey: "ga_trang", title: "3. Gà lông trắng", rows: [{ label: "Tổng đàn Gà lông trắng (con)", col: "Gà lông trắng (con)", cls: "v-total-row", ro: true }, { label: "+ Gà hướng thịt (con)", col: "Gà lông trắng - hướng thịt (con)", cls: "v-sub-row fw-semibold" }, { label: "↳ Trong đó: Gà công nghiệp thịt (con)", col: "Gà lông trắng - công nghiệp thịt (con)", cls: "v-sub2-row" }, { label: "+ Gà hướng trứng (con)", col: "Gà lông trắng - hướng trứng (con)", cls: "v-sub-row fw-semibold" }, { label: "↳ Trong đó: Gà công nghiệp trứng (con)", col: "Gà lông trắng - công nghiệp trứng (con)", cls: "v-sub2-row" }, { label: "+ Gà giống (con)", col: "Gà lông trắng - giống (con)", cls: "v-sub-row fw-semibold" }] },
    { id: "gc_sp_4", spKey: "vit", title: "4. Vịt", rows: [{ label: "Tổng đàn Vịt (con)", col: "Vịt (con)", cls: "v-total-row", ro: true }, { label: "+ Vịt hướng thịt (con)", col: "Vịt - hướng thịt (con)", cls: "v-sub-row" }, { label: "+ Vịt hướng trứng (con)", col: "Vịt - hướng trứng (con)", cls: "v-sub-row" }, { label: "+ Vịt giống (con)", col: "Vịt - giống (con)", cls: "v-sub-row" }] },
    { id: "gc_sp_5", spKey: "ngan", title: "5. Ngan", rows: [{ label: "Tổng đàn Ngan (con)", col: "Ngan (con)", cls: "v-total-row", ro: true }, { label: "+ Ngan hướng thịt (con)", col: "Ngan - hướng thịt (con)", cls: "v-sub-row" }, { label: "+ Ngan hướng trứng (con)", col: "Ngan - hướng trứng (con)", cls: "v-sub-row" }, { label: "+ Ngan giống (con)", col: "Ngan - giống (con)", cls: "v-sub-row" }] },
    { id: "gc_sp_6", spKey: "ngong", title: "6. Ngỗng", rows: [{ label: "Tổng đàn Ngỗng (con)", col: "Ngỗng (con)", cls: "v-total-row", ro: true }, { label: "+ Ngỗng hướng thịt (con)", col: "Ngỗng - hướng thịt (con)", cls: "v-sub-row" }, { label: "+ Ngỗng hướng trứng (con)", col: "Ngỗng - hướng trứng (con)", cls: "v-sub-row" }, { label: "+ Ngỗng giống (con)", col: "Ngỗng - giống (con)", cls: "v-sub-row" }] },
    { id: "gc_sp_7", spKey: "cut", title: "7. Chim cút", rows: [{ label: "Tổng đàn Chim cút (con)", col: "Chim cút (con)", cls: "v-total-row", ro: true }, { label: "+ Cút hướng thịt (con)", col: "Chim cút - hướng thịt (con)", cls: "v-sub-row" }, { label: "+ Cút hướng trứng (con)", col: "Chim cút - hướng trứng (con)", cls: "v-sub-row" }, { label: "+ Cút giống (con)", col: "Chim cút - giống (con)", cls: "v-sub-row" }] },
    { id: "gc_sp_8", spKey: "da_dieu", title: "8. Đà điểu", rows: [{ label: "Tổng đàn Đà điểu (con)", col: "Đà điểu (con)", cls: "v-total-row", ro: true }, { label: "+ Đà điểu hướng thịt (con)", col: "Đà điểu - hướng thịt (con)", cls: "v-sub-row" }, { label: "+ Đà điểu hướng trứng (con)", col: "Đà điểu - hướng trứng (con)", cls: "v-sub-row" }, { label: "+ Đà điểu giống (con)", col: "Đà điểu - giống (con)", cls: "v-sub-row" }] },
    { id: "gc_sp_9", spKey: "vit_troi", title: "9. Vịt trời", rows: [{ label: "Tổng đàn Vịt trời (con)", col: "Vịt trời (con)", cls: "v-sub-row fw-bold" }] },
    { id: "gc_sp_10", spKey: "khac", title: "10. Khác", rows: [{ label: "Số lượng gia cầm khác (con)", col: "Khác (con)", cls: "v-sub-row fw-bold" }], extraTextCol: { label: "Ghi rõ tên loài gia cầm khác:", col: "Tên gia cầm khác" } }
  ];

  const flockBlocksHtml = speciesBlocks.map(sp => {
    const extraHtml = sp.extraTextCol ? `<div class="v-field-row"><div class="v-field-label fw-semibold">${sp.extraTextCol.label}</div><div style="width:55%;"><input type="text" class="form-control form-control-sm" data-col="${sp.extraTextCol.col}" value="${valAttr(sp.extraTextCol.col)}" oninput="onFieldChange(this)"></div></div>` : "";
    return `<div class="border rounded-3 mb-3 overflow-hidden shadow-sm bg-white gc-species-block ${isGcKeySelected(sp.spKey) ? "" : "d-none"}" data-gc-keys="${sp.spKey}"><div class="bg-primary-subtle text-primary fw-bold px-3 py-2 d-flex justify-content-between align-items-center"><span>${sp.title}</span><button type="button" class="btn btn-sm btn-outline-secondary py-0 px-2" onclick="toggleGcSpecies('${sp.spKey}')">Ẩn loài này</button></div><div>${extraHtml}${sp.rows.map(r => vInputRow(r.label, r.col, r.cls, r.ro)).join("")}</div></div>`;
  }).join("");

  const breedGroups = [
    { spKey: "ga_mau", prefix: "Gà thịt lông màu", title: "1. Gà hướng thịt lông màu", suggestions: ["Tam Hoàng", "Mía/Mía lai", "3F-101", "Lương Phượng", "Khác"] },
    { spKey: "ga_trang", prefix: "Gà thịt lông trắng", title: "2. Gà hướng thịt lông trắng", suggestions: ["Cobb 500", "Ross 308", "Arbor Acres (AA)", "Hubbard", "Khác"] },
    { spKey: "ga_mau,ga_trang", prefix: "Gà chuyên trứng", title: "3. Gà hướng chuyên trứng", suggestions: ["ISA Brown", "Hy-Line Brown", "Hy-Line W-36/W-80", "Lohmann Brown", "Hisex Brown", "Gà Leghorn", "Khác"] },
    { spKey: "ga_mau", prefix: "Gà kiêm dụng", title: "4. Gà kiêm dụng", suggestions: ["Ri/Ri lai", "Tàu Vàng/Tàu Vàng lai", "Nòi/Nòi lai", "Lương Phượng/lai", "Khác"] },
    { spKey: "vit", prefix: "Vịt thịt", title: "5. Vịt hướng thịt", suggestions: ["Grimaud", "Cherry Valley", "Super M/M3", "Lan Chi", "Khác"] },
    { spKey: "vit", prefix: "Vịt chuyên trứng", title: "6. Vịt hướng chuyên trứng", suggestions: ["Khaki Campbell", "Vịt Cỏ", "Vịt Triết Giang", "Khác"] },
    { spKey: "vit", prefix: "Vịt kiêm dụng", title: "7. Vịt kiêm dụng", suggestions: ["Vịt Cỏ/địa phương", "Vịt Bầu", "Khác"] },
    { spKey: "cut", prefix: "Cút", title: "8. Chim cút", suggestions: ["Cút Nhật Bản", "Cút Pharaoh", "Cút Texas trắng", "Cút Manchurian/Golden", "Khác"] },
    { spKey: "da_dieu", prefix: "Đà điểu", title: "9. Đà điểu", suggestions: ["African Black", "Blue Neck", "Red Neck", "Khác"] },
    { spKey: "vit_troi", prefix: "Vịt trời", title: "10. Vịt trời", suggestions: ["Vịt trời thuần", "Vịt trời lai"] },
    { spKey: "khac", prefix: "Khác", title: "11. Gia cầm khác", suggestions: [] }
  ];

  const breedCardsHtml = breedGroups.map(bg => {
    const nameCol = `${bg.prefix} - tên giống`;
    const sugRow = bg.suggestions.length > 0
      ? `<div class="mb-1">${bg.suggestions.map(s => `<button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2 me-1 mb-1" onclick="appendBreedSuggestion('${nameCol}', '${s}')">+ ${s}</button>`).join("")}</div>`
      : "";
    return `<div class="border rounded-3 mb-3 overflow-hidden shadow-sm bg-white gc-species-block ${isGcKeySelected(bg.spKey) ? "" : "d-none"}" data-gc-keys="${bg.spKey}"><div class="bg-warning-subtle text-dark fw-bold px-3 py-2 d-flex justify-content-between align-items-center"><span>${bg.title}</span><span class="badge bg-white text-dark border">Cơ cấu giống</span></div><div class="p-2 border-bottom bg-light">${sugRow}<input type="text" class="form-control form-control-sm fw-bold" data-col="${nameCol}" value="${valAttr(nameCol)}" oninput="onFieldChange(this)" placeholder="Nhập tên giống..."></div><div><div class="px-3 py-1 bg-secondary-subtle fw-bold small text-secondary">a) Giống Thuần (con)</div>${vInputRow("• Thuần - Trống", `${bg.prefix} - Thuần trống (con)`, "v-sub-row")}${vInputRow("• Thuần - Mái", `${bg.prefix} - Thuần mái (con)`, "v-sub-row")}<div class="px-3 py-1 bg-secondary-subtle fw-bold small text-secondary">b) Giống Lai (con)</div>${vInputRow("• Lai - Trống", `${bg.prefix} - Lai trống (con)`, "v-sub-row")}${vInputRow("• Lai - Mái", `${bg.prefix} - Lai mái (con)`, "v-sub-row")}<div class="px-3 py-1 bg-secondary-subtle fw-bold small text-secondary">c) Đàn Thương phẩm (con)</div>${vInputRow("• Thương phẩm - Trống", `${bg.prefix} - Thương phẩm trống (con)`, "v-sub-row")}${vInputRow("• Thương phẩm - Mái", `${bg.prefix} - Thương phẩm mái (con)`, "v-sub-row")}</div></div>`;
  }).join("");

  const curGcOriginStr = String(FORM_STATE["Nguồn giống"] || "");
  const selectedGcOrigins = curGcOriginStr.split(",").map(s => s.trim());
  const gcOriginCheckboxesHtml = ["Tự sản xuất", "Mua trong nước", "Nhập ngoại"].map(opt => {
    const checked = selectedGcOrigins.indexOf(opt) !== -1 ? "checked" : "";
    return `<label class="form-check-label small fw-semibold" style="cursor:pointer;">
      <input type="checkbox" class="form-check-input me-1 gc-breed-origin-chk" value="${opt}" ${checked} onchange="onMultiBreedOriginChange('gc-breed-origin-chk')"> ${opt}
    </label>`;
  }).join("");

  wrapper.innerHTML = `
    ${buildGcSpeciesSelectorBanner("sec2")}
    <div id="gcNoSpeciesNotice" class="alert alert-warning text-center fw-semibold ${SELECTED_GC_SPECIES.length === 0 ? "" : "d-none"}">⚠️ Bạn chưa chọn loài gia cầm nào ở khung bộ lọc phía trên!</div>
    <div class="card card-section"><div class="card-header">II.1. TỔNG ĐÀN CHĂN NUÔI GIA CẦM</div><div class="card-body p-2 p-md-3">${flockBlocksHtml}</div></div>
    <div class="card card-section"><div class="card-header">II.2. ĐÀN GIỐNG GIA CẦM (11 NHÓM THEO PHIẾU)</div><div class="card-body p-2 p-md-3"><div class="v-field-row border rounded-3 mb-3 bg-light"><div class="v-field-label fw-bold text-primary">Phẩm giống chính</div><div style="width:55%;"><select class="form-select form-select-sm fw-bold" data-col="Phẩm giống" onchange="onFieldChange(this)">${["Thuần", "Lai", "Thương phẩm"].map(o => `<option value="${o}" ${FORM_STATE["Phẩm giống"] === o ? "selected" : ""}>${o}</option>`).join("")}</select></div></div>${breedCardsHtml}</div></div>
    <div class="card card-section"><div class="card-header">II.3. NGUỒN GỐC CON GIỐNG GIA CẦM (CÓ THỂ CHỌN NHIỀU LOẠI)</div><div class="card-body p-2 p-md-3"><div class="border rounded-3 overflow-hidden bg-white"><div class="v-field-row"><div class="v-field-label fw-semibold">Nguồn gốc chủ yếu</div><div style="width:55%;" class="d-flex flex-wrap gap-3 py-1">${gcOriginCheckboxesHtml}</div></div><div class="v-field-row"><div class="v-field-label">Nơi cung cấp trong nước (nếu mua trong nước)</div><div style="width:55%;"><input type="text" class="form-control form-control-sm" data-col="Nơi cung cấp trong nước" value="${valAttr("Nơi cung cấp trong nước")}" oninput="onFieldChange(this)"></div></div><div class="v-field-row"><div class="v-field-label">Nước nhập khẩu (nếu nhập ngoại)</div><div style="width:55%;"><input type="text" class="form-control form-control-sm" data-col="Nước nhập khẩu" value="${valAttr("Nước nhập khẩu")}" oninput="onFieldChange(this)"></div></div></div></div></div>
  `;
  return wrapper;
}

function buildSectionIII_GiaCam() {
  ensureSelectedGcSpeciesFromData();
  const gcFlockTypes = [
    { name: "Bồ câu", spKey: "bo_cau", stt: 1 }, { name: "Gà thịt lông màu", spKey: "ga_mau", stt: 2 }, { name: "Gà thịt lông trắng", spKey: "ga_trang", stt: 3 }, { name: "Gà chuyên trứng", spKey: "ga_mau,ga_trang", stt: 4 }, { name: "Gà sinh sản/giống", spKey: "ga_mau,ga_trang", stt: 5 }, { name: "Vịt thịt", spKey: "vit", stt: 6 }, { name: "Vịt chuyên trứng", spKey: "vit", stt: 7 }, { name: "Vịt sinh sản/giống", spKey: "vit", stt: 8 }, { name: "Ngan", spKey: "ngan", stt: 9 }, { name: "Ngỗng", spKey: "ngong", stt: 10 }, { name: "Chim cút", spKey: "cut", stt: 11 }, { name: "Đà điểu", spKey: "da_dieu", stt: 12 }, { name: "Vịt trời", spKey: "vit_troi", stt: 13 }, { name: "Khác", spKey: "khac", stt: 14 }
  ];

  const tangCards = gcFlockTypes.map(item => `
    <div class="item-subcard gc-species-block ${isGcKeySelected(item.spKey) ? "" : "d-none"}" data-gc-keys="${item.spKey}"><div class="item-subcard-title"><span>${item.stt}. ${item.name === "Khác" ? "Gia cầm khác" : item.name}</span><span class="badge bg-primary-subtle text-primary">Tăng đàn</span></div>
    ${item.name === "Khác" ? `<div class="mb-2"><input type="text" class="form-control" data-col="Tên vật nuôi khác" value="${valAttr("Tên vật nuôi khác")}" oninput="onFieldChange(this)" placeholder="Nhập tên gia cầm khác..."></div>` : ""}
    <div class="row g-2"><div class="col-6 col-md-3"><label class="form-label">Tổng tăng</label><input type="number" readonly class="form-control calc-readonly" data-col="${item.name} - tổng tăng (con)" value="${valAttr(item.name + " - tổng tăng (con)")}"></div><div class="col-6 col-md-3"><label class="form-label">Tự SX</label><input type="number" class="form-control" data-col="${item.name} - tự sản xuất (con)" value="${valAttr(item.name + " - tự sản xuất (con)")}" oninput="onFieldChange(this)"></div><div class="col-6 col-md-3"><label class="form-label">Mua mới</label><input type="number" class="form-control" data-col="${item.name} - mua mới (con)" value="${valAttr(item.name + " - mua mới (con)")}" oninput="onFieldChange(this)"></div><div class="col-6 col-md-3"><label class="form-label">Nơi mua</label><input type="text" class="form-control" data-col="${item.name} - nơi mua mới" value="${valAttr(item.name + " - nơi mua mới")}" oninput="onFieldChange(this)"></div></div></div>`).join("");

  const giamCards = gcFlockTypes.map(item => `
    <div class="item-subcard gc-species-block ${isGcKeySelected(item.spKey) ? "" : "d-none"}" data-gc-keys="${item.spKey}"><div class="item-subcard-title"><span>${item.stt}. ${item.name === "Khác" ? "Gia cầm khác" : item.name}</span><span class="badge bg-danger-subtle text-danger">Giảm đàn</span></div><div class="row g-2"><div class="col-6 col-md-4"><label class="form-label">Xuất bán TP</label><input type="number" class="form-control" data-col="${item.name} - Xuất bán thương phẩm (con)" value="${valAttr(item.name + " - Xuất bán thương phẩm (con)")}" oninput="onFieldChange(this)"></div><div class="col-6 col-md-2"><label class="form-label">Bán giống</label><input type="number" class="form-control" data-col="${item.name} - Bán giống (con)" value="${valAttr(item.name + " - Bán giống (con)")}" oninput="onFieldChange(this)"></div><div class="col-4 col-md-2"><label class="form-label">Loại thải</label><input type="number" class="form-control" data-col="${item.name} - Loại thải (con)" value="${valAttr(item.name + " - Loại thải (con)")}" oninput="onFieldChange(this)"></div><div class="col-4 col-md-2"><label class="form-label">Chết</label><input type="number" class="form-control" data-col="${item.name} - Chết/hao hụt (con)" value="${valAttr(item.name + " - Chết/hao hụt (con)")}" oninput="onFieldChange(this)"></div><div class="col-4 col-md-2"><label class="form-label">Khác</label><input type="number" class="form-control" data-col="${item.name} - Khác (con)" value="${valAttr(item.name + " - Khác (con)")}" oninput="onFieldChange(this)"></div></div></div>`).join("");

  const gcProducts = [
    { prefix: "Gia cầm thịt", label: "1. Gia cầm thịt (Gà, Vịt...)", spKey: "bo_cau,ga_mau,ga_trang,vit,ngan,ngong,cut" }, { prefix: "Con giống", label: "2. Con giống gia cầm", spKey: "bo_cau,ga_mau,ga_trang,vit,ngan,ngong,cut" }, { prefix: "Trứng thương phẩm", label: "3. Trứng thương phẩm", spKey: "ga_mau,ga_trang,vit,ngan" }, { prefix: "Trứng giống", label: "4. Trứng giống", spKey: "ga_mau,ga_trang,vit,ngan,ngong,cut" }, { prefix: "Trứng ngỗng", label: "5. Trứng ngỗng", spKey: "ngong" }, { prefix: "Trứng cút", label: "6. Trứng cút", spKey: "cut" }, { prefix: "Trứng đà điểu thương phẩm", label: "7. Trứng Đà điểu thương phẩm", spKey: "da_dieu" }, { prefix: "Đà điểu thương phẩm", label: "8. Đà điểu thương phẩm", spKey: "da_dieu" }, { prefix: "Đà điểu giống", label: "9. Đà điểu giống", spKey: "da_dieu" }, { prefix: "Vịt trời thịt", label: "10. Vịt trời thịt", spKey: "vit_troi" }, { prefix: "Vịt trời giống", label: "11. Vịt trời giống", spKey: "vit_troi" }, { prefix: "Trứng vịt trời", label: "12. Trứng vịt trời giống/thương phẩm", spKey: "vit_troi" }, { prefix: "Khác", label: "13. Sản phẩm khác", spKey: "khac" }
  ];

  const prodCards = gcProducts.map(p => `
    <div class="item-subcard gc-species-block ${isGcKeySelected(p.spKey) ? "" : "d-none"}" data-gc-keys="${p.spKey}"><div class="item-subcard-title"><span>${p.label}</span></div>${p.prefix === "Khác" ? `<div class="mb-2"><input type="text" class="form-control" data-col="Tên sản phẩm khác" value="${valAttr("Tên sản phẩm khác")}" oninput="onFieldChange(this)" placeholder="Nhập tên sản phẩm khác..."></div>` : ""}<div class="row g-2"><div class="col-6 col-md-3"><label class="form-label">SL(con/quả)</label><input type="number" class="form-control" data-col="${p.prefix} - số lượng (con/quả)" value="${valAttr(p.prefix + " - số lượng (con/quả)")}" oninput="onFieldChange(this)"></div><div class="col-6 col-md-3"><label class="form-label">Khối lượng(kg)</label><input type="number" class="form-control" data-col="${p.prefix} - khối lượng (kg)" value="${valAttr(p.prefix + " - khối lượng (kg)")}" oninput="onFieldChange(this)"></div><div class="col-6 col-md-3"><label class="form-label">Giá bán</label><input type="text" class="form-control" data-col="${p.prefix} - giá bán bình quân" value="${valAttr(p.prefix + " - giá bán bình quân")}" oninput="onFieldChange(this)"></div><div class="col-6 col-md-3"><label class="form-label">Nơi tiêu thụ</label><input type="text" class="form-control" data-col="${p.prefix} - nơi tiêu thụ chính" value="${valAttr(p.prefix + " - nơi tiêu thụ chính")}" oninput="onFieldChange(this)"></div></div></div>`).join("");

  const gcReasons = [
    ["Lý do - Giá bán thấp", "Giá bán thấp"],
    ["Lý do - Chi phí đầu vào cao", "Chi phí đầu vào cao"],
    ["Lý do - Khó khăn con giống", "Khó khăn về con giống"],
    ["Lý do - Dịch bệnh", "Dịch bệnh"],
    ["Lý do - Khó khăn thị trường", "Khó khăn thị trường tiêu thụ"],
    ["Lý do - Môi trường/đất đai", "Môi trường/đất đai"]
  ];

  return `
    ${buildGcSpeciesSelectorBanner("sec3")}
    <div class="card card-section"><div class="card-header">III.1. TĂNG ĐÀN GIA CẦM TRONG 03 THÁNG QUA</div><div class="card-body">${tangCards}</div></div>
    <div class="card card-section"><div class="card-header">III.2. GIẢM ĐÀN GIA CẦM TRONG 03 THÁNG QUA</div><div class="card-body">${giamCards}<div class="mt-2"><label class="form-label small fw-bold">Lý do giảm khác (nếu có):</label><input type="text" class="form-control" data-col="Lý do giảm khác" value="${valAttr("Lý do giảm khác")}" oninput="onFieldChange(this)" placeholder="Nhập lý do giảm khác..."></div></div></div>
    <div class="card card-section"><div class="card-header">III.3. SẢN LƯỢNG XUẤT BÁN TRONG 03 THÁNG QUA</div><div class="card-body">${prodCards}</div></div>
    <div class="card card-section"><div class="card-header">III.4 – III.7. ĐÁNH GIÁ GIÁ BÁN, GIÁ HÒA VỐN &amp; DỰ ĐỊNH 03 THÁNG TỚI</div><div class="card-body"><div class="row g-3">
      <div class="col-12 col-md-6"><label class="form-label">III.4. Sản phẩm chính của cơ sở</label><input type="text" class="form-control" data-col="Sản phẩm chính" value="${valAttr("Sản phẩm chính")}" oninput="onFieldChange(this)"></div>
      <div class="col-12 col-md-6"><label class="form-label">So với giá thành SX, giá bán hiện nay</label><select class="form-select" data-col="Đánh giá giá bán" onchange="onFieldChange(this)"><option value="">-- Chọn --</option>${["Cao hơn", "Tương đương", "Thấp hơn", "Không xác định/không biết"].map(o => `<option value="${o}" ${FORM_STATE["Đánh giá giá bán"] === o ? "selected" : ""}>${o}</option>`).join("")}</select></div>
      <div class="col-12 col-md-4"><label class="form-label">III.5. SP tính giá hòa vốn</label><input type="text" class="form-control" data-col="Sản phẩm tính giá hòa vốn" value="${valAttr("Sản phẩm tính giá hòa vốn")}" oninput="onFieldChange(this)"></div>
      <div class="col-6 col-md-4"><label class="form-label">Mức giá hòa vốn</label><input type="number" class="form-control" data-col="Giá hòa vốn" value="${valAttr("Giá hòa vốn")}" oninput="onFieldChange(this)"></div>
      <div class="col-6 col-md-4"><label class="form-label">Đơn vị giá hòa vốn</label><input type="text" class="form-control" data-col="Đơn vị giá hòa vốn" value="${valAttr("Đơn vị giá hòa vốn")}" oninput="onFieldChange(this)" placeholder="đồng/kg hoặc quả"></div>
      <div class="col-12 col-md-4"><label class="form-label">III.6. Dự định chăn nuôi 03 tháng tới</label><select class="form-select" data-col="Dự định 3 tháng tới" onchange="onFieldChange(this)"><option value="">-- Chọn --</option>${["Mở rộng sản xuất", "Duy trì ổn định", "Thu hẹp sản xuất", "Tạm ngừng/ngừng nuôi"].map(o => `<option value="${o}" ${FORM_STATE["Dự định 3 tháng tới"] === o ? "selected" : ""}>${o}</option>`).join("")}</select></div>
      <div class="col-12 col-md-8">
        <label class="form-label">III.7. Lý do nếu dự kiến thu hẹp hoặc ngừng nuôi:</label>
        <div class="d-flex flex-wrap gap-3 pt-1 mb-2">
          ${gcReasons.map(([col, lbl]) => {
            const checked = (FORM_STATE[col] === "Có" || FORM_STATE[col] === true || FORM_STATE[col] === "1") ? "checked" : "";
            return `<label class="form-check-label small fw-semibold"><input type="checkbox" class="form-check-input me-1" data-col="${col}" ${checked} onchange="onFieldChange(this)"> ${lbl}</label>`;
          }).join("")}
        </div>
        <input type="text" class="form-control form-control-sm" data-col="Lý do thu hẹp khác" value="${valAttr("Lý do thu hẹp khác")}" oninput="onFieldChange(this)" placeholder="Lý do khác (nếu có)...">
      </div>
    </div></div></div>`;
}

// ================= MẪU 03-TRAUBO (ĐÚNG THỨ TỰ a. TRÂU -> b. BÒ -> c. DÊ CỪU -> d. 13 VẬT NUÔI KHÁC) =================
const TB_SPECIES_LIST = [
  { key: "trau", group: "main", label: "🐃 a) Trâu", checkCols: ["Trâu - loại giống", "Tổng trâu - Trâu cái (con)", "Tổng trâu - Trâu đực (con)", "Tổng trâu - Trâu thịt (con)"], clearPrefixes: ["Trâu - ", "Nghé dưới 6 tháng", "Trâu 6 tháng", "Trâu 1–2 năm", "Trâu trên 2 năm", "Tổng trâu", "Trâu thịt"] },
  { key: "bo_sua", group: "main", label: "🐄 b1) Bò sữa", checkCols: ["Bò sữa - loại giống", "Tổng bò - Bò sữa (con)", "Sữa tươi thu hoạch (kg)"], clearPrefixes: ["Bò sữa - ", "Sữa tươi", "Sữa bán", "Sữa tiêu dùng", "Doanh thu bán sữa", "Tên công ty thu mua", "Giá hòa vốn sữa bò"] },
  { key: "bo_thit", group: "main", label: "🐂 b2) Bò thịt", checkCols: ["Bò thịt - loại giống", "Tổng bò - Bò thịt (con)", "Bê dưới 6 tháng - Bò thịt (con)"], clearPrefixes: ["Bò thịt - ", "Bò thịt/bò lai Sind"] },
  { key: "de", group: "main", label: "🐐 c1) Dê", checkCols: ["Tổng dê (con)", "Dê giống (con)", "Dê thịt (con)", "Dê sữa (con)"], clearPrefixes: ["Dê - ", "Giống dê", "Tổng dê", "Dê giống", "Dê thịt", "Dê sữa", "Dê đang khai thác"] },
  { key: "cuu", group: "main", label: "🐑 c2) Cừu", checkCols: ["Tổng cừu (con)", "Cừu giống (con)", "Cừu thịt (con)"], clearPrefixes: ["Giống cừu", "Tổng cừu", "Cừu"] },
  { key: "ngua", group: "other", label: "🐎 1. Ngựa", checkCols: ["Ngựa - Quy mô (con)", "Ngựa - con giống - sản lượng trong kỳ"], clearPrefixes: ["Ngựa - "] },
  { key: "tho", group: "other", label: "🐇 2. Thỏ", checkCols: ["Thỏ - Quy mô (con)", "Thỏ - giống - sản lượng trong kỳ"], clearPrefixes: ["Thỏ - "] },
  { key: "huou", group: "other", label: "🦌 3. Hươu sao", checkCols: ["Hươu sao - Quy mô (con)", "Hươu - nhung (kg) - sản lượng trong kỳ"], clearPrefixes: ["Hươu sao - ", "Hươu - "] },
  { key: "yen", group: "other", label: "🐦 4. Chim yến", checkCols: ["Chim yến - Quy mô (nhà)"], clearPrefixes: ["Chim yến - "] },
  { key: "ong", group: "other", label: "🐝 5. Ong mật", checkCols: ["Ong mật - Quy mô (đàn)", "Ong - mật (kg) - sản lượng trong kỳ"], clearPrefixes: ["Ong mật - ", "Ong - "] },
  { key: "dong", group: "other", label: "🦎 6. Dông", checkCols: ["Dông - Quy mô (con)", "Dông - giống - sản lượng trong kỳ"], clearPrefixes: ["Dông - "] },
  { key: "vit_troi", group: "other", label: "🦆 7. Vịt trời", checkCols: ["Vịt trời - Quy mô (con)", "Vịt trời - thịt - sản lượng trong kỳ"], clearPrefixes: ["Vịt trời - "] },
  { key: "de_men", group: "other", label: "🦗 8. Dế", checkCols: ["Dế - Quy mô (m²)", "Dế - thương phẩm (kg) - sản lượng trong kỳ"], clearPrefixes: ["Dế - "] },
  { key: "bo_cap", group: "other", label: "🦂 9. Bò cạp", checkCols: ["Bò cạp - Quy mô (m²)", "Bò cạp - thương phẩm (kg) - sản lượng trong kỳ"], clearPrefixes: ["Bò cạp - "] },
  { key: "tam", group: "other", label: "🐛 10. Tằm", checkCols: ["Tằm - Quy mô (hộp/vòng trứng)", "Tằm - kén (kg) - sản lượng trong kỳ"], clearPrefixes: ["Tằm - "] },
  { key: "giun_que", group: "other", label: "🪱 11. Giun quế", checkCols: ["Giun quế - Quy mô (m²)", "Giun quế - phân trùn (kg) - sản lượng trong kỳ"], clearPrefixes: ["Giun quế - "] },
  { key: "ruoi_linh_den", group: "other", label: "🪰 12. Ruồi lính đen", checkCols: ["Ruồi lính đen - Quy mô (m²)", "Ruồi lính đen - ấu trùng (kg) - sản lượng trong kỳ"], clearPrefixes: ["Ruồi lính đen - "] },
  { key: "vn_khac", group: "other", label: "➕ 13. Khác", checkCols: ["Tên vật nuôi khác", "Khác - Quy mô ()"], clearPrefixes: ["Tên vật nuôi khác", "Đơn vị vật nuôi khác", "Khác - Quy mô", "Khác - Sinh sản", "Khác - Thương phẩm", "II. Vật nuôi khác - Khác", "Tên sản phẩm khác", "Đơn vị sản phẩm khác", "Khác - sản lượng", "Khác - số lượng bán", "Khác - doanh thu"] }
];

function ensureSelectedTbSpeciesFromData() {
  const detected = [];
  TB_SPECIES_LIST.forEach(sp => {
    if (sp.checkCols.some(c => FORM_STATE[c] && String(FORM_STATE[c]).trim() !== "" && String(FORM_STATE[c]).trim() !== "0")) detected.push(sp.key);
  });
  if (detected.length > 0) detected.forEach(k => { if (SELECTED_TB_SPECIES.indexOf(k) === -1) SELECTED_TB_SPECIES.push(k); });
  if (!SELECTED_TB_SPECIES || SELECTED_TB_SPECIES.length === 0) SELECTED_TB_SPECIES = ["bo_thit"];
}

function isTbKeySelected(keysCsv) {
  if (!keysCsv) return true;
  return keysCsv.split(",").some(k => SELECTED_TB_SPECIES.indexOf(k.trim()) !== -1);
}

function toggleTbSpecies(spKey) {
  const idx = SELECTED_TB_SPECIES.indexOf(spKey);
  if (idx !== -1) {
    const spObj = TB_SPECIES_LIST.find(s => s.key === spKey);
    if (spObj && spObj.checkCols.some(c => FORM_STATE[c] && String(FORM_STATE[c]).trim() !== "" && String(FORM_STATE[c]).trim() !== "0")) {
      if (!confirm(`Bỏ chọn "${spObj.label}". Xóa số liệu đã nhập?`)) return;
      clearTbSpeciesData(spObj);
    }
    SELECTED_TB_SPECIES.splice(idx, 1);
  } else {
    SELECTED_TB_SPECIES.push(spKey);
  }
  applyTbSpeciesVisibility();
  if (typeof saveSessionCache === "function") saveSessionCache();
}

function selectAllTbSpecies(showAll) {
  SELECTED_TB_SPECIES = showAll ? TB_SPECIES_LIST.map(s => s.key) : [];
  applyTbSpeciesVisibility();
  if (typeof saveSessionCache === "function") saveSessionCache();
}

function clearTbSpeciesData(spObj) {
  if (!spObj || !spObj.clearPrefixes) return;
  Object.keys(FORM_STATE).forEach(col => {
    if (spObj.clearPrefixes.some(pref => col.indexOf(pref) === 0)) {
      if (typeof setVal === "function") setVal(col, "");
      else FORM_STATE[col] = "";
    }
  });
  if (typeof recalculateFormulas === "function") recalculateFormulas();
}

function applyTbSpeciesVisibility() {
  document.querySelectorAll(".tb-chip-btn").forEach(btn => {
    const k = btn.getAttribute("data-sp-key");
    const spObj = TB_SPECIES_LIST.find(s => s.key === k);
    const isAct = SELECTED_TB_SPECIES.indexOf(k) !== -1;
    if (isAct) {
      btn.classList.add("active");
      if (spObj) btn.innerText = "✓ " + spObj.label;
    } else {
      btn.classList.remove("active");
      if (spObj) btn.innerText = spObj.label;
    }
  });
  document.querySelectorAll(".tb-species-block").forEach(block => {
    block.classList.toggle("d-none", !isTbKeySelected(block.getAttribute("data-tb-keys") || ""));
  });
  const emptyMsg = document.getElementById("tbNoSpeciesNotice");
  if (emptyMsg) emptyMsg.classList.toggle("d-none", SELECTED_TB_SPECIES.length !== 0);
}

function buildTbSpeciesSelectorBanner(posId) {
  const mainChips = TB_SPECIES_LIST.filter(s => s.group === "main").map(sp => `<button type="button" class="species-toggle-chip tb-chip-btn ${SELECTED_TB_SPECIES.indexOf(sp.key) !== -1 ? "active" : ""}" data-sp-key="${sp.key}" onclick="toggleTbSpecies('${sp.key}')">${SELECTED_TB_SPECIES.indexOf(sp.key) !== -1 ? "✓ " : ""}${sp.label}</button>`).join("");
  const otherChips = TB_SPECIES_LIST.filter(s => s.group === "other").map(sp => `<button type="button" class="species-toggle-chip tb-chip-btn ${SELECTED_TB_SPECIES.indexOf(sp.key) !== -1 ? "active" : ""}" data-sp-key="${sp.key}" onclick="toggleTbSpecies('${sp.key}')">${SELECTED_TB_SPECIES.indexOf(sp.key) !== -1 ? "✓ " : ""}${sp.label}</button>`).join("");
  return `<div class="card card-section border-warning shadow-sm mb-3"><div class="card-header bg-warning-subtle text-dark d-flex justify-content-between align-items-center flex-wrap gap-1"><span>🎯 BỘ LỌC NHANH: CƠ SỞ ĐANG NUÔI ĐỐI TƯỢNG NÀO? (ĐÚNG THỨ TỰ PHIẾU 03)</span><div><button type="button" class="btn btn-sm btn-primary fw-bold py-0 px-2 me-1" onclick="selectAllTbSpecies(true)">Hiện tất cả 18 đối tượng</button><button type="button" class="btn btn-sm btn-outline-secondary fw-bold py-0 px-2" onclick="selectAllTbSpecies(false)">Thu gọn hết</button></div></div><div class="card-body py-2 px-2 px-md-3 bg-white"><div class="small fw-bold text-primary mb-1">1. Nhóm Gia súc ăn cỏ chính (a. Trâu → b. Bò sữa, Bò thịt → c. Dê, Cừu):</div><div class="d-flex flex-wrap gap-1 mb-2" id="tbMainChipContainer_${posId}">${mainChips}</div><div class="small fw-bold text-success mb-1">2. Nhóm Vật nuôi khác (d. 13 đối tượng):</div><div class="d-flex flex-wrap gap-1" id="tbOtherChipContainer_${posId}">${otherChips}</div></div></div>`;
}

function buildCustomSectionII_TrauBo() {
  ensureSelectedTbSpeciesFromData();
  const wrapper = document.createElement("div");

  const trauRowsHtml = ["Nghé dưới 6 tháng", "Trâu 6 tháng–1 năm", "Trâu 1–2 năm", "Trâu trên 2 năm"].map((ag, i) =>
    `<div class="px-3 py-1 bg-secondary-subtle fw-bold small text-secondary">${i + 1}. ${ag}</div>` +
    vInputRow("• Trâu cái (con)", `${ag} - Trâu cái (con)`, "v-sub-row") +
    vInputRow("• Trâu đực (con)", `${ag} - Trâu đực (con)`, "v-sub-row") +
    vInputRow("• Trâu thịt (con)", `${ag} - Trâu thịt (con)`, "v-sub-row") +
    `<div class="v-field-row"><div class="v-field-label">• Ghi chú (${ag})</div><div style="width:55%;"><input type="text" class="form-control form-control-sm" data-col="${ag} - ghi chú" value="${valAttr(ag + " - ghi chú")}" oninput="onFieldChange(this)"></div></div>`
  ).join("");

  const boRowsHtml = ["Bê dưới 6 tháng", "Bò dưới 1 năm", "Bò 1–dưới 2 năm", "Bò từ 2 năm trở lên"].map((ag, i) =>
    `<div class="px-3 py-1 bg-secondary-subtle fw-bold small text-secondary">${i + 1}. ${ag}</div>` +
    vInputRow("• Bò cái (con)", `${ag} - Bò cái (con)`, "v-sub-row") +
    vInputRow("• Bò đực (con)", `${ag} - Bò đực (con)`, "v-sub-row") +
    `<div class="tb-species-block ${isTbKeySelected("bo_thit") ? "" : "d-none"}" data-tb-keys="bo_thit">${vInputRow("• Bò thịt (con)", `${ag} - Bò thịt (con)`, "v-sub-row fw-semibold")}</div>` +
    `<div class="tb-species-block ${isTbKeySelected("bo_sua") ? "" : "d-none"}" data-tb-keys="bo_sua">${vInputRow("• Bò sữa (con)", `${ag} - Bò sữa (con)`, "v-sub-row fw-semibold")}${vInputRow("↳ Trong đó: Bò sữa cái sinh sản (con)", `${ag} - Bò sữa cái sinh sản (con)`, "v-sub2-row")}</div>`
  ).join("");

  const otherAnimalsHtml = [
    { stt: 1, spKey: "ngua", name: "Ngựa", unit: "con" },
    { stt: 2, spKey: "tho", name: "Thỏ", unit: "con" },
    { stt: 3, spKey: "huou", name: "Hươu sao", unit: "con" },
    { stt: 4, spKey: "yen", name: "Chim yến", unit: "nhà" },
    { stt: 5, spKey: "ong", name: "Ong mật", unit: "đàn" },
    { stt: 6, spKey: "dong", name: "Dông", unit: "con" },
    { stt: 7, spKey: "vit_troi", name: "Vịt trời", unit: "con" },
    { stt: 8, spKey: "de_men", name: "Dế", unit: "m²" },
    { stt: 9, spKey: "bo_cap", name: "Bò cạp", unit: "m²" },
    { stt: 10, spKey: "tam", name: "Tằm", unit: "hộp/vòng trứng" },
    { stt: 11, spKey: "giun_que", name: "Giun quế", unit: "m²" },
    { stt: 12, spKey: "ruoi_linh_den", name: "Ruồi lính đen", unit: "m²" }
  ].map(oa =>
    `<div class="border rounded-3 mb-3 overflow-hidden shadow-sm bg-white tb-species-block ${isTbKeySelected(oa.spKey) ? "" : "d-none"}" data-tb-keys="${oa.spKey}">` +
    `<div class="bg-success-subtle text-dark fw-bold px-3 py-2 d-flex justify-content-between align-items-center"><span>II.1.d.${oa.stt}. ${oa.name} (${oa.unit})</span><button type="button" class="btn btn-sm btn-outline-secondary py-0 px-2" onclick="toggleTbSpecies('${oa.spKey}')">Ẩn</button></div>` +
    `<div>${vInputRow("• Quy mô đàn (" + oa.unit + ")", `${oa.name} - Quy mô (${oa.unit})`, "v-sub-row fw-bold")}` +
    `${vInputRow("• Sinh sản / giống (" + oa.unit + ")", `${oa.name} - Sinh sản/giống (${oa.unit})`, "v-sub-row")}` +
    `${vInputRow("• Thương phẩm (" + oa.unit + ")", `${oa.name} - Thương phẩm (${oa.unit})`, "v-sub-row")}` +
    `<div class="v-field-row"><div class="v-field-label">• Ghi chú</div><div style="width:55%;"><input type="text" class="form-control form-control-sm" data-col="${oa.name} - ghi chú" value="${valAttr(oa.name + " - ghi chú")}" oninput="onFieldChange(this)"></div></div></div></div>`
  ).join("");

  const curTbOriginStr = String(FORM_STATE["Nguồn giống"] || "");
  const selectedTbOrigins = curTbOriginStr.split(",").map(s => s.trim());
  const tbOriginCheckboxesHtml = ["Tự nhân giống/sinh sản", "Mua trong nước", "Nhập ngoại"].map(opt => {
    const checked = selectedTbOrigins.indexOf(opt) !== -1 ? "checked" : "";
    return `<label class="form-check-label small fw-semibold" style="cursor:pointer;">
      <input type="checkbox" class="form-check-input me-1 tb-breed-origin-chk" value="${opt}" ${checked} onchange="onMultiBreedOriginChange('tb-breed-origin-chk')"> ${opt}
    </label>`;
  }).join("");

  wrapper.innerHTML = `
    ${buildTbSpeciesSelectorBanner("sec2")}
    <div id="tbNoSpeciesNotice" class="alert alert-warning text-center fw-semibold ${SELECTED_TB_SPECIES.length === 0 ? "" : "d-none"}">⚠️ Bạn chưa chọn đối tượng vật nuôi nào ở khung bộ lọc phía trên!</div>

    <div class="card card-section tb-species-block ${isTbKeySelected("trau") ? "" : "d-none"}" data-tb-keys="trau">
      <div class="card-header">II.1.a) ĐÀN TRÂU</div>
      <div class="card-body p-2 p-md-3">
        <div class="row g-2 mb-2">
          <div class="col-5">
            <label class="form-label">Phẩm giống Trâu</label>
            <select class="form-select form-select-sm" data-col="Trâu - phẩm giống" onchange="onFieldChange(this)">
              <option value="">-- Chọn --</option>
              <option value="Thuần" ${FORM_STATE["Trâu - phẩm giống"] === "Thuần" ? "selected" : ""}>Thuần</option>
              <option value="Lai" ${FORM_STATE["Trâu - phẩm giống"] === "Lai" ? "selected" : ""}>Lai</option>
            </select>
          </div>
          <div class="col-7">
            <label class="form-label">Loại giống Trâu</label>
            <div class="mb-1">${["Trâu nội", "Murrah", "Khác"].map(s => `<button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2 me-1 mb-1" onclick="appendBreedSuggestion('Trâu - loại giống', '${s}')">+ ${s}</button>`).join("")}</div>
            <input type="text" class="form-control form-control-sm" data-col="Trâu - loại giống" value="${valAttr("Trâu - loại giống")}" oninput="onFieldChange(this)">
          </div>
        </div>
        <div class="border rounded-3 overflow-hidden shadow-sm">
          ${vInputRow("TỔNG TRÂU CÁI (con)", "Tổng trâu - Trâu cái (con)", "v-total-row", true)}
          ${vInputRow("TỔNG TRÂU ĐỰC (con)", "Tổng trâu - Trâu đực (con)", "v-total-row", true)}
          ${vInputRow("TỔNG TRÂU THỊT (con)", "Tổng trâu - Trâu thịt (con)", "v-total-row", true)}
          ${trauRowsHtml}
        </div>
      </div>
    </div>

    <div class="card card-section tb-species-block ${isTbKeySelected("bo_thit,bo_sua") ? "" : "d-none"}" data-tb-keys="bo_thit,bo_sua">
      <div class="card-header">II.1.b) ĐÀN BÒ SỮA VÀ BÒ THỊT</div>
      <div class="card-body p-2 p-md-3">
        <div class="row g-2 mb-2 tb-species-block ${isTbKeySelected("bo_sua") ? "" : "d-none"}" data-tb-keys="bo_sua">
          <div class="col-5">
            <label class="form-label">Bò sữa - Phẩm giống</label>
            <select class="form-select form-select-sm" data-col="Bò sữa - phẩm giống" onchange="onFieldChange(this)">
              <option value="">-- Chọn --</option>
              <option value="Thuần" ${FORM_STATE["Bò sữa - phẩm giống"] === "Thuần" ? "selected" : ""}>Thuần</option>
              <option value="Lai" ${FORM_STATE["Bò sữa - phẩm giống"] === "Lai" ? "selected" : ""}>Lai</option>
            </select>
          </div>
          <div class="col-7">
            <label class="form-label">Loại giống Bò sữa</label>
            <div class="mb-1">${["HF", "Jersey", "Khác"].map(s => `<button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2 me-1 mb-1" onclick="appendBreedSuggestion('Bò sữa - loại giống', '${s}')">+ ${s}</button>`).join("")}</div>
            <input type="text" class="form-control form-control-sm" data-col="Bò sữa - loại giống" value="${valAttr("Bò sữa - loại giống")}" oninput="onFieldChange(this)">
          </div>
        </div>
        <div class="row g-2 mb-2 tb-species-block ${isTbKeySelected("bo_thit") ? "" : "d-none"}" data-tb-keys="bo_thit">
          <div class="col-5">
            <label class="form-label">Bò thịt - Phẩm giống</label>
            <select class="form-select form-select-sm" data-col="Bò thịt - phẩm giống" onchange="onFieldChange(this)">
              <option value="">-- Chọn --</option>
              <option value="Thuần" ${FORM_STATE["Bò thịt - phẩm giống"] === "Thuần" ? "selected" : ""}>Thuần</option>
              <option value="Lai" ${FORM_STATE["Bò thịt - phẩm giống"] === "Lai" ? "selected" : ""}>Lai</option>
            </select>
          </div>
          <div class="col-7">
            <label class="form-label">Loại giống Bò thịt</label>
            <div class="mb-1">${["Sind", "Sahiwal", "Brahman", "Droughtmaster", "Charolais", "BBB", "Khác"].map(s => `<button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2 me-1 mb-1" onclick="appendBreedSuggestion('Bò thịt - loại giống', '${s}')">+ ${s}</button>`).join("")}</div>
            <input type="text" class="form-control form-control-sm" data-col="Bò thịt - loại giống" value="${valAttr("Bò thịt - loại giống")}" oninput="onFieldChange(this)">
          </div>
        </div>
        <div class="border rounded-3 overflow-hidden shadow-sm">
          ${vInputRow("TỔNG BÒ CÁI (con)", "Tổng bò - Bò cái (con)", "v-total-row", true)}
          ${vInputRow("TỔNG BÒ ĐỰC (con)", "Tổng bò - Bò đực (con)", "v-total-row", true)}
          <div class="tb-species-block ${isTbKeySelected("bo_thit") ? "" : "d-none"}" data-tb-keys="bo_thit">
            ${vInputRow("TỔNG BÒ THỊT (con)", "Tổng bò - Bò thịt (con)", "v-total-row", true)}
          </div>
          <div class="tb-species-block ${isTbKeySelected("bo_sua") ? "" : "d-none"}" data-tb-keys="bo_sua">
            ${vInputRow("TỔNG BÒ SỮA (con)", "Tổng bò - Bò sữa (con)", "v-total-row", true)}
            ${vInputRow("↳ Tổng Bò sữa cái sinh sản (con)", "Tổng bò - Bò sữa cái sinh sản (con)", "v-total-row", true)}
          </div>
          ${boRowsHtml}
        </div>
      </div>
    </div>

    <div class="card card-section tb-species-block ${isTbKeySelected("de,cuu") ? "" : "d-none"}" data-tb-keys="de,cuu">
      <div class="card-header">II.1.c) ĐÀN DÊ, CỪU</div>
      <div class="card-body p-2 p-md-3">
        <div class="tb-species-block ${isTbKeySelected("de") ? "" : "d-none"} mb-3" data-tb-keys="de">
          <div class="row g-2 mb-2">
            <div class="col-6">
              <label class="form-label">Mục đích khai thác Dê</label>
              <select class="form-select form-select-sm" data-col="Dê - mục đích khai thác" onchange="onFieldChange(this)">
                <option value="">-- Chọn --</option>
                ${["Kiêm dụng", "Thịt", "Sữa"].map(o => `<option value="${o}" ${FORM_STATE["Dê - mục đích khai thác"] === o ? "selected" : ""}>${o}</option>`).join("")}
              </select>
            </div>
            <div class="col-6">
              <label class="form-label">Giống Dê kiêm dụng</label>
              <div class="mb-1">${["Cỏ", "Bách Thảo", "Bách Thảo x Cỏ", "Barbari", "Beetal", "Jumnapari", "Khác"].map(s => `<button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2 me-1 mb-1" onclick="appendBreedSuggestion('Giống dê kiêm dụng', '${s}')">+ ${s}</button>`).join("")}</div>
              <input type="text" class="form-control form-control-sm" data-col="Giống dê kiêm dụng" value="${valAttr("Giống dê kiêm dụng")}" oninput="onFieldChange(this)">
            </div>
            <div class="col-6">
              <label class="form-label">Giống Dê thịt</label>
              <div class="mb-1">${["Boer", "Khác"].map(s => `<button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2 me-1 mb-1" onclick="appendBreedSuggestion('Giống dê thịt', '${s}')">+ ${s}</button>`).join("")}</div>
              <input type="text" class="form-control form-control-sm" data-col="Giống dê thịt" value="${valAttr("Giống dê thịt")}" oninput="onFieldChange(this)">
            </div>
            <div class="col-6">
              <label class="form-label">Giống Dê sữa</label>
              <div class="mb-1">${["Saanen", "Alpine", "Khác"].map(s => `<button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2 me-1 mb-1" onclick="appendBreedSuggestion('Giống dê sữa', '${s}')">+ ${s}</button>`).join("")}</div>
              <input type="text" class="form-control form-control-sm" data-col="Giống dê sữa" value="${valAttr("Giống dê sữa")}" oninput="onFieldChange(this)">
            </div>
          </div>
          <div class="border rounded-3 overflow-hidden shadow-sm">
            ${vInputRow("1. TỔNG ĐÀN DÊ (con)", "Tổng dê (con)", "v-total-row", true)}
            ${vInputRow("• 1.1. Dê giống (con)", "Dê giống (con)", "v-sub-row")}
            ${vInputRow("• 1.2. Dê thịt (con)", "Dê thịt (con)", "v-sub-row")}
            ${vInputRow("• 1.3. Dê sữa (con)", "Dê sữa (con)", "v-sub-row")}
            ${vInputRow("↳ 1.4. Trong đó: Dê đang khai thác sữa (con)", "Dê đang khai thác sữa (con)", "v-sub2-row")}
          </div>
        </div>

        <div class="tb-species-block ${isTbKeySelected("cuu") ? "" : "d-none"}" data-tb-keys="cuu">
          <div class="mb-2">
            <label class="form-label">Loại giống Cừu</label>
            <div class="mb-1">${["Phan Rang", "Dorper", "Cừu lai", "Khác"].map(s => `<button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2 me-1 mb-1" onclick="appendBreedSuggestion('Giống cừu', '${s}')">+ ${s}</button>`).join("")}</div>
            <input type="text" class="form-control form-control-sm" data-col="Giống cừu" value="${valAttr("Giống cừu")}" oninput="onFieldChange(this)">
          </div>
          <div class="border rounded-3 overflow-hidden shadow-sm">
            ${vInputRow("2. TỔNG ĐÀN CỪU (con)", "Tổng cừu (con)", "v-total-row", true)}
            ${vInputRow("• 2.1. Cừu giống (con)", "Cừu giống (con)", "v-sub-row")}
            ${vInputRow("• 2.2. Cừu thịt (con)", "Cừu thịt (con)", "v-sub-row")}
          </div>
        </div>
      </div>
    </div>

    <div class="card card-section">
      <div class="card-header">NGUỒN GỐC CON GIỐNG CHỦ YẾU CỦA CƠ SỞ (CÓ THỂ CHỌN NHIỀU LOẠI)</div>
      <div class="card-body p-2 p-md-3">
        <div class="border rounded-3 overflow-hidden bg-light">
          <div class="v-field-row">
            <div class="v-field-label fw-semibold">Nguồn gốc con giống</div>
            <div style="width:55%;" class="d-flex flex-wrap gap-3 py-1">${tbOriginCheckboxesHtml}</div>
          </div>
          <div class="v-field-row">
            <div class="v-field-label">Nơi cung cấp chính (nếu mua trong nước)</div>
            <div style="width:55%;"><input type="text" class="form-control form-control-sm" data-col="Nơi cung cấp trong nước" value="${valAttr("Nơi cung cấp trong nước")}" oninput="onFieldChange(this)"></div>
          </div>
          <div class="v-field-row">
            <div class="v-field-label">Nước nhập khẩu (nếu nhập ngoại)</div>
            <div style="width:55%;"><input type="text" class="form-control form-control-sm" data-col="Nước nhập khẩu" value="${valAttr("Nước nhập khẩu")}" oninput="onFieldChange(this)"></div>
          </div>
        </div>
      </div>
    </div>

    ${otherAnimalsHtml}

    <div class="card card-section tb-species-block ${isTbKeySelected("vn_khac") ? "" : "d-none"}" data-tb-keys="vn_khac">
      <div class="card-header">II.1.d.13) LOÀI VẬT NUÔI KHÁC</div>
      <div class="card-body p-2 p-md-3">
        <div class="border rounded-3 overflow-hidden bg-white">
          <div class="v-field-row"><div class="v-field-label fw-semibold">Tên vật nuôi khác</div><div style="width:55%;"><input type="text" class="form-control form-control-sm" data-col="Tên vật nuôi khác" value="${valAttr("Tên vật nuôi khác")}" oninput="onFieldChange(this)"></div></div>
          <div class="v-field-row"><div class="v-field-label fw-semibold">Đơn vị tính</div><div style="width:55%;"><input type="text" class="form-control form-control-sm" data-col="Đơn vị vật nuôi khác" value="${valAttr("Đơn vị vật nuôi khác")}" oninput="onFieldChange(this)"></div></div>
          ${vInputRow("• Quy mô đàn", "Khác - Quy mô ()", "v-sub-row fw-bold")}
          ${vInputRow("• Trong đó: Sinh sản / giống", "Khác - Sinh sản/giống ()", "v-sub-row")}
          ${vInputRow("• Thương phẩm", "Khác - Thương phẩm ()", "v-sub-row")}
          <div class="v-field-row"><div class="v-field-label">• Ghi chú</div><div style="width:55%;"><input type="text" class="form-control form-control-sm" data-col="II. Vật nuôi khác - Khác - ghi chú" value="${valAttr("II. Vật nuôi khác - Khác - ghi chú")}" oninput="onFieldChange(this)"></div></div>
        </div>
      </div>
    </div>
  `;
  return wrapper;
}

function buildSectionIII_TrauBo() {
  ensureSelectedTbSpeciesFromData();
  const otherGroupKeys = "ngua,tho,huou,yen,ong,dong,vit_troi,de_men,bo_cap,tam,giun_que,ruoi_linh_den,vn_khac";
  const tbTypes = [
    { prefix: "Trâu", label: "1. Trâu", spKey: "trau" },
    { prefix: "Bò sữa", label: "2. Bò sữa", spKey: "bo_sua" },
    { prefix: "Bò thịt/bò lai Sind", label: "3. Bò thịt, bò lai Sind", spKey: "bo_thit" },
    { prefix: "Dê", label: "4. Dê", spKey: "de" },
    { prefix: "Cừu", label: "5. Cừu", spKey: "cuu" },
    { prefix: "Khác 1", label: "6. Vật nuôi khác 1", nameCol: "Khác 1 - tên vật nuôi", spKey: otherGroupKeys },
    { prefix: "Khác 2", label: "7. Vật nuôi khác 2", nameCol: "Khác 2 - tên vật nuôi", spKey: otherGroupKeys }
  ];

  const tangCards = tbTypes.map(t =>
    `<div class="item-subcard tb-species-block ${isTbKeySelected(t.spKey) ? "" : "d-none"}" data-tb-keys="${t.spKey}">` +
    `<div class="item-subcard-title"><span>${t.label}</span><span class="badge bg-primary-subtle text-primary">Tăng đàn</span></div>` +
    (t.nameCol ? `<div class="mb-2"><input type="text" class="form-control form-control-sm" data-col="${t.nameCol}" value="${valAttr(t.nameCol)}" oninput="onFieldChange(this)" placeholder="Nhập tên vật nuôi khác..."></div>` : "") +
    `<div class="row g-2">` +
      `<div class="col-6 col-md-3"><label class="form-label">Tổng số tăng (con)</label><input type="number" readonly class="form-control form-control-sm calc-readonly" data-col="${t.prefix} - tổng tăng (con)" value="${valAttr(t.prefix + " - tổng tăng (con)")}"></div>` +
      `<div class="col-6 col-md-3"><label class="form-label">Tự sinh sản (con)</label><input type="number" class="form-control form-control-sm" data-col="${t.prefix} - tự sinh sản (con)" value="${valAttr(t.prefix + " - tự sinh sản (con)")}" oninput="onFieldChange(this)"></div>` +
      `<div class="col-6 col-md-3"><label class="form-label">Mua mới (con)</label><input type="number" class="form-control form-control-sm" data-col="${t.prefix} - mua mới (con)" value="${valAttr(t.prefix + " - mua mới (con)")}" oninput="onFieldChange(this)"></div>` +
      `<div class="col-6 col-md-3"><label class="form-label">Nơi mua mới (Tỉnh/CS)</label><input type="text" class="form-control form-control-sm" data-col="${t.prefix} - nơi mua mới" value="${valAttr(t.prefix + " - nơi mua mới")}" oninput="onFieldChange(this)"></div>` +
    `</div></div>`
  ).join("");

  const giamCards = tbTypes.map(t =>
    `<div class="item-subcard tb-species-block ${isTbKeySelected(t.spKey) ? "" : "d-none"}" data-tb-keys="${t.spKey}">` +
    `<div class="item-subcard-title"><span>${t.label}</span><span class="badge bg-danger-subtle text-danger">Giảm đàn</span></div>` +
    `<div class="row g-2">` +
      `<div class="col-6 col-md-3"><label class="form-label">Xuất bán thịt (Con)</label><input type="number" class="form-control form-control-sm" data-col="${t.prefix} - Xuất thịt (con)" value="${valAttr(t.prefix + " - Xuất thịt (con)")}" oninput="onFieldChange(this)"></div>` +
      `<div class="col-6 col-md-3"><label class="form-label">Xuất bán thịt (Kg)</label><input type="number" step="0.01" class="form-control form-control-sm" data-col="${t.prefix} - Xuất thịt (kg)" value="${valAttr(t.prefix + " - Xuất thịt (kg)")}" oninput="onFieldChange(this)"></div>` +
      `<div class="col-6 col-md-3"><label class="form-label">Bán con giống (Con)</label><input type="number" class="form-control form-control-sm" data-col="${t.prefix} - Bán giống (con)" value="${valAttr(t.prefix + " - Bán giống (con)")}" oninput="onFieldChange(this)"></div>` +
      `<div class="col-6 col-md-3"><label class="form-label">Bán con giống (Kg)</label><input type="number" step="0.01" class="form-control form-control-sm" data-col="${t.prefix} - Bán giống (kg)" value="${valAttr(t.prefix + " - Bán giống (kg)")}" oninput="onFieldChange(this)"></div>` +
      `<div class="col-6 col-md-3"><label class="form-label">Chết/tiêu hủy (Con)</label><input type="number" class="form-control form-control-sm" data-col="${t.prefix} - Chết/tiêu hủy do bệnh (con)" value="${valAttr(t.prefix + " - Chết/tiêu hủy do bệnh (con)")}" oninput="onFieldChange(this)"></div>` +
      `<div class="col-6 col-md-3"><label class="form-label">Chết/tiêu hủy (Kg)</label><input type="number" step="0.01" class="form-control form-control-sm" data-col="${t.prefix} - Chết/tiêu hủy do bệnh (kg)" value="${valAttr(t.prefix + " - Chết/tiêu hủy do bệnh (kg)")}" oninput="onFieldChange(this)"></div>` +
      `<div class="col-6 col-md-3"><label class="form-label">Loại thải/hao hụt (Con)</label><input type="number" class="form-control form-control-sm" data-col="${t.prefix} - Loại thải/hao hụt khác (con)" value="${valAttr(t.prefix + " - Loại thải/hao hụt khác (con)")}" oninput="onFieldChange(this)"></div>` +
      `<div class="col-6 col-md-3"><label class="form-label">Loại thải/hao hụt (Kg)</label><input type="number" step="0.01" class="form-control form-control-sm" data-col="${t.prefix} - Loại thải/hao hụt khác (kg)" value="${valAttr(t.prefix + " - Loại thải/hao hụt khác (kg)")}" oninput="onFieldChange(this)"></div>` +
    `</div></div>`
  ).join("");

  const dvKhacProducts = [
    { stt: 1, spKey: "ngua", label: "1. Ngựa — Con giống (con)", prefix: "Ngựa - con giống" },
    { stt: 2, spKey: "ngua", label: "2. Ngựa — Ngựa thương phẩm (con)", prefix: "Ngựa - thương phẩm" },
    { stt: 3, spKey: "huou", label: "3. Hươu sao — Nhung hươu (kg)", prefix: "Hươu - nhung (kg)" },
    { stt: 4, spKey: "huou", label: "4. Hươu sao — Con giống (con)", prefix: "Hươu - con giống" },
    { stt: 5, spKey: "tho", label: "5. Thỏ — Thỏ giống (con)", prefix: "Thỏ - giống" },
    { stt: 6, spKey: "tho", label: "6. Thỏ — Thỏ thịt xuất chuồng (con)", prefix: "Thỏ - thịt" },
    { stt: 7, spKey: "ong", label: "7. Ong mật — Mật ong (kg)", prefix: "Ong - mật (kg)" },
    { stt: 8, spKey: "ong", label: "8. Ong mật — Đàn ong/con giống (đàn)", prefix: "Ong - đàn/con giống" },
    { stt: 9, spKey: "dong", label: "9. Dông — Con giống (con)", prefix: "Dông - giống" },
    { stt: 10, spKey: "dong", label: "10. Dông — Dông thương phẩm (con)", prefix: "Dông - thương phẩm" },
    { stt: 11, spKey: "vit_troi", label: "11. Vịt trời — Con giống (con)", prefix: "Vịt trời - giống" },
    { stt: 12, spKey: "vit_troi", label: "12. Vịt trời — Vịt thịt xuất chuồng (con)", prefix: "Vịt trời - thịt" },
    { stt: 13, spKey: "vit_troi", label: "13. Vịt trời — Trứng (quả)", prefix: "Vịt trời - trứng" },
    { stt: 14, spKey: "de_men", label: "14. Dế — Dế giống (kg)", prefix: "Dế - giống (kg)" },
    { stt: 15, spKey: "de_men", label: "15. Dế — Dế thương phẩm (kg)", prefix: "Dế - thương phẩm (kg)" },
    { stt: 16, spKey: "bo_cap", label: "16. Bò cạp — Con giống (con)", prefix: "Bò cạp - giống" },
    { stt: 17, spKey: "bo_cap", label: "17. Bò cạp — Bò cạp thương phẩm (kg)", prefix: "Bò cạp - thương phẩm (kg)" },
    { stt: 18, spKey: "tam", label: "18. Tằm — Kén tằm (kg)", prefix: "Tằm - kén (kg)" },
    { stt: 19, spKey: "giun_que", label: "19. Giun quế — Giun giống/sinh khối (kg)", prefix: "Giun quế - giống/sinh khối (kg)" },
    { stt: 20, spKey: "giun_que", label: "20. Giun quế — Phân trùn (kg)", prefix: "Giun quế - phân trùn (kg)" },
    { stt: 21, spKey: "ruoi_linh_den", label: "21. Ruồi lính đen — Trứng (g)", prefix: "Ruồi lính đen - trứng (g)" },
    { stt: 22, spKey: "ruoi_linh_den", label: "22. Ruồi lính đen — Ấu trùng/sinh khối (kg)", prefix: "Ruồi lính đen - ấu trùng (kg)" },
    { stt: 23, spKey: "vn_khac", label: "23. Động vật khác — Sản phẩm khác", prefix: "Khác", isOther: true }
  ];

  const dvKhacProdCards = dvKhacProducts.map(p =>
    `<div class="item-subcard tb-species-block ${isTbKeySelected(p.spKey) ? "" : "d-none"}" data-tb-keys="${p.spKey}">` +
    `<div class="item-subcard-title"><span>${p.label}</span><span class="badge bg-success-subtle text-success">Sản lượng &amp; Doanh thu</span></div>` +
    (p.isOther ? `<div class="row g-2 mb-2"><div class="col-8"><input type="text" class="form-control form-control-sm" data-col="Tên sản phẩm khác" value="${valAttr("Tên sản phẩm khác")}" oninput="onFieldChange(this)" placeholder="Tên sản phẩm khác..."></div><div class="col-4"><input type="text" class="form-control form-control-sm" data-col="Đơn vị sản phẩm khác" value="${valAttr("Đơn vị sản phẩm khác")}" oninput="onFieldChange(this)" placeholder="ĐVT"></div></div>` : "") +
    `<div class="row g-2">` +
      `<div class="col-4"><label class="form-label">Sản lượng trong kỳ</label><input type="number" step="0.01" class="form-control form-control-sm" data-col="${p.prefix} - sản lượng trong kỳ" value="${valAttr(p.prefix + " - sản lượng trong kỳ")}" oninput="onFieldChange(this)"></div>` +
      `<div class="col-4"><label class="form-label">Số lượng bán ra</label><input type="number" step="0.01" class="form-control form-control-sm" data-col="${p.prefix} - số lượng bán ra" value="${valAttr(p.prefix + " - số lượng bán ra")}" oninput="onFieldChange(this)"></div>` +
      `<div class="col-4"><label class="form-label">Doanh thu (triệu đ)</label><input type="number" step="0.01" class="form-control form-control-sm" data-col="${p.prefix} - doanh thu (triệu đồng)" value="${valAttr(p.prefix + " - doanh thu (triệu đồng)")}" oninput="onFieldChange(this)"></div>` +
    `</div></div>`
  ).join("");

  return `
    ${buildTbSpeciesSelectorBanner("sec3")}

    <div class="card card-section">
      <div class="card-header">III.1. TĂNG ĐÀN TRONG 03 THÁNG QUA</div>
      <div class="card-body">${tangCards}</div>
    </div>

    <div class="card card-section">
      <div class="card-header">III.2. GIẢM ĐÀN TRONG 03 THÁNG QUA &amp; GIÁ BÁN XUẤT CHUỒNG</div>
      <div class="card-body">
        ${giamCards}
        <div class="tb-species-block ${isTbKeySelected("trau,bo_sua,bo_thit,de,cuu") ? "" : "d-none"}" data-tb-keys="trau,bo_sua,bo_thit,de,cuu">
          <div class="fw-bold text-primary mt-2 mb-2 pt-2 border-top">- Giá bán xuất chuồng bình quân &amp; Nơi tiêu thụ:</div>
          <div class="row g-2">
            <div class="col-6 col-md-3 tb-species-block ${isTbKeySelected("bo_thit,bo_sua") ? "" : "d-none"}" data-tb-keys="bo_thit,bo_sua"><label class="form-label">Bò thịt (nghìn đ/kg hơi)</label><input type="number" step="0.1" class="form-control form-control-sm" data-col="Bò thịt - giá bán (nghìn đồng/kg hơi)" value="${valAttr("Bò thịt - giá bán (nghìn đồng/kg hơi)")}" oninput="onFieldChange(this)"></div>
            <div class="col-6 col-md-3 tb-species-block ${isTbKeySelected("trau") ? "" : "d-none"}" data-tb-keys="trau"><label class="form-label">Trâu thịt (nghìn đ/kg hơi)</label><input type="number" step="0.1" class="form-control form-control-sm" data-col="Trâu thịt - giá bán (nghìn đồng/kg hơi)" value="${valAttr("Trâu thịt - giá bán (nghìn đồng/kg hơi)")}" oninput="onFieldChange(this)"></div>
            <div class="col-6 col-md-3 tb-species-block ${isTbKeySelected("de") ? "" : "d-none"}" data-tb-keys="de"><label class="form-label">Dê thịt (nghìn đ/kg hơi)</label><input type="number" step="0.1" class="form-control form-control-sm" data-col="Dê thịt - giá bán (nghìn đồng/kg hơi)" value="${valAttr("Dê thịt - giá bán (nghìn đồng/kg hơi)")}" oninput="onFieldChange(this)"></div>
            <div class="col-6 col-md-3 tb-species-block ${isTbKeySelected("cuu") ? "" : "d-none"}" data-tb-keys="cuu"><label class="form-label">Cừu thịt (nghìn đ/kg hơi)</label><input type="number" step="0.1" class="form-control form-control-sm" data-col="Cừu thịt - giá bán (nghìn đồng/kg hơi)" value="${valAttr("Cừu thịt - giá bán (nghìn đồng/kg hơi)")}" oninput="onFieldChange(this)"></div>
            <div class="col-12 col-md-6">
              <label class="form-label">Nơi tiêu thụ chính</label>
              <select class="form-select form-select-sm" data-col="Nơi tiêu thụ chính" onchange="onFieldChange(this)">
                <option value="">-- Chọn --</option>
                ${["Lò mổ", "Bán đi các tỉnh khác", "Lò mổ & Bán đi các tỉnh khác", "Thương lái tại chỗ"].map(o => `<option value="${o}" ${FORM_STATE["Nơi tiêu thụ chính"] === o ? "selected" : ""}>${o}</option>`).join("")}
              </select>
            </div>
            <div class="col-12 col-md-6"><label class="form-label">Chi tiết tỉnh / nơi tiêu thụ</label><input type="text" class="form-control form-control-sm" data-col="Tỉnh/nơi tiêu thụ" value="${valAttr("Tỉnh/nơi tiêu thụ")}" oninput="onFieldChange(this)" placeholder="Ghi rõ tỉnh/cơ sở thu mua..."></div>
          </div>
        </div>
      </div>
    </div>

    <div class="card card-section tb-species-block ${isTbKeySelected("bo_sua,de") ? "" : "d-none"}" data-tb-keys="bo_sua,de">
      <div class="card-header">III.3. TÌNH HÌNH KHAI THÁC VÀ TIÊU THỤ SỮA TƯƠI TRONG 03 THÁNG QUA</div>
      <div class="card-body">
        <div class="row g-2">
          <div class="col-6 col-md-4"><label class="form-label">Tổng sữa tươi thu hoạch (kg)</label><input type="number" step="0.1" class="form-control form-control-sm" data-col="Sữa tươi thu hoạch (kg)" value="${valAttr("Sữa tươi thu hoạch (kg)")}" oninput="onFieldChange(this)"></div>
          <div class="col-6 col-md-4"><label class="form-label">Bán cho công ty thu mua (kg)</label><input type="number" step="0.1" class="form-control form-control-sm" data-col="Sữa bán cho công ty (kg)" value="${valAttr("Sữa bán cho công ty (kg)")}" oninput="onFieldChange(this)"></div>
          <div class="col-6 col-md-4"><label class="form-label">Đơn giá bán công ty (đ/kg)</label><input type="number" class="form-control form-control-sm" data-col="Sữa bán cho công ty (đồng/kg)" value="${valAttr("Sữa bán cho công ty (đồng/kg)")}" oninput="onFieldChange(this)"></div>
          <div class="col-6 col-md-4"><label class="form-label">Bán lẻ / tự chế biến (kg)</label><input type="number" step="0.1" class="form-control form-control-sm" data-col="Sữa bán lẻ/tự chế biến (kg)" value="${valAttr("Sữa bán lẻ/tự chế biến (kg)")}" oninput="onFieldChange(this)"></div>
          <div class="col-6 col-md-4"><label class="form-label">Đơn giá bán lẻ (đ/kg)</label><input type="number" class="form-control form-control-sm" data-col="Sữa bán lẻ/tự chế biến (đồng/kg)" value="${valAttr("Sữa bán lẻ/tự chế biến (đồng/kg)")}" oninput="onFieldChange(this)"></div>
          <div class="col-6 col-md-4"><label class="form-label">Tiêu dùng tại chỗ (kg)</label><input type="number" step="0.1" class="form-control form-control-sm" data-col="Sữa tiêu dùng tại chỗ (kg)" value="${valAttr("Sữa tiêu dùng tại chỗ (kg)")}" oninput="onFieldChange(this)"></div>
          <div class="col-12 col-md-4"><label class="form-label">Tổng doanh thu bán sữa (triệu đ)</label><input type="number" step="0.01" class="form-control form-control-sm" data-col="Doanh thu bán sữa (triệu đồng)" value="${valAttr("Doanh thu bán sữa (triệu đồng)")}" oninput="onFieldChange(this)"></div>
          <div class="col-12 col-md-8"><label class="form-label">Tên công ty thu mua (Vinamilk, FrieslandCampina, Nutifood...)</label><input type="text" class="form-control form-control-sm" data-col="Tên công ty thu mua" value="${valAttr("Tên công ty thu mua")}" oninput="onFieldChange(this)"></div>
        </div>
      </div>
    </div>

    <div class="card card-section tb-species-block ${isTbKeySelected(otherGroupKeys) ? "" : "d-none"}" data-tb-keys="${otherGroupKeys}">
      <div class="card-header">III.4. TÌNH HÌNH SẢN XUẤT ĐỐI VỚI ĐỘNG VẬT KHÁC TRONG 03 THÁNG QUA</div>
      <div class="card-body">${dvKhacProdCards}</div>
    </div>

    <div class="card card-section">
      <div class="card-header">III.5. ĐÁNH GIÁ HIỆU QUẢ KINH TẾ VÀ XU HƯỚNG CHĂN NUÔI TRONG THỜI GIAN TỚI</div>
      <div class="card-body">
        <div class="row g-3">
          <div class="col-12 col-md-4">
            <label class="form-label">So sánh giá bán với giá thành sản xuất</label>
            <select class="form-select form-select-sm" data-col="Đánh giá giá bán sản phẩm chính" onchange="onFieldChange(this)">
              <option value="">-- Chọn --</option>
              ${["Cao hơn (có lãi)", "Tương đương (hòa vốn)", "Thấp hơn (bị lỗ)", "Không biết"].map(o => `<option value="${o}" ${FORM_STATE["Đánh giá giá bán sản phẩm chính"] === o ? "selected" : ""}>${o}</option>`).join("")}
            </select>
          </div>
          <div class="col-6 col-md-4">
            <label class="form-label">Giá hòa vốn sữa bò tươi (đồng/kg)</label>
            <input type="number" class="form-control form-control-sm" data-col="Giá hòa vốn sữa bò (đồng/kg)" value="${valAttr("Giá hòa vốn sữa bò (đồng/kg)")}" oninput="onFieldChange(this)">
          </div>
          <div class="col-6 col-md-4">
            <label class="form-label">Giá hòa vốn bò thịt hơi (nghìn đ/kg)</label>
            <input type="number" step="0.1" class="form-control form-control-sm" data-col="Giá hòa vốn bò thịt (nghìn đồng/kg)" value="${valAttr("Giá hòa vốn bò thịt (nghìn đồng/kg)")}" oninput="onFieldChange(this)">
          </div>
          <div class="col-12 col-md-4">
            <label class="form-label">Dự định chăn nuôi 03 tháng tới</label>
            <select class="form-select form-select-sm" data-col="Dự định 3 tháng tới" onchange="onFieldChange(this)">
              <option value="">-- Chọn --</option>
              ${["Mở rộng sản xuất", "Duy trì ổn định", "Thu hẹp", "Ngừng nuôi"].map(o => `<option value="${o}" ${FORM_STATE["Dự định 3 tháng tới"] === o ? "selected" : ""}>${o}</option>`).join("")}
            </select>
          </div>
          <div class="col-12 col-md-8">
            <label class="form-label">Nếu thu hẹp hoặc ngừng nuôi, lý do chính:</label>
            <div class="d-flex flex-wrap gap-3 pt-1">
              ${[
                ["Lý do - Giá bán thấp", "Giá bán thấp"],
                ["Lý do - Chi phí thức ăn cao", "Chi phí thức ăn cao"],
                ["Lý do - Đô thị hóa/môi trường", "Đô thị hóa/môi trường"],
                ["Lý do - Thiếu nhân công", "Thiếu nhân công"],
                ["Lý do - Dịch bệnh", "Dịch bệnh"]
              ].map(([col, lbl]) => {
                const checked = (FORM_STATE[col] === "Có" || FORM_STATE[col] === true || FORM_STATE[col] === "1") ? "checked" : "";
                return `<label class="form-check-label small fw-semibold"><input type="checkbox" class="form-check-input me-1" data-col="${col}" ${checked} onchange="onFieldChange(this)"> ${lbl}</label>`;
              }).join("")}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function buildCustomSectionIII(sheetName) {
  const wrapper = document.createElement("div");
  if (sheetName === "Heo" && typeof buildSectionIII_Heo === "function") wrapper.innerHTML = buildSectionIII_Heo();
  else if (sheetName === "Gia cầm") wrapper.innerHTML = buildSectionIII_GiaCam();
  else wrapper.innerHTML = buildSectionIII_TrauBo();
  return wrapper;
}
