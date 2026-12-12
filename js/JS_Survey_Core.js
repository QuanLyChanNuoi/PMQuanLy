// ==============================================================================
// 1. JS_Survey_Core: ĐIỀU HƯỚNG, TIỆN ÍCH VÀ RENDER FORM CƠ BẢN
// ==============================================================================

function syncSurveyPoint() {
  const qEl = document.getElementById("selQuarter");
  const pEl = document.getElementById("selPoint");
  if (!qEl || !pEl) return;
  const map = { "1": "01/01", "2": "01/04", "3": "01/07", "4": "01/10" };
  if (map[qEl.value]) pEl.value = map[qEl.value];
}

function clearDraftAndReset() {
  if (confirm("Bạn muốn xóa dữ liệu nháp đang nhập trên màn hình và làm mới phiếu này?")) {
    if (typeof clearDraftCacheOnly === "function") clearDraftCacheOnly();
    startSurvey(ACTIVE_SHEET);
  }
}

function backToHome() {
  document.getElementById("surveyScreen")?.classList.add("d-none");
  document.getElementById("bottomNav")?.classList.add("d-none");
  document.body.classList.remove("survey-mode-active");
  document.getElementById("homeScreen")?.classList.remove("d-none");
  if (typeof saveSessionCache === "function") saveSessionCache();
  if (typeof loadRecentList === "function") loadRecentList();
}

function updateTopMetaBadge(customStatusText) {
  const badge = document.getElementById("surveyMetaTopBadge");
  if (!badge) return;
  const tram = FORM_STATE["Mã trạm"] || (typeof CURRENT_USER !== "undefined" && CURRENT_USER ? CURRENT_USER.stationCode : "KV1");
  const quy = FORM_STATE["Quý"] || "4";
  const nam = FORM_STATE["Năm"] || "2026";
  const ngay = FORM_STATE["Ngày điều tra"] || "";
  const statusPart = customStatusText ? ` | ${customStatusText}` : "";
  badge.innerText = `📌 Trạm ${tram} | Quý ${quy}/${nam} (${ngay})${statusPart}`;
}

function startSurvey(sheetName) {
  ACTIVE_SHEET = sheetName;
  FORM_STATE = {};
  OFFICER_CONFIRM_ROW = null;
  IS_SURVEY_SAVED = false;
  SELECTED_GC_SPECIES = ["ga_mau"];
  SELECTED_TB_SPECIES = ["bo_thit"];

  const userObj = (typeof CURRENT_USER !== "undefined") ? CURRENT_USER : null;
  const isFac = Boolean(userObj && userObj.accountType === "FACILITY");
  if (isFac) {
    SIG_PROVIDER = userObj.savedSignature || "";
    SIG_COLLECTOR = "";
  } else {
    SIG_PROVIDER = "";
    SIG_COLLECTOR = (userObj && userObj.savedSignature) ? userObj.savedSignature : "";
  }

  const today = new Date();
  const dd = String(today.getDate()).padStart(2, "0");
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const yyyy = today.getFullYear();
  const todayFormatted = `${dd}/${mm}/${yyyy}`;

  const selSt = document.getElementById("selStation");
  const selYr = document.getElementById("selYear");
  const selQ = document.getElementById("selQuarter");
  const selPt = document.getElementById("selPoint");

  FORM_STATE["Mã trạm"] = isFac ? (userObj.stationCode || "KV1") : (selSt ? selSt.value : "KV1");
  FORM_STATE["Năm"] = selYr ? selYr.value : String(yyyy);
  FORM_STATE["Quý"] = selQ ? selQ.value : "4";
  FORM_STATE["Thời điểm điều tra"] = selPt ? selPt.value : "01/10";
  FORM_STATE["Ngày điều tra"] = todayFormatted;
  FORM_STATE["Ngày báo cáo"] = todayFormatted;
  FORM_STATE["Tình trạng Mục 5"] = "Điều tra lần đầu";
  FORM_STATE["Ngày xác nhận/cập nhật Mục 5"] = todayFormatted;
  FORM_STATE["Loại hình hoạt động"] = isFac ? (userObj.loaiHinh || "Hộ/Cá nhân") : "Hộ/Cá nhân";
  FORM_STATE["Nhận nuôi gia công"] = "Không";
  FORM_STATE["Sản xuất giống"] = "Không";

  if (isFac) {
    FORM_STATE["Tên đơn vị/cơ sở"] = userObj.facilityName || userObj.fullName || "";
    FORM_STATE["Người cung cấp thông tin"] = userObj.fullName || "";
    FORM_STATE["Điện thoại"] = userObj.phone || "";
    FORM_STATE["Địa chỉ cơ sở"] = userObj.fullAddress || "";
    if (userObj.maSoHo) FORM_STATE["Mã số hộ (Chi cục)"] = userObj.maSoHo;
    if (userObj.maCSCN) FORM_STATE["Mã định danh CSCN"] = userObj.maCSCN;
    FORM_STATE["Người thu thập thông tin"] = "";
  } else {
    FORM_STATE["Người thu thập thông tin"] = userObj ? userObj.fullName : "";
  }

  if (typeof configureSignatureBoxesByRole === "function") configureSignatureBoxesByRole();
  updateTopMetaBadge(isFac ? "⏳ Chưa gửi" : "");

  const badgeEl = document.getElementById("currentFormBadge");
  if (badgeEl) {
    badgeEl.innerText = sheetName === "Heo"
      ? "Mẫu: 01-Heo (Chăn nuôi Heo)"
      : sheetName === "Gia cầm"
        ? "Mẫu: 02-GiaCầm (Chăn nuôi Gia cầm)"
        : "Mẫu: 03-TrauBo (Trâu, Bò, Dê, Cừu & Khác)";
  }

  document.getElementById("saveSuccessAlert")?.classList.add("d-none");
  renderSurveyForm(sheetName);
  if (typeof refreshSignaturePreviews === "function") refreshSignaturePreviews();

  document.getElementById("homeScreen")?.classList.add("d-none");
  document.getElementById("surveyScreen")?.classList.remove("d-none");
  document.getElementById("bottomNav")?.classList.remove("d-none");
  document.body.classList.add("survey-mode-active");
  goToStep(1);
}

