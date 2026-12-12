  // ==============================================================================
  // 2. JS_Survey_Heo_CNC: GIAO DIỆN TÙY CHỈNH HEO & CÔNG NGHỆ CAO (KHỚP MẪU 01-HEO)
  // ==============================================================================

  function getCncCriteriaForSheet(sheetName) {
    const mandatory = [
      { col: "Công nghệ chuồng trại", label: "Công nghệ chuồng trại" },
      { col: "Công nghệ giống", label: "Công nghệ giống" },
      { col: "Trong vùng/cơ sở ATDB", label: "Trong vùng/cơ sở ATDB" },
      { col: "Thức ăn rõ nguồn gốc", label: "Thức ăn rõ nguồn gốc" },
      { col: "Công nghệ xử lý chất thải", label: "Công nghệ xử lý chất thải" }
    ];
    const optional = [
      { col: "Điều khiển nhiệt/ẩm tự động", label: "Điều khiển nhiệt/ẩm tự động" },
      { col: "Cơ giới hóa/tự động hóa", label: "Cơ giới hóa/tự động hóa" },
      { col: "Ứng dụng CNTT", label: "Ứng dụng CNTT" }
    ];
    if (sheetName === "Trâu Bò Dê Cừu") {
      optional.push(
        { col: "Công nghệ bảo quản/khai thác sữa", label: "Công nghệ bảo quản/khai thác sữa" },
        { col: "Thức ăn TMR", label: "Thức ăn TMR" }
      );
    }
    return { mandatory, optional };
  }

  function hasAnyCncSelected(sheetName) {
    const { mandatory, optional } = getCncCriteriaForSheet(sheetName);
    const allCols = mandatory.concat(optional).map(x => x.col);
    if (FORM_STATE["_hasCncToggle"] === "Có") return true;
    if (FORM_STATE["_hasCncToggle"] === "Không") return false;
    return allCols.some(c => FORM_STATE[c] === "Có") ||
           (FORM_STATE["Mức độ ứng dụng CNC"] && FORM_STATE["Mức độ ứng dụng CNC"] !== "Không ứng dụng") ||
           Boolean(FORM_STATE["Số GCN CNC"]);
  }

  function buildCustomCncCard(sheetName) {
    const card = document.createElement("div");
    card.className = "card card-section muc5-detail-card";
    if (FORM_STATE["Tình trạng Mục 5"] === "Không thay đổi") card.classList.add("d-none");

    const isApplyingCnc = hasAnyCncSelected(sheetName);
    const { mandatory, optional } = getCncCriteriaForSheet(sheetName);

    const buildChips = (items) => items.map(it => {
      const isYes = (FORM_STATE[it.col] === "Có");
      return `<button type="button" class="species-toggle-chip cnc-chip-btn ${isYes ? 'active' : ''}" data-cnc-col="${it.col}" data-cnc-label="${it.label}" onclick="toggleCncCriterion(this)">${isYes ? '✓ ' : '+ '}${it.label}</button>`;
    }).join("");

    const curMucDo = FORM_STATE["Mức độ ứng dụng CNC"] || "Không ứng dụng";
    const soGcn = valAttr("Số GCN CNC");
    const ngayCap = valAttr("Ngày cấp GCN CNC");

    card.innerHTML = `
      <div class="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
        <span>Công nghệ cao</span>
        <span class="badge bg-primary-subtle text-primary border border-primary-subtle" id="cncHeaderSummaryBadge">${curMucDo}</span>
      </div>
      <div class="card-body">
        <div class="row g-3 align-items-center mb-2">
          <div class="col-12 col-md-5">
            <label class="form-label mb-1">1. Cơ sở có áp dụng Công nghệ cao (CNC) không?</label>
            <select id="selHasCnc" class="form-select fw-bold text-primary" onchange="onToggleHasCnc(this.value)">
              <option value="Không" ${!isApplyingCnc ? "selected" : ""}>Không áp dụng</option>
              <option value="Có" ${isApplyingCnc ? "selected" : ""}>Có áp dụng (Chọn các công nghệ bên dưới)</option>
            </select>
          </div>
          <div class="col-12 col-md-7">
            <label class="form-label mb-1">2. Đánh giá mức độ ứng dụng CNC (Tự động theo tiêu chí đã chọn – Không tự chọn):</label>
            <input type="text" id="txtAutoMucDoCnc" class="form-control calc-readonly fw-bold" readonly data-col="Mức độ ứng dụng CNC" value="${curMucDo}">
          </div>
        </div>
        <div id="cncCriteriaDetailBox" class="${isApplyingCnc ? '' : 'd-none'} mt-3 pt-3 border-top">
          <div class="alert alert-info py-2 px-3 small mb-3">
            💡 <b>Hướng dẫn:</b> Chạm vào các gợi ý công nghệ cao mà cơ sở đang áp dụng bên dưới. Hệ thống sẽ tự động tính và hiển thị kết quả.
          </div>
          <div class="mb-3">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <label class="form-label text-primary mb-0">a) Nhóm tiêu chí bắt buộc (5 tiêu chí):</label>
              <button type="button" class="btn btn-sm btn-outline-primary py-0 px-2" style="font-size:12px;" onclick="selectAllCncCriteria(true)">Chọn tất cả</button>
            </div>
            <div class="d-flex flex-wrap gap-2" id="cncMandatoryChips">${buildChips(mandatory)}</div>
          </div>
          <div class="mb-3">
            <label class="form-label text-success mb-1">b) Nhóm tiêu chí bổ sung (${sheetName === "Trâu Bò Dê Cừu" ? "5 tiêu chí cho Trâu Bò Dê Cừu" : "3 tiêu chí"}):</label>
            <div class="d-flex flex-wrap gap-2" id="cncOptionalChips">${buildChips(optional)}</div>
          </div>
          <div class="row g-2 pt-2 border-top">
            <div class="col-12 col-md-6"><label class="form-label">Số GCN Doanh nghiệp/Cơ sở NN ứng dụng CNC</label><input type="text" class="form-control" data-col="Số GCN CNC" value="${soGcn}" oninput="onFieldChange(this)"></div>
            <div class="col-12 col-md-6"><label class="form-label">Ngày cấp GCN CNC</label><input type="text" class="form-control" data-col="Ngày cấp GCN CNC" value="${ngayCap}" oninput="onFieldChange(this)" placeholder="dd/mm/yyyy"></div>
          </div>
        </div>
      </div>
    `;
    return card;
  }

  function onToggleHasCnc(val) {
    FORM_STATE["_hasCncToggle"] = val;
    const box = document.getElementById("cncCriteriaDetailBox");
    const { mandatory, optional } = getCncCriteriaForSheet(ACTIVE_SHEET);
    const allCols = mandatory.concat(optional).map(x => x.col);

    if (val === "Có") {
      if (box) box.classList.remove("d-none");
    } else {
      if (box) box.classList.add("d-none");
      allCols.forEach(c => { FORM_STATE[c] = "Không"; });
      setVal("Số GCN CNC", ""); setVal("Ngày cấp GCN CNC", "");
      document.querySelectorAll(".cnc-chip-btn").forEach(btn => {
        btn.classList.remove("active"); btn.innerText = "+ " + btn.getAttribute("data-cnc-label");
      });
    }
    recalculateFormulas(); saveSessionCache();
  }

  function toggleCncCriterion(btn) {
    const col = btn.getAttribute("data-cnc-col"); const label = btn.getAttribute("data-cnc-label");
    const cur = (FORM_STATE[col] === "Có"); const nextVal = cur ? "Không" : "Có";
    FORM_STATE[col] = nextVal;
    if (nextVal === "Có") { btn.classList.add("active"); btn.innerText = "✓ " + label; } 
    else { btn.classList.remove("active"); btn.innerText = "+ " + label; }
    recalculateFormulas(); saveSessionCache();
  }

  function selectAllCncCriteria(selectAll) {
    const { mandatory, optional } = getCncCriteriaForSheet(ACTIVE_SHEET);
    mandatory.concat(optional).forEach(it => { FORM_STATE[it.col] = selectAll ? "Có" : "Không"; });
    document.querySelectorAll(".cnc-chip-btn").forEach(btn => {
      const label = btn.getAttribute("data-cnc-label");
      if (selectAll) { btn.classList.add("active"); btn.innerText = "✓ " + label; } 
      else { btn.classList.remove("active"); btn.innerText = "+ " + label; }
    });
    recalculateFormulas(); saveSessionCache();
  }

  // UI HEO
  function buildCustomHeoTotalFlockCard() {
    const card = document.createElement("div"); card.className = "card card-section";
    card.innerHTML = `
      <div class="card-header"><div>II.1. TỔNG ĐÀN CHĂN NUÔI HEO (NHẬP DỌC TỪ TRÊN XUỐNG)</div><div class="small fw-normal text-dark mt-1">💡 <i>Chỉ cần nhập các dòng trắng, các dòng Tổng màu vàng (01, 02, 07, 10, 14) tự động cộng.</i></div></div>
      <div class="card-body p-2 p-md-3"><div class="border rounded-3 overflow-hidden shadow-sm">
          ${vInputRow("1. Tổng Heo nái (01) = (02)+(06)", "Heo nái (con)", "v-total-row", true)}
          ${vInputRow("- Nái đẻ (02) = (03)+(04)+(05)", "Nái đẻ (con)", "v-total-row", true)}
          ${vInputRow("+ Nái mang thai (03)", "Nái mang thai (con)", "v-sub-row", false)}
          ${vInputRow("+ Nái khô / chờ phối (04)", "Nái khô (con)", "v-sub-row", false)}
          ${vInputRow("+ Nái đang nuôi con (05)", "Nái nuôi con (con)", "v-sub-row", false)}
          ${vInputRow("- Nái hậu bị (06)", "Nái hậu bị (con)", "v-sub-row fw-semibold", false)}
          ${vInputRow("2. Tổng Heo đực giống (07) = (08)+(09)", "Heo đực (con)", "v-total-row", true)}
          ${vInputRow("+ Đực làm việc (08)", "Đực làm việc (con)", "v-sub-row", false)}
          ${vInputRow("+ Đực hậu bị (09)", "Đực hậu bị (con)", "v-sub-row", false)}
          ${vInputRow("3. Tổng Heo thịt (10) = (11)+(12)", "Heo thịt (nhóm) (con)", "v-total-row", true)}
          ${vInputRow("+ Heo cai sữa (11)", "Heo cai sữa (con)", "v-sub-row", false)}
          ${vInputRow("+ Heo thịt thương phẩm (12)", "Heo thịt (chi tiết) (con)", "v-sub-row", false)}
          ${vInputRow("4. Heo con theo mẹ (13)", "Heo con theo mẹ (con)", "v-sub-row fw-bold", false)}
          ${vInputRow("TỔNG ĐÀN HEO (14) = (01)+(07)+(10)+(13)", "Tổng đàn heo (con)", "v-total-row", true)}
      </div></div>
    `;
    return card;
  }

  function onHeoBreedOriginChange() {
    const selected = Array.from(document.querySelectorAll(".heo-breed-origin-chk:checked"))
      .map(chk => chk.value);
    FORM_STATE["Nguồn giống"] = selected.join(", ");
    saveSessionCache();
  }

  function buildCustomHeoBreedCard() {
    const card = document.createElement("div"); card.className = "card card-section"; card.id = "cardHeoGiong";
    const isSxGiong = (FORM_STATE["Sản xuất giống"] === "Có");
    const breeds = [
      { key: "Yorkshire", label: "Yorkshire (Y)" }, { key: "Landrace", label: "Landrace (L)" }, { key: "Pietrain", label: "Pietrain (P)" }, { key: "Duroc", label: "Duroc (D)" },
      { key: "2 máu", label: "Lai 2 máu" }, { key: "3 máu", label: "Lai 3 máu" }, { key: "4 máu", label: "Lai 4 máu" }, { key: "Khác", label: "Giống khác" }
    ];
    const rows = [
      { key: "Nái sinh sản", title: "1. Heo nái sinh sản (Nái đẻ)" },
      { key: "Đực làm việc", title: "2. Heo đực làm việc (Đực giống)" },
      { key: "Nái hậu bị", title: "3. Heo nái hậu bị" },
      { key: "Đực hậu bị", title: "4. Heo đực hậu bị" }
    ];
    const pgVal = FORM_STATE["Phẩm giống"] || "Thuần";
    const curOriginStr = String(FORM_STATE["Nguồn giống"] || "");
    const selectedOrigins = curOriginStr.split(",").map(s => s.trim());

    const originCheckboxesHtml = ["Tự sản xuất", "Mua trong nước", "Nhập ngoại"].map(opt => {
      const checked = selectedOrigins.indexOf(opt) !== -1 ? "checked" : "";
      return `<label class="form-check-label small fw-semibold" style="cursor:pointer;">
        <input type="checkbox" class="form-check-input me-1 heo-breed-origin-chk" value="${opt}" ${checked} onchange="onHeoBreedOriginChange()"> ${opt}
      </label>`;
    }).join("");

    let tableRowsHtml = rows.map(r => {
      let inputsHtml = breeds.map(b => {
        const colName = `${r.key} - ${b.key} (con)`; const val = FORM_STATE[colName] !== undefined ? FORM_STATE[colName] : "";
        return `<div class="col-6 col-sm-3 mb-2"><label class="form-label small mb-1 text-secondary">${b.label}</label><input type="number" step="1" min="0" class="form-control form-control-sm text-center fw-bold" data-col="${colName}" value="${val}" oninput="onFieldChange(this); updateHeoBreedSummary();" placeholder="0"></div>`;
      }).join("");
      return `<div class="border rounded-3 p-2 mb-3 bg-white shadow-sm"><div class="d-flex justify-content-between align-items-center border-bottom pb-1 mb-2"><div><div class="fw-bold text-primary" style="font-size:14px;">${r.title}</div></div><span class="badge bg-primary-subtle text-primary border border-primary-subtle" id="sum_breed_${r.key.replace(/\s+/g,'_')}">Đã nhập: 0 con</span></div><div class="row g-2">${inputsHtml}</div></div>`;
    }).join("");

    card.innerHTML = `
      <div class="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div><span>II.2. ĐÀN GIỐNG &amp; NGUỒN GỐC CON GIỐNG HEO</span></div>
        <div class="form-check form-switch m-0">
          <input class="form-check-input" type="checkbox" id="toggleHeoGiongBox" ${isSxGiong ? "checked" : ""} onchange="toggleHeoBreedSection(this.checked)">
          <label class="form-check-label small fw-bold text-primary" for="toggleHeoGiongBox">Cơ sở có sản xuất con giống</label>
        </div>
      </div>
      <div class="card-body">
        <div id="heoBreedBody" class="${isSxGiong ? "" : "d-none"}">
          <div class="row g-2 mb-3">
            <div class="col-md-6">
              <label class="form-label">Phẩm giống chủ yếu của đàn giống</label>
              <select class="form-select" data-col="Phẩm giống" onchange="onFieldChange(this)">
                <option value="Thuần" ${pgVal === "Thuần" ? "selected" : ""}>Thuần</option>
                <option value="Lai" ${pgVal === "Lai" ? "selected" : ""}>Lai</option>
                <option value="Thuần và Lai" ${pgVal === "Thuần và Lai" ? "selected" : ""}>Cả Thuần và Lai</option>
              </select>
            </div>
          </div>
          ${tableRowsHtml}
        </div>
        <div id="heoBreedEmptyNotice" class="alert alert-light border text-center text-muted py-2 mb-3 small ${isSxGiong ? "d-none" : ""}">
          ℹ️ Bảng cơ cấu giống chỉ điền khi cơ sở có sản xuất con giống (bật công tắc góc phải nếu có).
        </div>

        <div class="border rounded-3 p-2 p-md-3 bg-light">
          <div class="small fw-bold text-primary mb-2">Nguồn gốc con giống của cơ sở (có thể chọn nhiều loại):</div>
          <div class="d-flex flex-wrap gap-3 mb-2">${originCheckboxesHtml}</div>
          <div class="row g-2">
            <div class="col-12 col-md-6">
              <label class="form-label small mb-1">Nơi cung cấp (nếu mua trong nước)</label>
              <input type="text" class="form-control form-control-sm" data-col="Nơi cung cấp trong nước" value="${valAttr('Nơi cung cấp trong nước')}" oninput="onFieldChange(this)" placeholder="Nhập tên trại/công ty cung cấp giống...">
            </div>
            <div class="col-12 col-md-6">
              <label class="form-label small mb-1">Nước nhập khẩu (nếu nhập ngoại)</label>
              <input type="text" class="form-control form-control-sm" data-col="Nước nhập khẩu" value="${valAttr('Nước nhập khẩu')}" oninput="onFieldChange(this)" placeholder="Nhập tên quốc gia nhập khẩu...">
            </div>
          </div>
        </div>
      </div>
    `;
    return card;
  }

  function toggleHeoBreedSection(show) {
    const body = document.getElementById("heoBreedBody"), notice = document.getElementById("heoBreedEmptyNotice");
    if (body && notice) {
      if (show) {
        body.classList.remove("d-none");
        notice.classList.add("d-none");
        setVal("Sản xuất giống", "Có");
      } else {
        body.classList.add("d-none");
        notice.classList.remove("d-none");
        setVal("Sản xuất giống", "Không");
        setVal("Phẩm giống", "");
        ["Yorkshire", "Landrace", "Pietrain", "Duroc", "2 máu", "3 máu", "4 máu", "Khác"].forEach(b => {
          ["Nái sinh sản", "Đực làm việc", "Nái hậu bị", "Đực hậu bị"].forEach(g => {
            setVal(`${g} - ${b} (con)`, "");
          });
        });
        updateHeoBreedSummary();
      }
      saveSessionCache();
    }
  }

  function updateHeoBreedSummary() {
    const breeds = ["Yorkshire", "Landrace", "Pietrain", "Duroc", "2 máu", "3 máu", "4 máu", "Khác"];
    const mapCompare = [
      { key: "Nái sinh sản", totalCol: "Nái đẻ (con)" },
      { key: "Đực làm việc", totalCol: "Đực làm việc (con)" },
      { key: "Nái hậu bị", totalCol: "Nái hậu bị (con)" },
      { key: "Đực hậu bị", totalCol: "Đực hậu bị (con)" }
    ];
    
    mapCompare.forEach(item => {
      let sum = 0; breeds.forEach(b => { sum += num(`${item.key} - ${b} (con)`); });
      const targetTotal = num(item.totalCol), badge = document.getElementById(`sum_breed_${item.key.replace(/\s+/g,'_')}`);
      if (badge) {
        if (targetTotal > 0) {
          badge.innerText = `Đã phân bổ: ${sum} / ${targetTotal} con`;
          if (sum === targetTotal) badge.className = "badge bg-success text-white shadow-sm"; 
          else if (sum > targetTotal) badge.className = "badge bg-danger text-white shadow-sm"; 
          else badge.className = "badge bg-warning text-dark"; 
        } else {
          badge.innerText = `Đã nhập: ${sum} con`;
          badge.className = sum > 0 ? "badge bg-danger text-white shadow-sm" : "badge bg-primary-subtle text-primary border border-primary-subtle";
        }
      }
    });
  }

  function buildSectionIII_Heo() {
    const groups = ["Heo nái", "Heo đực", "Heo thịt", "Heo con theo mẹ"];
    const dgGia = FORM_STATE["Đánh giá giá bán heo thịt"] || "", duDinh = FORM_STATE["Dự định 3 tháng tới"] || "";

    const tangCards = groups.map((g, idx) => `
      <div class="item-subcard"><div class="item-subcard-title"><span>${idx + 1}. ${g}</span><span class="badge bg-primary-subtle text-primary">Tăng đàn</span></div>
      <div class="row g-2"><div class="col-6 col-md-3"><label class="form-label">Sinh sản (con)</label><input type="number" step="1" min="0" class="form-control text-center" data-col="${g} - sinh sản (con)" value="${valAttr(g + ' - sinh sản (con)')}" oninput="onFieldChange(this)"></div><div class="col-6 col-md-3"><label class="form-label">Mua mới (con)</label><input type="number" step="1" min="0" class="form-control text-center" data-col="${g} - mua mới (con)" value="${valAttr(g + ' - mua mới (con)')}" oninput="onFieldChange(this)"></div><div class="col-12 col-md-6"><label class="form-label">Nơi mua mới</label><input type="text" class="form-control" data-col="${g} - nơi mua mới" value="${valAttr(g + ' - nơi mua mới')}" oninput="onFieldChange(this)"></div></div></div>`).join("");

    const giamCards = groups.map((g, idx) => `
      <div class="item-subcard"><div class="item-subcard-title"><span>${idx + 1}. ${g}</span><span class="badge bg-danger-subtle text-danger">Giảm đàn</span></div>
      <div class="row g-2"><div class="col-6 col-md-2"><label class="form-label">Xuất thịt (con)</label><input type="number" step="1" min="0" class="form-control text-center" data-col="${g} - Xuất thịt (con)" value="${valAttr(g + ' - Xuất thịt (con)')}" oninput="onFieldChange(this)"></div><div class="col-6 col-md-2"><label class="form-label">Xuất thịt (kg)</label><input type="number" step="any" min="0" class="form-control text-center" data-col="${g} - Xuất thịt (kg)" value="${valAttr(g + ' - Xuất thịt (kg)')}" oninput="onFieldChange(this)"></div><div class="col-6 col-md-2"><label class="form-label">Bán giống (con)</label><input type="number" step="1" min="0" class="form-control text-center" data-col="${g} - Bán giống (con)" value="${valAttr(g + ' - Bán giống (con)')}" oninput="onFieldChange(this)"></div><div class="col-6 col-md-2"><label class="form-label">Bán giống (kg)</label><input type="number" step="any" min="0" class="form-control text-center" data-col="${g} - Bán giống (kg)" value="${valAttr(g + ' - Bán giống (kg)')}" oninput="onFieldChange(this)"></div><div class="col-6 col-md-2"><label class="form-label">Khác (con)</label><input type="number" step="1" min="0" class="form-control text-center" data-col="${g} - Khác (con)" value="${valAttr(g + ' - Khác (con)')}" oninput="onFieldChange(this)"></div><div class="col-6 col-md-2"><label class="form-label">Khác (kg)</label><input type="number" step="any" min="0" class="form-control text-center" data-col="${g} - Khác (kg)" value="${valAttr(g + ' - Khác (kg)')}" oninput="onFieldChange(this)"></div></div></div>`).join("");

    return `
      <div class="card card-section"><div class="card-header">III.1. TĂNG ĐÀN TRONG 03 THÁNG QUA</div><div class="card-body">${tangCards}</div></div>
      <div class="card card-section"><div class="card-header">III.2. GIẢM ĐÀN TRONG 03 THÁNG QUA</div><div class="card-body"><div class="mb-3"><label class="form-label text-primary">Ghi rõ lý do giảm khác:</label><input type="text" class="form-control" data-col="Lý do giảm khác" value="${valAttr('Lý do giảm khác')}" oninput="onFieldChange(this)"></div>${giamCards}<div class="row g-2 mt-1 pt-2 border-top"><div class="col-12 col-md-6"><label class="form-label">Giá xuất bán bình quân (nghìn đồng/kg)</label><input type="text" class="form-control" data-col="Giá xuất bán" value="${valAttr('Giá xuất bán')}" oninput="onFieldChange(this)"></div><div class="col-12 col-md-6"><label class="form-label">Nơi xuất bán</label><input type="text" class="form-control" data-col="Nơi xuất bán" value="${valAttr('Nơi xuất bán')}" oninput="onFieldChange(this)"></div></div></div></div>
      <div class="card card-section"><div class="card-header">III.3 – III.5. ĐÁNH GIÁ GIÁ BÁN, GIÁ HÒA VỐN & DỰ ĐỊNH TRONG 03 THÁNG TỚI</div><div class="card-body"><div class="row g-3"><div class="col-12 col-md-4"><label class="form-label">3. Đánh giá giá bán heo thịt</label><select class="form-select" data-col="Đánh giá giá bán heo thịt" onchange="onFieldChange(this)"><option value="">-- Chọn đánh giá --</option>${["Cao hơn", "Tương đương", "Thấp hơn", "Không biết"].map(o => `<option value="${o}" ${dgGia === o ? "selected" : ""}>${o}</option>`).join("")}</select></div><div class="col-12 col-md-4"><label class="form-label">4. Giá bán heo trung bình hòa vốn (nghìn đồng/kg)</label><input type="number" step="any" class="form-control" data-col="Giá hòa vốn heo thịt (nghìn đồng/kg)" value="${valAttr('Giá hòa vốn heo thịt (nghìn đồng/kg)')}" oninput="onFieldChange(this)"></div><div class="col-12 col-md-4"><label class="form-label">5. Dự định nuôi heo 03 tháng tới</label><select class="form-select" data-col="Dự định 3 tháng tới" onchange="onFieldChange(this)"><option value="">-- Chọn dự định --</option>${["Mở rộng sản xuất", "Ổn định sản xuất", "Thu hẹp sản xuất", "Ngưng nuôi"].map(o => `<option value="${o}" ${duDinh === o ? "selected" : ""}>${o}</option>`).join("")}</select></div></div></div></div>
    `;
  }