function goToStep(step) {
  CURRENT_STEP = step;
  for (let i = 1; i <= 6; i++) {
    const pane = document.getElementById("stepPane_" + i);
    const badge = document.getElementById("st" + i);
    if (pane) {
      if (i === step) pane.classList.remove("d-none");
      else pane.classList.add("d-none");
    }
    if (badge) {
      badge.className = "step-badge" + (i === step ? " active" : (i < step ? " done" : ""));
    }
  }

  const isFac = Boolean(typeof CURRENT_USER !== "undefined" && CURRENT_USER && CURRENT_USER.accountType === "FACILITY");
  const quickSearchBox = document.getElementById("quickSearchBox");
  if (quickSearchBox) {
    quickSearchBox.className = (step === 1 && !isFac) ? "card card-section border-primary mb-3" : "d-none";
  }

  const step6SigArea = document.getElementById("step6SignatureArea");
  if (step6SigArea) {
    step6SigArea.className = step === 6 ? "" : "d-none";
  }

  const btnPrev = document.getElementById("btnPrevStep");
  if (btnPrev) btnPrev.disabled = (step === 1);

  const btnNext = document.getElementById("btnNextStep");
  if (btnNext) {
    if (step === 6) {
      if (IS_SURVEY_SAVED) {
        btnNext.innerText = "🚪 Thoát";
        btnNext.className = "btn btn-danger fw-bold px-4";
      } else {
        btnNext.innerText = "Ký tên ↓";
        btnNext.className = "btn btn-primary fw-bold px-4";
      }
    } else {
      btnNext.innerText = "Mục tiếp theo →";
      btnNext.className = "btn btn-primary fw-bold px-4";
    }
  }

  const stepIndicator = document.getElementById("stepIndicatorText");
  if (stepIndicator) {
    stepIndicator.innerText = `Mục ${["I", "II", "III", "IV", "V", "VI"][step - 1]} / VI`;
  }

  if (typeof saveSessionCache === "function") saveSessionCache();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function changeStep(delta) {
  if (delta === 1 && CURRENT_STEP === 6) {
    if (IS_SURVEY_SAVED && typeof logout === "function") {
      logout();
    } else {
      const sigArea = document.getElementById("step6SignatureArea");
      if (sigArea) sigArea.scrollIntoView({ behavior: "smooth" });
    }
    return;
  }
  const next = CURRENT_STEP + delta;
  if (next >= 1 && next <= 6) goToStep(next);
}

// TRÍCH XUẤT CỘT & ĐIỀU KIỆN
function classifyColumnToStep(col) {
  const g = col.group || "";
  const n = col.name || "";
  const autoSkip = [
    "Mã phiếu", "Mã trạm", "Ngày xác nhận/cập nhật Mục 5",
    "Tài khoản nhập", "Thời gian lưu hệ thống",
    "Link Phiếu PDF (Có chữ ký)", "ID File PDF",
    "Trạng thái xác nhận", "Chữ ký Chủ cơ sở (Base64)"
  ];
  if (autoSkip.indexOf(n) !== -1 || g.indexOf("Hệ thống lưu trữ số") !== -1) return 0;
  if (typeof CURRENT_USER !== "undefined" && CURRENT_USER && CURRENT_USER.accountType === "FACILITY" && n === "Người thu thập thông tin") {
    return 0;
  }

  // Bỏ qua nhóm Nguồn giống tự sinh ở biểu mẫu Heo (đã gộp chọn nhiều loại ở thẻ II.2)
  if (ACTIVE_SHEET === "Heo" && (g.indexOf("Nguồn giống") !== -1 || n === "Nguồn giống" || n === "Nơi cung cấp trong nước" || n === "Nước nhập khẩu")) {
    return 0;
  }

  if (
    g.indexOf("Định danh") !== -1 || g.indexOf("Thông tin cơ sở") !== -1 ||
    g.indexOf("Mục 5") !== -1 || g.indexOf("Hình thức sản xuất") !== -1 ||
    g.indexOf("ATDB") !== -1 || g.indexOf("VietGAHP") !== -1 ||
    g.indexOf("Công nghệ cao") !== -1 || g.indexOf("Tuần hoàn") !== -1
  ) return 1;
  if (g.indexOf("III.") === 0 || g.indexOf("III.") !== -1) return 3;
  if (g.indexOf("II.") === 0 || g.indexOf("Nguồn giống") !== -1) return 2;
  if (g.indexOf("Sản phẩm phụ") !== -1) return 4;
  if (g.indexOf("Dịch vụ thuê ngoài") !== -1) return 5;
  if (g.indexOf("Nội dung khác") !== -1) return 6;
  return 1;
}

function getFieldOptions(colName) {
  const yesNoCols = [
    "Nhận nuôi gia công", "Sản xuất giống", "Công nghệ chuồng trại",
    "Công nghệ giống", "Trong vùng/cơ sở ATDB", "Thức ăn rõ nguồn gốc",
    "Công nghệ xử lý chất thải", "Điều khiển nhiệt/ẩm tự động",
    "Cơ giới hóa/tự động hóa", "Ứng dụng CNTT",
    "Công nghệ bảo quản/khai thác sữa", "Thức ăn TMR"
  ];
  if (yesNoCols.indexOf(colName) !== -1 || colName.indexOf("Lý do - ") === 0) return ["Không", "Có"];
  const map = {
    "Loại hình hoạt động": ["Hộ/Cá nhân", "Doanh nghiệp", "HTX"],
    "Tình trạng Mục 5": ["Điều tra lần đầu", "Không thay đổi", "Có thay đổi"],
    "Nhóm đối tượng": ["Nông hộ", "Quy mô nhỏ", "Quy mô vừa", "Quy mô lớn"],
    "Mức độ ứng dụng CNC": ["Không ứng dụng", "Có ứng dụng", "Ứng dụng một phần", "Ứng dụng đồng bộ"],
    "Chăn nuôi hữu cơ": ["Không", "Theo hướng hữu cơ", "Được chứng nhận hữu cơ"],
    "Phẩm giống": ["Thuần", "Lai", "Thương phẩm"],
    "Trâu - phẩm giống": ["", "Thuần", "Lai"],
    "Bò sữa - phẩm giống": ["", "Thuần", "Lai"],
    "Bò thịt - phẩm giống": ["", "Thuần", "Lai"],
    "Nguồn giống": ["Tự sản xuất", "Mua trong nước", "Nhập ngoại"],
    "Đánh giá giá bán heo thịt": ["Cao hơn", "Tương đương", "Thấp hơn", "Không biết"],
    "Đánh giá giá bán": ["Cao hơn", "Tương đương", "Thấp hơn", "Không xác định/không biết"],
    "Đánh giá giá bán sản phẩm chính": ["Cao hơn (có lãi)", "Tương đương (hòa vốn)", "Thấp hơn (bị lỗ)", "Không biết"],
    "Dự định 3 tháng tới": ["Ổn định sản xuất", "Mở rộng sản xuất", "Thu hẹp sản xuất", "Ngưng nuôi"],
    "Dê - mục đích khai thác": ["", "Kiêm dụng", "Thịt", "Sữa"],
    "Nơi tiêu thụ chính": ["", "Lò mổ", "Bán đi các tỉnh khác", "Thương lái tại chỗ"]
  };
  return map[colName] || null;
}

function isReadonlyCalculated(colName) {
  if (colName === "Số thứ tự phiếu (trạm nhập)" && typeof CURRENT_USER !== "undefined" && CURRENT_USER && CURRENT_USER.accountType === "FACILITY") {
    return true;
  }
  const calcCols = [
    "Heo nái (con)", "Nái đẻ (con)", "Heo đực (con)", "Heo thịt (nhóm) (con)",
    "Tổng đàn heo (con)", "Tổng chi phí thuê ngoài (triệu đồng)",
    "Tổng trâu - Trâu cái (con)", "Tổng trâu - Trâu đực (con)", "Tổng trâu - Trâu thịt (con)",
    "Tổng bò - Bò cái giống (con)", "Tổng bò - Bò đực giống (con)",
    "Tổng bò - Bò thịt (con)", "Tổng bò - Bò sữa (con)", "Tổng bò - Bò sữa cái sinh sản (con)"
  ];
  return calcCols.indexOf(colName) !== -1;
}

function valAttr(colName) {
  const v = FORM_STATE[colName];
  return (v === undefined || v === null) ? "" : String(v).replace(/"/g, "&quot;");
}

function vInputRow(label, colName, rowClass, isReadonly, placeholder) {
  const val = valAttr(colName);
  const roAttr = isReadonly ? "readonly" : "";
  const roClass = isReadonly ? "calc-readonly" : "";
  const ph = placeholder || (isReadonly ? "Tự cộng" : "0");
  return `<div class="v-field-row ${rowClass || ""}"><div class="v-field-label">${label}</div><div class="v-field-input"><input type="number" step="any" min="0" class="form-control form-control-sm text-end fw-bold ${roClass}" ${roAttr} data-col="${colName}" value="${val}" oninput="onFieldChange(this)" placeholder="${ph}"></div></div>`;
}

// RENDER FORM CHÍNH LẶP QUA 6 BƯỚC
function renderSurveyForm(sheetName) {
  const cols = (typeof SCHEMAS !== "undefined" && SCHEMAS[sheetName]) ? SCHEMAS[sheetName] : [];
  const container = document.getElementById("dynamicStepsContainer");
  if (!container) return;
  container.innerHTML = "";

  const stepTitles = {
    1: "MỤC I. ĐỊNH DANH & THÔNG TIN CƠ SỞ CHĂN NUÔI",
    2: "MỤC II. TÌNH HÌNH CHĂN NUÔI VÀ SẢN XUẤT GIỐNG",
    3: "MỤC III. BIẾN ĐỘNG ĐÀN, SẢN LƯỢNG & DỰ ĐỊNH 3 THÁNG TỚI",
    4: "MỤC IV. SẢN PHẨM PHỤ TRONG CHĂN NUÔI",
    5: "MỤC V. DỊCH VỤ PHỤC VỤ CHĂN NUÔI THUÊ NGOÀI",
    6: "MỤC VI. NỘI DUNG KHÁC & KÝ XÁC NHẬN"
  };

  for (let s = 1; s <= 6; s++) {
    const stepDiv = document.createElement("div");
    stepDiv.id = "stepPane_" + s;
    stepDiv.className = s === 1 ? "" : "d-none";

    if (s === 2 && sheetName === "Gia cầm" && typeof buildCustomSectionII_GiaCam === "function") {
      stepDiv.appendChild(buildCustomSectionII_GiaCam());
      container.appendChild(stepDiv);
      continue;
    }
    if (s === 2 && sheetName === "Trâu Bò Dê Cừu" && typeof buildCustomSectionII_TrauBo === "function") {
      stepDiv.appendChild(buildCustomSectionII_TrauBo());
      container.appendChild(stepDiv);
      continue;
    }
    if (s === 3 && typeof buildCustomSectionIII === "function") {
      stepDiv.appendChild(buildCustomSectionIII(sheetName));
      container.appendChild(stepDiv);
      continue;
    }

    const stepCols = cols.filter(c => classifyColumnToStep(c) === s);
    const grouped = {};
    const groupOrder = [];
    stepCols.forEach(c => {
      if (sheetName === "Heo" && ((c.group && c.group.indexOf("Nguồn giống") !== -1) || c.name === "Nguồn giống" || c.name === "Nơi cung cấp trong nước" || c.name === "Nước nhập khẩu")) {
        return;
      }
      const gName = c.group || stepTitles[s];
      if (!grouped[gName]) {
        grouped[gName] = [];
        groupOrder.push(gName);
      }
      grouped[gName].push(c);
    });

    groupOrder.forEach(gName => {
      if (sheetName === "Heo" && gName.indexOf("II. Tổng đàn heo") !== -1 && typeof buildCustomHeoTotalFlockCard === "function") {
        stepDiv.appendChild(buildCustomHeoTotalFlockCard());
        return;
      }
      if (sheetName === "Heo" && gName.indexOf("II. Đàn giống heo") !== -1 && typeof buildCustomHeoBreedCard === "function") {
        stepDiv.appendChild(buildCustomHeoBreedCard());
        return;
      }
      if (sheetName === "Heo" && gName.indexOf("Nguồn giống") !== -1) return;
      if (gName.indexOf("Công nghệ cao") !== -1 && typeof buildCustomCncCard === "function") {
        stepDiv.appendChild(buildCustomCncCard(sheetName));
        return;
      }

      const card = document.createElement("div");
      card.className = "card card-section";
      const isMuc5Sub = (s === 1 && (gName.indexOf("Hình thức sản xuất") !== -1 || gName.indexOf("ATDB") !== -1 || gName.indexOf("VietGAHP") !== -1 || gName.indexOf("Công nghệ cao") !== -1 || gName.indexOf("Tuần hoàn") !== -1));
      if (isMuc5Sub) card.classList.add("muc5-detail-card");

      let filterHintHtml = "";
      if (s === 2 && (sheetName === "Gia cầm" || sheetName === "Trâu Bò Dê Cừu") && gName.indexOf("II.") !== -1) {
        filterHintHtml = `<span class="badge bg-info text-dark ms-2">Nhập số lượng loài có nuôi (bỏ trống nếu không nuôi)</span>`;
      }

      card.innerHTML = `<div class="card-header d-flex justify-content-between align-items-center"><span>${gName}</span>${filterHintHtml}</div><div class="card-body"><div class="row g-2" id="grp_${s}_${gName.replace(/\W/g, "_")}"></div></div>`;
      stepDiv.appendChild(card);

      const rowBox = card.querySelector(".row");
      grouped[gName].forEach(col => {
        const colDiv = document.createElement("div");
        const isLongText = col.name.indexOf("Địa chỉ") !== -1 || col.name.indexOf("Thông tin khác") !== -1;
        colDiv.className = isLongText ? "col-12" : "col-6 col-md-4";

        const opts = getFieldOptions(col.name);
        const isCalc = isReadonlyCalculated(col.name);

        try {
          let rawVal = "";
          if (FORM_STATE && col && col.name && FORM_STATE[col.name] !== undefined && FORM_STATE[col.name] !== null) {
            rawVal = String(FORM_STATE[col.name]);
          }
          const safeVal = rawVal.replace(/"/g, "&quot;");

          let inputHtml = "";
          if (opts) {
            const optsArray = Array.isArray(opts) ? opts : (typeof opts === "string" ? opts.split(",").map(s => s.trim()) : []);
            inputHtml = `<select class="form-select border-primary-subtle" data-col="${col.name}" onchange="onFieldChange(this)">
              <option value="">-- Chọn --</option>
              ${optsArray.map(o => `<option value="${o}" ${rawVal === o ? "selected" : ""}>${o}</option>`).join("")}
            </select>`;
          } else if (isLongText) {
            inputHtml = `<textarea class="form-control border-primary-subtle" rows="2" data-col="${col.name}" oninput="onFieldChange(this)" placeholder="Nhập ${col.name}...">${rawVal}</textarea>`;
          } else {
            inputHtml = `<input type="text" step="any" class="form-control border-primary-subtle ${isCalc ? "calc-readonly bg-light" : ""}" ${isCalc ? "readonly" : ""} data-col="${col.name}" value="${safeVal}" oninput="onFieldChange(this)">`;
          }

          colDiv.innerHTML = `<label class="form-label fw-bold text-dark" style="font-size: 13px;">${col ? col.name : "Chưa rõ"}</label>${inputHtml}`;
          rowBox.appendChild(colDiv);
        } catch (renderError) {
          console.error("Lỗi vẽ cột:", col.name, renderError);
          colDiv.innerHTML = `<div class="alert alert-danger p-2 m-0 border-danger" style="font-size:12px;"><b>Lỗi tải cột:</b> ${col ? col.name : "Unknown"}</div>`;
          rowBox.appendChild(colDiv);
        }
      });
    });

    container.appendChild(stepDiv);
  }
}
