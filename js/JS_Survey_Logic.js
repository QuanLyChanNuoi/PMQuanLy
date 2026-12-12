  // ==============================================================================
  // 4. JS_Survey_Logic: TÍNH TOÁN CÔNG THỨC, TÌM KIẾM, OCR ĐIỆN THOẠI, EXCEL & PHÂN QUYỀN 05 CẤP
  // ==============================================================================

  function onFieldChange(el) {
    const colName = el.getAttribute("data-col");
    if (!colName) return;

    if (el.type === "checkbox") {
      FORM_STATE[colName] = el.checked ? "Có" : "";
    } else {
      FORM_STATE[colName] = el.value;
    }

    if (colName === "Người cung cấp thông tin") {
      const lblProv = document.getElementById("lblProviderName");
      if (lblProv) lblProv.innerText = el.value;
    }

    if (colName === "Ngày điều tra") {
      if (FORM_STATE["Tình trạng Mục 5"] === "Điều tra lần đầu" || FORM_STATE["Tình trạng Mục 5"] === "Có thay đổi") {
        FORM_STATE["Ngày xác nhận/cập nhật Mục 5"] = el.value;
      }
    }

    if (colName === "Tình trạng Mục 5") {
      const cards = document.querySelectorAll(".muc5-detail-card");
      cards.forEach(c => {
        if (el.value === "Không thay đổi") c.classList.add("d-none");
        else c.classList.remove("d-none");
      });
      if (el.value === "Điều tra lần đầu" || el.value === "Có thay đổi") {
        FORM_STATE["Ngày xác nhận/cập nhật Mục 5"] = FORM_STATE["Ngày điều tra"] || "";
      } else if (el.value === "Không thay đổi" && !FORM_STATE["Ngày xác nhận/cập nhật Mục 5"]) {
        FORM_STATE["Ngày xác nhận/cập nhật Mục 5"] = "";
      }
    }

    recalculateFormulas();
    if (ACTIVE_SHEET === "Heo") {
      if (colName === "Sản xuất giống") {
        const chk = document.getElementById("toggleHeoGiongBox");
        if (chk) {
          chk.checked = (el.value === "Có");
          if (typeof toggleHeoBreedSection === "function") toggleHeoBreedSection(chk.checked);
        }
      }
      if (typeof updateHeoBreedSummary === "function") updateHeoBreedSummary();
    }
    saveSessionCache();
  }

  function num(colName) {
    const v = parseFloat(FORM_STATE[colName]);
    return isNaN(v) ? 0 : v;
  }

  function setVal(colName, val) {
    FORM_STATE[colName] = val;
    const el = document.querySelector(`[data-col="${colName}"]`);
    if (el) el.value = val;
  }

  function recalculateFormulas() {
    const mandatoryCnc = ["Công nghệ chuồng trại", "Công nghệ giống", "Trong vùng/cơ sở ATDB", "Thức ăn rõ nguồn gốc", "Công nghệ xử lý chất thải"];
    const optionalCnc = ["Điều khiển nhiệt/ẩm tự động", "Cơ giới hóa/tự động hóa", "Ứng dụng CNTT"];
    let mCount = 0, oCount = 0;
    mandatoryCnc.forEach(k => { if (FORM_STATE[k] === "Có") mCount++; });
    optionalCnc.forEach(k => { if (FORM_STATE[k] === "Có") oCount++; });

    if (mCount === 0) setVal("Mức độ ứng dụng CNC", "Không ứng dụng");
    else if (mCount === 5 && oCount >= 2) setVal("Mức độ ứng dụng CNC", "Ứng dụng đồng bộ");
    else if (mCount === 5 && oCount >= 1) setVal("Mức độ ứng dụng CNC", "Ứng dụng một phần");
    else setVal("Mức độ ứng dụng CNC", "Có ứng dụng");

    if (ACTIVE_SHEET === "Heo") {
      const naiDe = num("Nái mang thai (con)") + num("Nái khô (con)") + num("Nái nuôi con (con)");
      const heoNai = naiDe + num("Nái hậu bị (con)");
      const heoDuc = num("Đực làm việc (con)") + num("Đực hậu bị (con)");
      const heoThitNhom = num("Heo cai sữa (con)") + num("Heo thịt (chi tiết) (con)");
      const tongDanHeo = heoNai + heoDuc + heoThitNhom + num("Heo con theo mẹ (con)");

      setVal("Nái đẻ (con)", naiDe || "");
      setVal("Heo nái (con)", heoNai || "");
      setVal("Heo đực (con)", heoDuc || "");
      setVal("Heo thịt (nhóm) (con)", heoThitNhom || "");
      setVal("Tổng đàn heo (con)", tongDanHeo || "");
    }

    if (ACTIVE_SHEET === "Gia cầm") {
      const gaMau = num("Gà lông màu - hướng thịt (con)") + num("Gà lông màu - hướng trứng (con)") + num("Gà lông màu - giống (con)");
      const gaTrang = num("Gà lông trắng - hướng thịt (con)") + num("Gà lông trắng - hướng trứng (con)") + num("Gà lông trắng - giống (con)");
      const vit = num("Vịt - hướng thịt (con)") + num("Vịt - hướng trứng (con)") + num("Vịt - giống (con)");
      const ngan = num("Ngan - hướng thịt (con)") + num("Ngan - hướng trứng (con)") + num("Ngan - giống (con)");
      const ngong = num("Ngỗng - hướng thịt (con)") + num("Ngỗng - hướng trứng (con)") + num("Ngỗng - giống (con)");
      const cut = num("Chim cút - hướng thịt (con)") + num("Chim cút - hướng trứng (con)") + num("Chim cút - giống (con)");
      const daDieu = num("Đà điểu - hướng thịt (con)") + num("Đà điểu - hướng trứng (con)") + num("Đà điểu - giống (con)");

      if (gaMau > 0) setVal("Gà lông màu (con)", gaMau);
      if (gaTrang > 0) setVal("Gà lông trắng (con)", gaTrang);
      if (vit > 0) setVal("Vịt (con)", vit);
      if (ngan > 0) setVal("Ngan (con)", ngan);
      if (ngong > 0) setVal("Ngỗng (con)", ngong);
      if (cut > 0) setVal("Chim cút (con)", cut);
      if (daDieu > 0) setVal("Đà điểu (con)", daDieu);

      const gcFlockTypes = ["Bồ câu", "Gà thịt lông màu", "Gà thịt lông trắng", "Gà chuyên trứng", "Gà sinh sản/giống", "Vịt thịt", "Vịt chuyên trứng", "Vịt sinh sản/giống", "Ngan", "Ngỗng", "Chim cút", "Đà điểu", "Vịt trời", "Khác"];
      gcFlockTypes.forEach(g => {
        setVal(g + " - tổng tăng (con)", num(g + " - tự sản xuất (con)") + num(g + " - mua mới (con)") || "");
      });
    }

    if (ACTIVE_SHEET === "Trâu Bò Dê Cừu") {
      ["Trâu cái (con)", "Trâu đực (con)", "Trâu thịt (con)"].forEach(suffix => {
        setVal("Tổng trâu - " + suffix,
          num("Nghé dưới 6 tháng - " + suffix) +
          num("Trâu 6 tháng–1 năm - " + suffix) +
          num("Trâu 1–2 năm - " + suffix) +
          num("Trâu trên 2 năm - " + suffix) || ""
        );
      });

      ["Bò cái (con)", "Bò đực (con)", "Bò thịt (con)", "Bò sữa (con)", "Bò sữa cái sinh sản (con)"].forEach(suffix => {
        setVal("Tổng bò - " + suffix,
          num("Bê dưới 6 tháng - " + suffix) +
          num("Bò dưới 1 năm - " + suffix) +
          num("Bò 1–dưới 2 năm - " + suffix) +
          num("Bò từ 2 năm trở lên - " + suffix) || ""
        );
      });

      const tongDe = num("Dê giống (con)") + num("Dê thịt (con)") + num("Dê sữa (con)");
      if (tongDe > 0) setVal("Tổng dê (con)", tongDe);
      const tongCuu = num("Cừu giống (con)") + num("Cừu thịt (con)");
      if (tongCuu > 0) setVal("Tổng cừu (con)", tongCuu);

      const tbPrefixes = ["Trâu", "Bò sữa", "Bò thịt/bò lai Sind", "Dê", "Cừu", "Khác 1", "Khác 2"];
      tbPrefixes.forEach(p => {
        setVal(p + " - tổng tăng (con)", num(p + " - tự sinh sản (con)") + num(p + " - mua mới (con)") || "");
      });
    }

    let totalServiceCost = 0;
    Object.keys(FORM_STATE).forEach(k => {
      if (k.indexOf("chi phí (triệu đồng)") !== -1 && k !== "Tổng chi phí thuê ngoài (triệu đồng)") {
        totalServiceCost += num(k);
      }
    });
    setVal("Tổng chi phí thuê ngoài (triệu đồng)", totalServiceCost > 0 ? Number(totalServiceCost.toFixed(3)) : "");
  }

  function doSearchFacility() {
    const kw = document.getElementById("txtSearchFacility").value;
    const stCode = FORM_STATE["Mã trạm"] || "ALL";
    const box = document.getElementById("searchResultList");
    box.innerHTML = `<div class="small text-muted py-1">Đang tìm kiếm...</div>`;
    google.script.run
      .withSuccessHandler(items => {
        if (!items || items.length === 0) {
          box.innerHTML = `<div class="small text-danger py-1">Không tìm thấy cơ sở khớp từ khóa.</div>`;
          return;
        }
        box.innerHTML = items.map(it => `
          <button type="button" class="list-group-item list-group-item-action py-1 small" onclick='applyFacilityHistory(${JSON.stringify(it.data).replace(/'/g, "&#39;")})'>
            <b>${it.label}</b> <span class="badge bg-primary float-end">Chọn tự điền</span>
          </button>
        `).join("");
      })
      .searchFacilityHistory(ACTIVE_SHEET, stCode, kw);
  }

  function applyFacilityHistory(dataObj) {
    Object.keys(dataObj).forEach(k => { if (dataObj[k] !== "") setVal(k, dataObj[k]); });
    setVal("Tình trạng Mục 5", "Không thay đổi");
    const elMuc5 = document.querySelector(`[data-col="Tình trạng Mục 5"]`);
    if (elMuc5) onFieldChange(elMuc5);
    document.getElementById("searchResultList").innerHTML = "";
    alert("Đã tự động điền thông tin cơ sở và chuyển Mục 5 sang 'Không thay đổi'!");
  }

  function configureSignatureBoxesByRole() {
    const isFac = (CURRENT_USER && CURRENT_USER.accountType === "FACILITY");
    const boxInteractive = document.getElementById("collectorSigInteractiveBox");
    const boxNotice = document.getElementById("collectorSigFacilityNotice");
    const btnSubmit = document.getElementById("btnMainSubmitSurvey");

    if (isFac) {
      if (boxInteractive) boxInteractive.classList.add("d-none");
      if (boxNotice) boxNotice.classList.remove("d-none");
      if (btnSubmit) {
        btnSubmit.className = "btn btn-success btn-lg w-100 fw-bold py-3 shadow";
        btnSubmit.innerText = "📨 GỬI PHIẾU KÊ KHAI VỀ TRẠM CHĂN NUÔI VÀ THÚ Y (" + (CURRENT_USER.stationCode || "KV") + ")";
      }
    } else {
      if (boxInteractive) boxInteractive.classList.remove("d-none");
      if (boxNotice) boxNotice.classList.add("d-none");
      if (btnSubmit) {
        if (OFFICER_CONFIRM_ROW) {
          const curStatus = String(FORM_STATE["Trạng thái xác nhận"] || "").trim();
          const mode = getRecordEditActionMode_(FORM_STATE["Mã trạm"]);
          if (curStatus === "Đã xác nhận" && mode === "REQUEST_EDIT") {
            btnSubmit.className = "btn btn-info text-white btn-lg w-100 fw-bold py-3 shadow";
            btnSubmit.innerText = "📝 GỬI ĐỀ XUẤT CHỈNH SỬA CHỜ CHUYÊN VIÊN / LÃNH ĐẠO TRẠM DUYỆT (DÒNG " + OFFICER_CONFIRM_ROW + ")";
          } else if (curStatus === "Đã xác nhận") {
            btnSubmit.className = "btn btn-primary btn-lg w-100 fw-bold py-3 shadow";
            btnSubmit.innerText = "💾 LƯU CHỈNH SỬA PHIẾU & XUẤT LẠI FILE PDF (DÒNG " + OFFICER_CONFIRM_ROW + ")";
          } else if (curStatus.indexOf("Chờ duyệt sửa") !== -1) {
            btnSubmit.className = "btn btn-success btn-lg w-100 fw-bold py-3 shadow";
            btnSubmit.innerText = "✅ PHÊ DUYỆT NỘI DUNG CHỈNH SỬA CỦA NVTY & XUẤT LẠI PDF (DÒNG " + OFFICER_CONFIRM_ROW + ")";
          } else {
            btnSubmit.className = "btn btn-warning text-dark btn-lg w-100 fw-bold py-3 shadow";
            btnSubmit.innerText = "✅ KÝ XÁC NHẬN THÔNG TIN & XUẤT LẠI FILE PDF ĐỦ 2 CHỮ KÝ (DÒNG " + OFFICER_CONFIRM_ROW + ")";
          }
        } else {
          btnSubmit.className = "btn btn-success btn-lg w-100 fw-bold py-3 shadow";
          btnSubmit.innerText = "✅ HOÀN TẤT ĐIỀU TRA: LƯU DÒNG EXCEL & XUẤT PHIẾU PDF";
        }
      }
    }
    syncAdminAccountManagerButton_();
  }

  // ==============================================================================
  // HÀM TẢI DANH SÁCH PHIẾU CHỜ DUYỆT & YÊU CẦU CHỈNH SỬA (NVTY)
  // ==============================================================================
  function loadPendingFacilityList() {
    if (!CURRENT_USER || CURRENT_USER.accountType === "FACILITY") return;

    try { if (typeof updateOfficerSigStatusBadge === "function") updateOfficerSigStatusBadge(); } catch (e) {}

    const rawSt = String(CURRENT_USER.stationCode || "").trim().toUpperCase();
    const stCode = (rawSt && rawSt !== "ALL" && rawSt !== "QLCN") ? rawSt : "";
    const perms = getCurrentUserEffectivePerms_();
    const canApproveAny = !!(perms && (perms.canApproveNew || perms.canApproveEdit || perms.canDirectEditConfirmed));

    const tbody = document.getElementById("pendingFacilityTableBody");
    const badge = document.getElementById("pendingCountBadge");
    const chkAll = document.getElementById("chkSelectAllPending");

    if (chkAll) chkAll.checked = false;
    try { if (typeof updateSelectedPendingCount === "function") updateSelectedPendingCount(); } catch (e) {}

    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-2">⏳ Đang kiểm tra phiếu chờ xác nhận...</td></tr>`;

    google.script.run
      .withSuccessHandler(list => {
        try {
          const count = list ? list.length : 0;
          if (badge) badge.innerText = count + " phiếu chờ";

          if (!list || count === 0) {
            tbody.innerHTML = `<tr><td colspan="8" class="text-center text-success fw-semibold py-3">🎉 Hiện tại không có phiếu nào đang chờ Trạm xác nhận hoặc chờ duyệt sửa.</td></tr>`;
            return;
          }

          let htmlRows = "";
          list.forEach(item => {
            const isEditReq = String(item.trangThai || "").indexOf("Chờ duyệt sửa") !== -1;
            const maPhieuDisplay = (item.maPhieu && String(item.maPhieu).trim() !== "")
              ? `<span class="fw-bold text-primary">${item.maPhieu}</span>`
              : `<span class="badge bg-secondary-subtle text-secondary border">⏳ Chờ cấp số</span>`;

            const isWarning = (item.trangThai && String(item.trangThai).indexOf("sai số") !== -1);
            const rowBgClass = isEditReq ? "bg-info-subtle" : (isWarning ? "bg-danger-subtle" : "");
            const statusSubBadge = isEditReq
              ? `<div class="badge bg-info text-dark mt-1" style="font-size:10px;">📝 NVTY xin duyệt sửa</div>`
              : (isWarning ? `<div class="badge bg-danger mt-1" style="font-size:10px;">⚠️ Lệch số liệu</div>` : "");

            const canDelItem = canCurrentUserDeleteRecord_(item.maTram);
            const delBtnPending = canDelItem
              ? `<button type="button" class="btn btn-sm btn-danger fw-bold py-1 px-2 shadow-sm"
                  data-sheet="${item.sheetName}" data-row="${item.rowNumber}" data-name="${(item.tenCoSo || "").replace(/"/g, "&quot;")}" data-code="${(item.maPhieu || "").replace(/"/g, "&quot;")}"
                  onclick="handleDeleteSavedOrPendingRecord(this.getAttribute('data-sheet'), parseInt(this.getAttribute('data-row'), 10), this.getAttribute('data-name'), this.getAttribute('data-code'))"
                  title="Từ chối và xóa phiếu trùng/lỗi này">🗑️ Xóa</button>`
              : "";

            const actionBtnsHtml = canApproveAny
              ? `<div class="d-flex flex-column flex-sm-row gap-1 justify-content-center">
                  <button type="button" class="btn btn-sm btn-success fw-bold py-1 px-2 shadow-sm"
                    data-sheet="${item.sheetName}" data-row="${item.rowNumber}" data-name="${(item.tenCoSo || "").replace(/"/g, "&quot;")}"
                    onclick="quickConfirmSingleRecord(this.getAttribute('data-sheet'), parseInt(this.getAttribute('data-row'), 10), this.getAttribute('data-name'))"
                    title="${isEditReq ? "Phê duyệt nội dung chỉnh sửa" : "Xác nhận ngay phiếu này"}">${isEditReq ? "✅ Duyệt sửa" : "⚡ Duyệt"}</button>
                  <button type="button" class="btn btn-sm btn-warning fw-bold text-dark py-1 px-2 shadow-sm"
                    onclick="openRecordForOfficerConfirm('${item.sheetName}', ${item.rowNumber})"
                    title="Mở chi tiết toàn bộ phiếu để kiểm tra/chỉnh sửa">✍️ Xem/Sửa</button>
                  ${delBtnPending}
                </div>`
              : `<span class="badge bg-secondary-subtle text-secondary border">⏳ Chờ Chuyên viên / Lãnh đạo duyệt</span>`;

            htmlRows += `
            <tr class="${rowBgClass}">
              <td class="text-center">
                <input type="checkbox" class="form-check-input pending-row-chk" ${canApproveAny ? "" : "disabled"}
                  data-sheet="${item.sheetName}" data-row="${item.rowNumber}" data-name="${(item.tenCoSo || "").replace(/"/g, "&quot;")}"
                  onchange="if(typeof updateSelectedPendingCount === 'function') updateSelectedPendingCount()">
              </td>
              <td class="text-center"><span class="badge bg-primary">${item.sheetName}</span><div class="small text-muted">Dòng ${item.rowNumber}</div></td>
              <td class="text-center">${maPhieuDisplay}<br/>${statusSubBadge}</td>
              <td class="text-center fw-bold">${item.maTram || ""}</td>
              <td>
                <div class="fw-bold">${item.tenCoSo || ""}</div>
                <div class="small text-muted">📍 ${item.diaChi || ""}</div>
              </td>
              <td>
                <div>${item.nguoiCungCap || ""}</div>
                <div class="small text-primary">📞 ${item.dienThoai || ""}</div>
              </td>
              <td class="text-center">
                ${item.pdfUrl ? `<a href="${item.pdfUrl}" target="_blank" class="btn btn-sm btn-outline-danger py-0 px-2">📄 Xem PDF</a>` : ""}
              </td>
              <td class="text-center">${actionBtnsHtml}</td>
            </tr>`;
          });

          tbody.innerHTML = htmlRows;
          try { if (typeof updateSelectedPendingCount === "function") updateSelectedPendingCount(); } catch (e) {}
        } catch (renderError) {
          tbody.innerHTML = `<tr><td colspan="8" class="text-center text-danger fw-bold py-3">❌ Lỗi hiển thị giao diện: ${renderError.message}</td></tr>`;
        }
      })
      .withFailureHandler(err => {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center text-danger fw-bold py-3">❌ Lỗi máy chủ: ${err.message}</td></tr>`;
      })
      .getPendingFacilityRecords(stCode);
  }

  function toggleSelectAllPending(checked) {
    document.querySelectorAll(".pending-row-chk:not(:disabled)").forEach(chk => { chk.checked = checked; });
    updateSelectedPendingCount();
  }

  function updateSelectedPendingCount() {
    const chks = document.querySelectorAll(".pending-row-chk:checked");
    const lbl = document.getElementById("lblSelectedPendingCount");
    if (lbl) lbl.innerText = chks.length;
  }

  function quickConfirmSingleRecord(sheetName, rowNumber, facilityName) {
    const executeBatchOne = (sigToUse) => {
      showLoading(`Đang xác nhận, cấp mã số phiếu chính thức & xuất PDF đủ 2 chữ ký cho cơ sở "${facilityName}"...`);
      google.script.run
        .withSuccessHandler(res => {
          hideLoading();
          if (!res || !res.success) {
            alert(res ? res.message : "Lỗi khi xác nhận!");
            return;
          }
          const info = (res.results && res.results[0]) ? res.results[0] : {};
          alert(`✅ Đã xác nhận thành công!\n• Cơ sở: ${facilityName}\n• Mã phiếu chính thức: ${info.maPhieu || ""}\n• Đã xuất lại file PDF đủ 2 chữ ký trên Google Drive.`);
          loadPendingFacilityList();
          loadRecentList();
        })
        .withFailureHandler(err => {
          hideLoading();
          alert("Lỗi máy chủ: " + err.message);
        })
        .batchConfirmFacilityRecordsByOfficer({
          items: [{ sheetName: sheetName, rowNumber: rowNumber }],
          user: getCleanAdminPayloadUser_() || CURRENT_USER,
          sigCollector: sigToUse,
          saveCollectorSig: true
        });
    };

    const curSig = SIG_COLLECTOR || (CURRENT_USER && CURRENT_USER.savedSignature) || "";
    if (!curSig) {
      alert("Bạn chưa có chữ ký mẫu Cán bộ! Vui lòng ký tên vào bảng chữ ký hiện ra tiếp theo để hệ thống đóng chữ ký xác nhận.");
      PENDING_BATCH_CALLBACK = (newSig) => executeBatchOne(newSig);
      openSigModal("collector_default");
      return;
    }

    if (confirm(`Xác nhận duyệt nhanh cho cơ sở "${facilityName}" (Dòng ${rowNumber} - Sheet ${sheetName})?`)) {
      executeBatchOne(curSig);
    }
  }

  function handleBatchConfirmSelected() {
    const chks = Array.from(document.querySelectorAll(".pending-row-chk:checked"));
    if (chks.length === 0) {
      alert("Vui lòng tích chọn ít nhất 1 phiếu ở cột đầu tiên (hoặc tích ô Chọn tất cả ở tiêu đề bảng) để xác nhận đồng loạt!");
      return;
    }

    const items = chks.map(c => ({
      sheetName: c.getAttribute("data-sheet"),
      rowNumber: parseInt(c.getAttribute("data-row"), 10),
      facilityName: c.getAttribute("data-name")
    }));

    const executeBatchAll = (sigToUse) => {
      showLoading(`Đang xác nhận đồng loạt ${items.length} phiếu, cấp Mã số phiếu liên tiếp & xuất lại ${items.length} file PDF đủ 2 chữ ký...`);
      google.script.run
        .withSuccessHandler(res => {
          hideLoading();
          if (!res || !res.success) {
            alert(res ? res.message : "Lỗi xác nhận đồng loạt!");
            return;
          }
          const codes = (res.results || []).map(r => `${r.tenCoSo}: ${r.maPhieu}`).join("\n• ");
          alert(`🎉 ${res.message}\n\nDanh sách Mã phiếu vừa cấp:\n• ${codes}`);
          loadPendingFacilityList();
          loadRecentList();
        })
        .withFailureHandler(err => {
          hideLoading();
          alert("Lỗi máy chủ khi duyệt đồng loạt: " + err.message);
        })
        .batchConfirmFacilityRecordsByOfficer({
          items: items,
          user: getCleanAdminPayloadUser_() || CURRENT_USER,
          sigCollector: sigToUse,
          saveCollectorSig: true
        });
    };

    const curSig = SIG_COLLECTOR || (CURRENT_USER && CURRENT_USER.savedSignature) || "";
    if (!curSig) {
      alert(`Bạn đã chọn ${items.length} phiếu để xác nhận đồng loạt. Vui lòng ký chữ ký Cán bộ vào bảng hiện ra tiếp theo để hệ thống đóng dấu chữ ký cho cả ${items.length} phiếu!`);
      PENDING_BATCH_CALLBACK = (newSig) => executeBatchAll(newSig);
      openSigModal("collector_default");
      return;
    }

    if (confirm(`Bạn có chắc chắn muốn XÁC NHẬN ĐỒNG LOẠT ${items.length} phiếu đã chọn?\n\nHệ thống sẽ tự động:\n1. Cấp Số thứ tự & Mã phiếu chính thức liên tiếp.\n2. Điền tên & đóng chữ ký Cán bộ.\n3. Xuất lại file PDF.`)) {
      executeBatchAll(curSig);
    }
  }

  // ==============================================================================
  // MỞ PHIẾU CHỜ / PHIẾU ĐÃ DUYỆT ĐỂ KIỂM TRA, CHỈNH SỬA & ĐỐI CHIẾU POPUP PDF
  // ==============================================================================
  var CURRENT_SCAN_PREVIEW_URL = "";
  var IS_SPLIT_SCREEN_ACTIVE = false;

  function openRecordForOfficerConfirm(sheetName, rowNumber) {
    showLoading("Đang tải dữ liệu phiếu (dòng " + rowNumber + ") và chuẩn bị màn hình đối chiếu...");
    google.script.run
      .withSuccessHandler(function(res) {
        hideLoading();
        if (!res || !res.success) {
          alert(res ? res.message : "Không thể tải dữ liệu phiếu!");
          return;
        }

        ACTIVE_SHEET = sheetName;
        OFFICER_CONFIRM_ROW = res.rowNumber;
        IS_SURVEY_SAVED = false;
        FORM_STATE = res.formData || {};

        Object.keys(FORM_STATE).forEach(function(k) {
          var v = FORM_STATE[k];
          if (v === null || v === undefined) {
            FORM_STATE[k] = "";
          } else {
            var s = String(v).trim();
            if (/^[1-9][\d\.,]*$/.test(s) && (s.indexOf(".") !== -1 || s.indexOf(",") !== -1)) {
              s = s.replace(/\./g, "").replace(/,+$/, "").replace(/,/g, ".");
              FORM_STATE[k] = s;
            }
          }
        });

        if (!FORM_STATE["Người thu thập thông tin"] && CURRENT_USER) {
          FORM_STATE["Người thu thập thông tin"] = CURRENT_USER.fullName || "";
        }
        SIG_PROVIDER = res.sigProvider || "";
        SIG_COLLECTOR = (CURRENT_USER && CURRENT_USER.savedSignature) ? CURRENT_USER.savedSignature : "";

        SELECTED_GC_SPECIES = [];
        SELECTED_TB_SPECIES = [];

        var alertEl = document.getElementById("saveSuccessAlert");
        if (alertEl) alertEl.classList.add("d-none");

        renderSurveyForm(sheetName);

        try {
          var elMuc5 = document.querySelector('[data-col="Tình trạng Mục 5"]');
          if (elMuc5 && elMuc5.value === "Không thay đổi") {
            document.querySelectorAll(".muc5-detail-card").forEach(function(c) { c.classList.add("d-none"); });
          }
          if (ACTIVE_SHEET === "Heo") {
            var chk = document.getElementById("toggleHeoGiongBox");
            if (chk) {
              chk.checked = (FORM_STATE["Sản xuất giống"] === "Có");
              if (typeof toggleHeoBreedSection === "function") toggleHeoBreedSection(chk.checked);
            }
            if (typeof updateHeoBreedSummary === "function") updateHeoBreedSummary();
          }
          var curStatus = String(FORM_STATE["Trạng thái xác nhận"] || "").trim();
          if (typeof updateTopMetaBadge === "function") {
            updateTopMetaBadge(curStatus === "Đã xác nhận" ? "✏️ Chỉnh sửa phiếu đã duyệt" : "⏳ Chờ ký duyệt");
          }
          var badgeEl = document.getElementById("currentFormBadge");
          if (badgeEl) {
            badgeEl.innerText = (curStatus === "Đã xác nhận" ? "✏️ CHỈNH SỬA PHIẾU: " : "🔍 XÁC NHẬN PHIẾU: ") +
              (FORM_STATE["Mã phiếu"] || "") + " (Dòng " + res.rowNumber + ")";
          }
          if (FORM_STATE["Người cung cấp thông tin"]) {
            var lblProvider = document.getElementById("lblProviderName");
            if (lblProvider) lblProvider.innerText = FORM_STATE["Người cung cấp thông tin"];
          }
          if (typeof configureSignatureBoxesByRole === "function") configureSignatureBoxesByRole();
          if (typeof refreshSignaturePreviews === "function") refreshSignaturePreviews();
        } catch (e) {
          console.warn("Bỏ qua lỗi phụ:", e);
        }

        var homeEl = document.getElementById("homeScreen");
        var surveyEl = document.getElementById("surveyScreen");
        var bottomNavEl = document.getElementById("bottomNav");

        if (homeEl && surveyEl && homeEl.contains(surveyEl)) {
          homeEl.parentNode.insertBefore(surveyEl, homeEl.nextSibling);
        }
        if (homeEl && bottomNavEl && homeEl.contains(bottomNavEl)) {
          homeEl.parentNode.insertBefore(bottomNavEl, homeEl.nextSibling);
        }

        if (homeEl) homeEl.classList.add("d-none");
        if (surveyEl) {
          surveyEl.classList.remove("d-none");
          surveyEl.style.display = "";
          var p = surveyEl.parentElement;
          while (p && p !== document.body) {
            if (p.id !== "homeScreen") {
              p.classList.remove("d-none");
              if (window.getComputedStyle(p).display === "none") p.style.display = "block";
            }
            p = p.parentElement;
          }
        }
        if (bottomNavEl) bottomNavEl.classList.remove("d-none");
        document.body.classList.add("survey-mode-active");

        setupSplitScreenForScan(res.pdfFileId, res.pdfUrl);

        if (typeof goToStep === "function") goToStep(1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
      .withFailureHandler(function(err) {
        hideLoading();
        alert("Lỗi tải phiếu: " + err.message);
      })
      .getRecordForOfficerConfirm(sheetName, rowNumber);
  }

  function setupSplitScreenForScan(fileId, fileUrl) {
    var previewUrl = "";
    if (fileId && String(fileId).trim() !== "") {
      previewUrl = "https://drive.google.com/file/d/" + String(fileId).trim() + "/preview";
    } else if (fileUrl && fileUrl.indexOf("/d/") !== -1) {
      var match = fileUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) previewUrl = "https://drive.google.com/file/d/" + match[1] + "/preview";
    }
    CURRENT_SCAN_PREVIEW_URL = previewUrl;

    var surveyEl = document.getElementById("surveyScreen");
    if (!surveyEl) return;

    var toolbar = document.getElementById("splitScreenToolbar");
    if (!toolbar) {
      toolbar = document.createElement("div");
      toolbar.id = "splitScreenToolbar";
      toolbar.className = "alert alert-warning d-flex justify-content-between align-items-center flex-wrap gap-2 py-2 px-3 mb-3 shadow-sm border-warning";
      surveyEl.insertBefore(toolbar, surveyEl.firstChild);
    }

    if (!previewUrl) {
      toolbar.classList.add("d-none");
      return;
    }

    toolbar.classList.remove("d-none");
    toolbar.innerHTML =
      '<div>' +
        '<span class="fw-bold text-dark">📄 Phiếu này có đính kèm Bản Scan PDF gốc!</span>' +
        '<span class="small text-muted ms-2 d-none d-md-inline">Mở Popup hoặc Tab mới để đối chiếu số liệu.</span>' +
      '</div>' +
      '<div class="d-flex gap-2">' +
        '<button type="button" class="btn btn-sm btn-primary fw-bold" onclick="openPdfPopup()">👁️ Mở Cửa sổ Đối chiếu (Popup)</button>' +
        '<a href="' + fileUrl + '" target="_blank" class="btn btn-sm btn-outline-danger fw-bold">↗ Mở Tab mới</a>' +
      '</div>';

    var leftPane = document.getElementById("splitLeftPane");
    var rightPane = document.getElementById("splitRightPane");
    if (leftPane) leftPane.classList.add("d-none");
    if (rightPane) rightPane.className = "col-12";
  }

  function openPdfPopup() {
    if (!CURRENT_SCAN_PREVIEW_URL) {
      alert("Không tìm thấy link PDF của phiếu này!");
      return;
    }
    var popWidth = Math.floor(window.screen.width * 0.45);
    var popHeight = Math.floor(window.screen.height * 0.85);
    var popSpecs = "width=" + popWidth + ",height=" + popHeight + ",left=10,top=10,resizable=yes,scrollbars=yes";
    window.open(CURRENT_SCAN_PREVIEW_URL, "ScanPreviewPopup", popSpecs);
  }

  function toggleSplitScreenScan() {}
  function enableSplitScreenLayout() {}
  function disableSplitScreenLayout() {}

  function submitAll() {
    if (!FORM_STATE["Tên đơn vị/cơ sở"]) {
      alert("Vui lòng nhập 'Tên đơn vị/cơ sở' tại Mục I trước khi lưu!");
      goToStep(1);
      return;
    }

    const isFac = (CURRENT_USER && CURRENT_USER.accountType === "FACILITY");

    if (!isFac && OFFICER_CONFIRM_ROW) {
      const curStatus = String(FORM_STATE["Trạng thái xác nhận"] || "").trim();
      const editMode = getRecordEditActionMode_(FORM_STATE["Mã trạm"]);
      const isNvtyRequestEdit = (curStatus === "Đã xác nhận" && editMode === "REQUEST_EDIT");

      if (!isNvtyRequestEdit && !SIG_COLLECTOR) {
        alert("Vui lòng ký tên vào khung '2. Chữ ký NGƯỜI THU THẬP THÔNG TIN (Cán bộ Trạm CNTY)' trước khi xác nhận!");
        return;
      }
      showLoading(isNvtyRequestEdit
        ? "Đang gửi đề xuất chỉnh sửa phiếu lên Chuyên viên / Lãnh đạo Trạm phê duyệt..."
        : "Đang lưu xác nhận phiếu & kết xuất lại file PDF hoàn chỉnh...");
      google.script.run
        .withSuccessHandler(res => {
          hideLoading();
          if (!res.success) { alert(res.message); return; }
          OFFICER_CONFIRM_ROW = null;
          clearDraftCacheOnly();
          const alertBox = document.getElementById("saveSuccessAlert");
          alertBox.classList.remove("d-none");
          document.getElementById("saveSuccessTitle").innerText = "✅ " + res.message;
          document.getElementById("saveSuccessDesc").innerText = res.isEditRequest
            ? `Mã phiếu: ${res.maPhieu} | Trạm: ${res.maTram} | Phiếu đã chuyển sang trạng thái 'Chờ duyệt sửa (NVTY)' tại dòng ${res.rowNumber}.`
            : `Mã phiếu: ${res.maPhieu} | Trạm: ${res.maTram} | Đã cập nhật dòng số ${res.rowNumber} sang trạng thái 'Đã xác nhận' và lưu file PDF '${res.pdfName}' vào Google Drive.`;
          if (res.pdfUrl) document.getElementById("btnOpenPdf").href = res.pdfUrl;
          alertBox.scrollIntoView({ behavior: "smooth" });
        })
        .withFailureHandler(err => {
          hideLoading();
          alert("Lỗi máy chủ khi xác nhận/chỉnh sửa phiếu: " + err.message);
        })
        .confirmFacilityRecordByOfficer({
          sheetName: ACTIVE_SHEET,
          rowNumber: OFFICER_CONFIRM_ROW,
          formData: FORM_STATE,
          user: getCleanAdminPayloadUser_() || CURRENT_USER,
          sigProvider: SIG_PROVIDER,
          sigCollector: SIG_COLLECTOR,
          saveCollectorSig: document.getElementById("chkSaveCollectorSig") ? document.getElementById("chkSaveCollectorSig").checked : false
        });
      return;
    }

    if (!SIG_PROVIDER) {
      if (isFac) {
        alert("Vui lòng chạm vào khung số 1 để ký tên xác nhận thông tin kê khai trước khi gửi phiếu!");
        return;
      }
      if (!confirm("Chủ cơ sở (Người cung cấp thông tin) chưa ký tên trên màn hình. Bạn có muốn tiếp tục lưu không?")) {
        return;
      }
    }

    showLoading(isFac
      ? "Đang gửi phiếu kê khai về Trạm CNTY phụ trách & khởi tạo file PDF có chữ ký của cơ sở..."
      : "Đang ghi dòng dữ liệu vào Sheet & khởi tạo file PDF có chữ ký trên Google Drive...");

    const payload = {
      sheetName: ACTIVE_SHEET,
      formData: FORM_STATE,
      user: getCleanAdminPayloadUser_() || CURRENT_USER,
      isFacilitySelfSubmit: isFac,
      sigProvider: SIG_PROVIDER,
      sigCollector: isFac ? "" : SIG_COLLECTOR,
      saveCollectorSig: document.getElementById("chkSaveCollectorSig") ? document.getElementById("chkSaveCollectorSig").checked : false
    };

    google.script.run
      .withSuccessHandler(res => {
        hideLoading();
        if (!res.success) {
          alert(res.message);
          return;
        }
        IS_SURVEY_SAVED = true;
        clearDraftCacheOnly();
        updateTopMetaBadge(`Mã phiếu: ${res.maPhieu} | ${isFac ? "✅ Đã gửi Trạm " + res.maTram : "✅ Đã lưu"}`);

        const btnNext = document.getElementById("btnNextStep");
        if (btnNext) {
          btnNext.innerText = "🚪 Thoát";
          btnNext.className = "btn btn-danger fw-bold px-4";
        }

        const btnNextFac = document.getElementById("btnNextFacilityAfterSave");
        const btnExitFac = document.getElementById("btnExitAfterSave");
        if (isFac) {
          if (btnNextFac) btnNextFac.classList.add("d-none");
          if (btnExitFac) btnExitFac.classList.remove("d-none");
        } else {
          if (btnNextFac) btnNextFac.classList.remove("d-none");
          if (btnExitFac) btnExitFac.classList.add("d-none");
        }

        const alertBox = document.getElementById("saveSuccessAlert");
        alertBox.classList.remove("d-none");
        document.getElementById("saveSuccessTitle").innerText = "✅ " + res.message;
        document.getElementById("saveSuccessDesc").innerText = isFac
          ? `Mã phiếu: ${res.maPhieu} | Hệ thống đã tự động phân phiếu về Trạm ${res.maTram} (dòng số ${res.rowNumber}) và tạo file PDF có chữ ký của cơ sở.`
          : `Mã phiếu: ${res.maPhieu} | Trạm: ${res.maTram} | Đã lưu tại dòng số ${res.rowNumber} trên Sheet '${ACTIVE_SHEET}' và lưu file PDF '${res.pdfName}' vào Google Drive.`;
        document.getElementById("btnOpenPdf").href = res.pdfUrl;
        alertBox.scrollIntoView({ behavior: "smooth" });
      })
      .withFailureHandler(err => {
        hideLoading();
        alert("Lỗi máy chủ khi lưu phiếu: " + err.message);
      })
      .submitSurveyRecord(payload);
  }

  function resetForNextFacility() {
    startSurvey(ACTIVE_SHEET);
  }

  // ==============================================================================
  // XỬ LÝ GIAO DIỆN & TẢI XUỐNG BÁO CÁO EXCEL ĐÚNG MẪU (MỤC 3 - ADMIN)
  // ==============================================================================
  function colIdxToLetter_(idx) {
    let s = "";
    let n = idx + 1;
    while (n > 0) {
      const r = (n - 1) % 26;
      s = String.fromCharCode(65 + r) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  function updateExportColumns() {
    const sheetName = document.getElementById("exportSheetSelect").value;
    const container = document.getElementById("exportColumnsContainer");
    const cols = SCHEMAS[sheetName] || [];

    if (!cols.length) {
      container.innerHTML = `<div class="small text-muted">Đang tải danh sách cột của mẫu ${sheetName}...</div>`;
      return;
    }

    container.innerHTML = cols.map((colObj, idx) => {
      const zeroIdx = (colObj.colIndex ? colObj.colIndex - 1 : idx);
      const colLet = colIdxToLetter_(zeroIdx);
      const isSystemCol = (colObj.group === "Hệ thống lưu trữ số") || (colObj.name && colObj.name.indexOf("Base64") !== -1);
      const isChecked = isSystemCol ? "" : "checked";

      return `
        <div class="form-check form-check-inline mb-1 ms-2">
          <input class="form-check-input export-col-chk border-success" type="checkbox"
            value="${zeroIdx}" data-system="${isSystemCol ? "1" : "0"}"
            id="chk_exp_${zeroIdx}" ${isChecked}>
          <label class="form-check-label small" for="chk_exp_${zeroIdx}">
            <span class="text-muted fw-semibold">[${colLet}]</span> ${colObj.name}
          </label>
        </div>`;
    }).join("");
  }

  function selectAllExportCols(checked) {
    document.querySelectorAll(".export-col-chk").forEach(chk => { chk.checked = checked; });
  }

  function selectStandardTemplateCols() {
    document.querySelectorAll(".export-col-chk").forEach(chk => {
      chk.checked = (chk.getAttribute("data-system") !== "1");
    });
  }

  function handleExportReport() {
    if (typeof XLSX === "undefined") {
      alert("⚠️ Thư viện xuất Excel (SheetJS) chưa tải xong. Vui lòng tải lại trang!");
      return;
    }

    const sheetName = document.getElementById("exportSheetSelect").value;
    const allChks = Array.from(document.querySelectorAll(".export-col-chk"));
    const visibleColIndexes = allChks
      .filter(c => c.checked)
      .map(c => parseInt(c.value, 10));

    if (visibleColIndexes.length === 0) {
      alert("⚠️ Vui lòng tích chọn ít nhất 1 cột để hiển thị trong tệp Excel!");
      return;
    }

    showLoading("Đang tổng hợp dữ liệu (gồm cả file Backup Archive) và tạo tệp Excel đúng mẫu...");
    google.script.run
      .withSuccessHandler(res => {
        hideLoading();
        if (!res || !res.success) {
          alert("Lỗi: " + (res ? res.message : "Không nhận được dữ liệu từ máy chủ."));
          return;
        }
        downloadDataAsTemplateXLSX(res, visibleColIndexes);
      })
      .withFailureHandler(err => {
        hideLoading();
        alert("Lỗi máy chủ khi xuất báo cáo: " + err.message);
      })
      .getAdminReportData(sheetName, visibleColIndexes);
  }

  function downloadDataAsTemplateXLSX(res, visibleColIndexes) {
    const visibleSet = new Set(visibleColIndexes);
    const colHeaders = res.colHeaders || [];
    const totalCols = colHeaders.length;

    const aoa = (res.headerRows || []).concat(res.dataRows || []);
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    const colsConfig = [];
    for (let c = 0; c < totalCols; c++) {
      const headerText = String(colHeaders[c] || "");
      let wch = Math.min(Math.max(headerText.length + 4, 12), 34);
      if (c === 8 || c === 13) wch = 32;
      colsConfig.push({
        wch: wch,
        hidden: !visibleSet.has(c)
      });
    }
    ws["!cols"] = colsConfig;

    ws["!rows"] = [
      { hpt: 24 },
      { hpt: 20 },
      { hpt: 20 },
      { hpt: 22 },
      { hpt: 32 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, res.sheetName || "BaoCao");

    const now = new Date();
    const dateStr = now.getFullYear() +
      String(now.getMonth() + 1).padStart(2, "0") +
      String(now.getDate()).padStart(2, "0");
    const safeName = String(res.sheetName || "BaoCao").replace(/\s+/g, "_");
    XLSX.writeFile(wb, `Bao_Cao_Chuan_Mau_${safeName}_${dateStr}.xlsx`);
  }

  // ==============================================================================
  // XỬ LÝ CHỤP PHIẾU TRÊN ĐIỆN THOẠI & TẢI SCAN PDF (CÓ TỰ ĐỘNG NÉN ẢNH)
  // ==============================================================================
  let SCAN_FILE_QUEUE = [];

  function addFileToQueue(inputElement) {
    if (!inputElement.files || inputElement.files.length === 0) return;

    Array.from(inputElement.files).forEach(file => {
      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

      if (isPdf) {
        if (file.size > 15 * 1024 * 1024) {
          alert(`⚠️ Tệp PDF "${file.name}" nặng ${(file.size / (1024 * 1024)).toFixed(1)} MB (vượt quá 15 MB của trình duyệt web).\n\nVới tệp PDF nặng (15–48 MB), vui lòng đưa tệp lên thư mục Google Drive và chạy qua menu "⚙️ Công cụ Chi cục -> Chạy OCR PDF nặng" trên Google Sheets.`);
          return;
        }
        if (SCAN_FILE_QUEUE.length > 0) {
          alert("⚠️ File PDF đã bao gồm sẵn nhiều trang, không thể ghép chung với ảnh chụp lẻ. Hệ thống sẽ thay thế hàng đợi bằng file PDF này.");
        }
        SCAN_FILE_QUEUE = [file];
      } else {
        const hasPdf = SCAN_FILE_QUEUE.some(f => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
        if (hasPdf) {
          alert("⚠️ Hàng đợi đang chứa file PDF. Vui lòng xóa file PDF đi nếu muốn chụp nhiều ảnh lẻ.");
          return;
        }
        if (SCAN_FILE_QUEUE.length >= 12) {
          alert("⚠️ Nên gửi tối đa 12 ảnh mỗi lượt (tương đương 1–3 phiếu giấy) để điện thoại xử lý nhanh và không bị ngắt kết nối.");
          return;
        }
        SCAN_FILE_QUEUE.push(file);
      }
    });

    inputElement.value = "";
    renderScanFileQueue();
  }

  function renderScanFileQueue() {
    const container = document.getElementById("capturedImagesContainer");
    const btnProcess = document.getElementById("btnProcessScan");

    if (SCAN_FILE_QUEUE.length === 0) {
      container.innerHTML = `<div class="text-muted small w-100 text-center py-2" id="emptyCaptureNotice">Chưa có ảnh/file nào được thêm. Bấm "Chụp thêm trang mới" để bắt đầu.</div>`;
      btnProcess.disabled = true;
      btnProcess.innerText = "⬆️ GỬI VÀ TẠO PHIẾU CHỜ DUYỆT (0 TRANG)";
      return;
    }

    container.innerHTML = "";
    SCAN_FILE_QUEUE.forEach((file, index) => {
      const fileBadge = document.createElement("div");
      fileBadge.className = "d-flex align-items-center bg-white border rounded px-2 py-1 shadow-sm";
      fileBadge.style.fontSize = "12px";

      const isPdf = file.type.includes("pdf") || file.name.toLowerCase().endsWith(".pdf");
      const icon = isPdf ? "📄" : "🖼️";
      const sizeKB = Math.round(file.size / 1024);
      const shortName = file.name.length > 16 ? file.name.substring(0, 13) + "..." : file.name;

      fileBadge.innerHTML = `
        <span class="me-2">${icon} Trang ${index + 1}: ${shortName} (${sizeKB > 1024 ? (sizeKB / 1024).toFixed(1) + "MB" : sizeKB + "KB"})</span>
        <button type="button" class="btn btn-sm btn-close" style="font-size: 8px;" onclick="removeFileFromQueue(${index})" title="Xóa trang này"></button>
      `;
      container.appendChild(fileBadge);
    });

    btnProcess.disabled = false;
    btnProcess.className = "btn btn-info w-100 fw-bold py-2 shadow-sm text-white";
    btnProcess.innerText = `⬆️ GỬI VÀ TẠO PHIẾU CHỜ DUYỆT (${SCAN_FILE_QUEUE.length} TRANG)`;
  }

  function removeFileFromQueue(index) {
    SCAN_FILE_QUEUE.splice(index, 1);
    renderScanFileQueue();
  }

  function compressImageFileToBase64_(file, maxWidth, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Không đọc được ảnh " + file.name));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error("Định dạng ảnh không hợp lệ: " + file.name));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxWidth) {
            h = Math.round((h * maxWidth) / w);
            w = maxWidth;
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          resolve({
            fileName: file.name.replace(/\.[^.]+$/, "") + ".jpg",
            mimeType: "image/jpeg",
            base64Data: dataUrl.split(",")[1]
          });
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function handleProcessScanQueue() {
    if (!CURRENT_USER) {
      alert("🔒 Vui lòng đăng nhập tài khoản Cán bộ Trạm trước khi tải file lên!");
      return;
    }
    if (SCAN_FILE_QUEUE.length === 0) return;

    const sheetType = document.getElementById("scanSheetType").value;
    const statusEl = document.getElementById("scanUploadStatus");

    let selectedStation = CURRENT_USER.stationCode;
    if (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin()) {
      const adminStationSel = document.getElementById("scanStationCode");
      if (adminStationSel && adminStationSel.value) {
        selectedStation = (adminStationSel.value === "AUTO") ? "ALL" : adminStationSel.value;
      }
    }
    const userPayload = getCleanAdminPayloadUser_() || {};
    userPayload.stationCode = selectedStation;

    statusEl.style.color = "blue";
    statusEl.innerText = `⏳ Đang tối ưu dung lượng ${SCAN_FILE_QUEUE.length} trang trên thiết bị...`;
    showLoading(`Đang nén ảnh tối ưu, ghép PDF và bóc tách dữ liệu OCR (${SCAN_FILE_QUEUE.length} trang)...`);

    const readPromises = SCAN_FILE_QUEUE.map(file => {
      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      if (isPdf) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = () => reject(new Error("Lỗi đọc PDF"));
          reader.onload = e => resolve({
            fileName: file.name,
            mimeType: "application/pdf",
            base64Data: e.target.result.split(",")[1]
          });
          reader.readAsDataURL(file);
        });
      }
      return compressImageFileToBase64_(file, 1600, 0.78);
    });

    Promise.all(readPromises)
      .then(filesData => {
        google.script.run
          .withSuccessHandler(res => {
            hideLoading();
            if (res && res.success) {
              statusEl.style.color = "green";
              statusEl.innerText = "✅ " + res.message;
              alert("🎉 " + res.message);
              SCAN_FILE_QUEUE = [];
              renderScanFileQueue();
              if (typeof loadPendingFacilityList === "function") loadPendingFacilityList();
              if (typeof loadDashboardStats === "function") loadDashboardStats();
            } else {
              const msg = res ? res.message : "Không nhận được phản hồi từ máy chủ.";
              statusEl.style.color = "red";
              statusEl.innerText = "❌ Lỗi: " + msg;
              alert("Lỗi từ máy chủ: " + msg);
            }
          })
          .withFailureHandler(err => {
            hideLoading();
            statusEl.style.color = "red";
            statusEl.innerText = "❌ Lỗi mạng/Quá dung lượng gửi!";
            alert("Lỗi kết nối máy chủ: " + err.message);
          })
          .processUploadedScan(filesData, sheetType, userPayload);
      })
      .catch(err => {
        hideLoading();
        statusEl.style.color = "red";
        statusEl.innerText = "❌ " + err.message;
        alert("Lỗi xử lý tệp trước khi gửi: " + err.message);
      });
  }

  // ==============================================================================
  // XỬ LÝ XÓA PHIẾU TRÙNG / LỖI (CẢ PHIẾU CHỜ DUYỆT & PHIẾU ĐÃ LƯU)
  // ==============================================================================
  function handleDeleteSavedOrPendingRecord(sheetName, rowNumber, facilityName, maPhieu) {
    const codeLabel = maPhieu ? ` (${maPhieu})` : "";
    if (!confirm(`⚠️ XÁC NHẬN XÓA PHIẾU TRÙNG / LỖI:\n\nBạn có chắc chắn muốn XÓA phiếu${codeLabel} của cơ sở "${facilityName}" (Dòng ${rowNumber} - Biểu mẫu ${sheetName})?\n\n- Dữ liệu dòng này sẽ bị xóa khỏi Google Sheets.\n- Tệp PDF đính kèm sẽ chuyển vào thùng rác.\n- Thao tác này không thể hoàn tác!`)) {
      return;
    }

    showLoading("Đang xóa phiếu trùng/lỗi và cập nhật lại danh sách...");
    google.script.run
      .withSuccessHandler(function(res) {
        hideLoading();
        if (res && res.success) {
          alert("✅ " + res.message);
          if (typeof loadPendingFacilityList === "function") loadPendingFacilityList();
          if (typeof loadRecentList === "function") loadRecentList(RECENT_HISTORY_STATE.page || 1);
          if (typeof loadDashboardStats === "function") loadDashboardStats();
        } else {
          alert("❌ Lỗi: " + (res ? res.message : "Không thể xóa phiếu!"));
        }
      })
      .withFailureHandler(function(err) {
        hideLoading();
        alert("Lỗi kết nối máy chủ: " + err.message);
      })
      .deleteSurveyRecordByOfficer({
        sheetName: sheetName,
        rowNumber: rowNumber,
        user: getCleanAdminPayloadUser_() || CURRENT_USER
      });
  }

  function handleDeletePendingRecord(sheetName, rowNumber, facilityName) {
    handleDeleteSavedOrPendingRecord(sheetName, rowNumber, facilityName, "");
  }

  // ==============================================================================
  // TẢI MẪU EXCEL & NHẬP HÀNG LOẠT EXCEL 9 TRẠM (TỰ NHẬN TRẠM & ĐỌC ĐỦ 3 SHEET)
  // ==============================================================================
  const VALID_EXCEL_SHEETS = ["Heo", "Gia cầm", "Trâu Bò Dê Cừu"];

  function downloadStationExcelTemplate() {
    if (typeof XLSX === "undefined") {
      alert("Thư viện Excel (SheetJS) chưa được nạp, vui lòng tải lại trang!");
      return;
    }
    var sheetTypeEl = document.getElementById("bulkExcelSheetType");
    var rawMode = sheetTypeEl ? sheetTypeEl.value : "Heo";
    var sheetType = (rawMode === "AUTO") ? "Heo" : rawMode;
    var rawSt = (CURRENT_USER && CURRENT_USER.stationCode) ? String(CURRENT_USER.stationCode).trim().toUpperCase() : "ALL";
    var stCode = (rawSt !== "ALL" && rawSt !== "QLCN") ? rawSt : "ALL";

    showLoading("Đang trích xuất danh sách cơ sở chuẩn của Trạm (" + sheetType + ") ra file Excel...");
    google.script.run
      .withSuccessHandler(function(res) {
        hideLoading();
        if (!res || !res.success) {
          alert(res ? res.message : "Lỗi tạo file mẫu!");
          return;
        }
        var ws = XLSX.utils.json_to_sheet(res.rows, { header: res.headers });
        var wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, sheetType);
        var fileName = "Mau_Nhap_Nhanh_" + sheetType.replace(/\s+/g, "_") + "_" + stCode + "_Quy4.xlsx";
        XLSX.writeFile(wb, fileName);
      })
      .withFailureHandler(function(err) {
        hideLoading();
        alert("Lỗi tải file mẫu: " + err.message);
      })
      .getStationTemplateData(sheetType, stCode);
  }

  function formatExcelDateVN_(val) {
    if (val instanceof Date && !isNaN(val.getTime())) {
      var d = String(val.getDate()).padStart(2, "0");
      var m = String(val.getMonth() + 1).padStart(2, "0");
      var y = val.getFullYear();
      return d + "/" + m + "/" + y;
    }
    return val;
  }

  function parseSingleExcelSheet_(workbook, sheetName, fileName, fallbackHeoB2) {
    var ws = workbook.Sheets[sheetName];
    if (!ws) return { rows: [], detectedStations: [] };

    var cellB2 = ws["B2"] ? String(ws["B2"].w || ws["B2"].v || "").trim().toUpperCase() : "";
    var fileKvMatch = String(fileName || "").match(/KV[1-9]/i);
    var fileKv = fileKvMatch ? fileKvMatch[0].toUpperCase() : "";
    var rawUserSt = (typeof CURRENT_USER !== "undefined" && CURRENT_USER && CURRENT_USER.stationCode)
      ? String(CURRENT_USER.stationCode).trim().toUpperCase() : "";
    var userKv = (rawUserSt !== "ALL" && rawUserSt !== "QLCN") ? rawUserSt : "";

    var fallbackStation = (/^KV[1-9]$/.test(cellB2) ? cellB2 : "")
      || (/^KV[1-9]$/.test(fallbackHeoB2) ? fallbackHeoB2 : "")
      || fileKv
      || userKv;

    var matrix = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: "" });
    var matrixFormatted = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: "" });
    if (!matrix || matrix.length < 2) return { rows: [], detectedStations: [] };

    var headerRowIdx = -1;
    for (var r = 0; r < Math.min(10, matrix.length); r++) {
      var normalizedRow = matrix[r].map(function(c) { return String(c || "").normalize("NFC").trim(); });
      if (normalizedRow.indexOf("Tên đơn vị/cơ sở") !== -1) {
        headerRowIdx = r;
        break;
      }
    }
    if (headerRowIdx === -1) return { rows: [], detectedStations: [] };

    var headers = matrix[headerRowIdx].map(function(h) { return String(h || "").normalize("NFC").trim(); });
    var idxTenCS = headers.indexOf("Tên đơn vị/cơ sở");
    var idxMaTram = headers.indexOf("Mã trạm");
    var textHeaders = ["Mã số hộ (Chi cục)", "Mã định danh CSCN", "Điện thoại"];

    var rows = [];
    var stationSet = new Set();

    for (var r2 = headerRowIdx + 1; r2 < matrix.length; r2++) {
      var rawRow = matrix[r2] || [];
      var dispRow = matrixFormatted[r2] || [];

      var tenCS = String(dispRow[idxTenCS] || rawRow[idxTenCS] || "").normalize("NFC").trim();
      if (!tenCS) continue;

      var obj = {};
      for (var c = 0; c < headers.length; c++) {
        var h = headers[c];
        if (!h) continue;

        var v = rawRow[c];
        var vDisp = String(dispRow[c] || "").normalize("NFC").trim();

        if (textHeaders.indexOf(h) !== -1) {
          if (vDisp !== "") obj[h] = vDisp;
        } else if (v instanceof Date) {
          obj[h] = formatExcelDateVN_(v);
        } else if (typeof v === "string") {
          var cleanStr = v.normalize("NFC").trim();
          if (cleanStr !== "") obj[h] = cleanStr;
        } else if (v !== "" && v !== null && v !== undefined) {
          obj[h] = v;
        }
      }

      var rowStation = (idxMaTram > -1 && obj["Mã trạm"]) ? String(obj["Mã trạm"]).trim().toUpperCase() : "";
      if (!/^KV[1-9]$/.test(rowStation)) {
        rowStation = fallbackStation;
      }
      if (rowStation) {
        obj["Mã trạm"] = rowStation;
        stationSet.add(rowStation);
      }

      rows.push(obj);
    }

    return { rows: rows, detectedStations: Array.from(stationSet) };
  }

  async function parseExcelFilesToBatches_(files, selectedMode) {
    var batches = [];
    var summaryLines = [];

    for (var fIdx = 0; fIdx < files.length; fIdx++) {
      var file = files[fIdx];
      var buffer = await file.arrayBuffer();
      var workbook = XLSX.read(buffer, { type: "array", cellDates: true });

      var wsHeo = workbook.Sheets["Heo"];
      var heoB2 = (wsHeo && wsHeo["B2"]) ? String(wsHeo["B2"].w || wsHeo["B2"].v || "").trim().toUpperCase() : "";

      var targetSheets = [];
      if (selectedMode === "AUTO") {
        targetSheets = VALID_EXCEL_SHEETS.filter(function(s) { return workbook.SheetNames.indexOf(s) !== -1; });
      } else {
        if (workbook.SheetNames.indexOf(selectedMode) !== -1) {
          targetSheets = [selectedMode];
        } else if (workbook.SheetNames.length === 1) {
          targetSheets = [workbook.SheetNames[0]];
        }
      }

      var fileStats = [];
      var fileStations = new Set();

      targetSheets.forEach(function(srcSheetName) {
        var destSheetName = VALID_EXCEL_SHEETS.indexOf(srcSheetName) !== -1 ? srcSheetName : selectedMode;
        var parsed = parseSingleExcelSheet_(workbook, srcSheetName, file.name, heoB2);
        if (parsed.rows.length > 0) {
          parsed.detectedStations.forEach(function(st) { fileStations.add(st); });
          var CHUNK_SIZE = 150;
          for (var start = 0; start < parsed.rows.length; start += CHUNK_SIZE) {
            batches.push({
              fileName: file.name,
              sheetName: destSheetName,
              rows: parsed.rows.slice(start, start + CHUNK_SIZE),
              stations: parsed.detectedStations
            });
          }
          fileStats.push(destSheetName + ": <b>" + parsed.rows.length + "</b>");
        }
      });

      var stLabel = fileStations.size > 0 ? Array.from(fileStations).join(", ") : (heoB2 || "Chưa rõ Trạm");
      if (fileStats.length > 0) {
        summaryLines.push("📄 <b>" + file.name + '</b> → Tự nhận Trạm: <span class="badge bg-primary">' + stLabel + "</span> | " + fileStats.join(" • "));
      } else {
        summaryLines.push("⚠️ <b>" + file.name + '</b> → Không tìm thấy dòng phiếu hợp lệ (kiểm tra tiêu đề cột "Tên đơn vị/cơ sở").');
      }
    }

    return { batches: batches, summaryLines: summaryLines };
  }

  async function previewSelectedExcelFiles(inputEl) {
    var previewBox = document.getElementById("bulkExcelPreviewBox");
    var statusEl = document.getElementById("bulkExcelStatus");
    if (!previewBox) return;

    if (!inputEl.files || inputEl.files.length === 0) {
      previewBox.classList.add("d-none");
      previewBox.innerHTML = "";
      return;
    }

    previewBox.classList.remove("d-none");
    previewBox.innerHTML = "⏳ Đang quét cấu trúc file Excel & tự nhận diện Trạm...";
    if (statusEl) statusEl.innerHTML = "";

    try {
      var modeEl = document.getElementById("bulkExcelSheetType");
      var mode = modeEl ? modeEl.value : "AUTO";
      var parsedRes = await parseExcelFilesToBatches_(inputEl.files, mode);
      var totalRows = parsedRes.batches.reduce(function(s, b) { return s + b.rows.length; }, 0);
      previewBox.innerHTML = parsedRes.summaryLines.join("<br>") +
        '<div class="mt-1 pt-1 border-top fw-bold text-success">Tổng cộng sẵn sàng nhập: ' + totalRows + " phiếu (" + parsedRes.batches.length + " lô).</div>";
    } catch (err) {
      previewBox.innerHTML = '<span class="text-danger">❌ Lỗi đọc file Excel: ' + err.message + "</span>";
    }
  }

  async function handleBulkExcelUpload() {
    if (typeof XLSX === "undefined") {
      alert("Thư viện Excel (SheetJS) chưa được nạp!");
      return;
    }
    var fileInput = document.getElementById("bulkExcelFileInput");
    var modeEl = document.getElementById("bulkExcelSheetType");
    var mode = modeEl ? modeEl.value : "AUTO";
    var statusEl = document.getElementById("bulkExcelStatus");

    if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
      alert("Vui lòng chọn ít nhất 01 tệp Excel (.xlsx) của Trạm trước khi bấm Nhập Hàng Loạt!");
      return;
    }

    showLoading("Đang đọc file Excel & tự nhận diện Mã Trạm...");

    try {
      var parsedRes = await parseExcelFilesToBatches_(fileInput.files, mode);
      var batches = parsedRes.batches;

      if (batches.length === 0) {
        hideLoading();
        alert("Không tìm thấy phiếu điều tra hợp lệ trong tệp Excel đã chọn!");
        return;
      }

      var resultLogs = [];
      for (var i = 0; i < batches.length; i++) {
        var b = batches[i];
        var msgProgress = "Đang nhập lô (" + (i + 1) + "/" + batches.length + "): " + b.fileName + ' → Sheet "' + b.sheetName + '" (' + b.rows.length + " phiếu)...";
        showLoading(msgProgress);
        if (statusEl) statusEl.innerHTML = "⏳ " + msgProgress;

        var res = await new Promise(function(resolve, reject) {
          google.script.run
            .withSuccessHandler(resolve)
            .withFailureHandler(reject)
            .importBulkRecordsFromExcel(b.sheetName, b.rows, getCleanAdminPayloadUser_() || CURRENT_USER || {});
        });

        resultLogs.push("• " + b.fileName + " [" + b.sheetName + " - " + (b.stations.join(",") || "Auto") + "]: " + (res ? res.message : "Không có phản hồi"));
      }

      hideLoading();
      if (statusEl) statusEl.innerHTML = resultLogs.join("<br>");
      alert("Hoàn tất nhập dữ liệu Excel!\n\n" + resultLogs.join("\n"));

      fileInput.value = "";
      var previewBox = document.getElementById("bulkExcelPreviewBox");
      if (previewBox) previewBox.classList.add("d-none");

      if (typeof loadPendingFacilityList === "function") loadPendingFacilityList();
      if (typeof loadRecentList === "function") loadRecentList();
      if (typeof loadDashboardStats === "function") loadDashboardStats();
    } catch (err) {
      hideLoading();
      alert("Lỗi khi nhập hàng loạt Excel: " + (err.message || err));
    }
  }

  // ============================================================================
  // TỰ ĐỘNG TẢI DANH SÁCH PHIẾU CHỜ NGAY KHI MỞ TRANG / ĐĂNG NHẬP / QUAY VỀ HOME
  // ============================================================================
  (function autoInitPendingList() {
    function triggerIfNotLoaded() {
      if (typeof CURRENT_USER !== "undefined" && CURRENT_USER && CURRENT_USER.accountType !== "FACILITY") {
        var tbody = document.getElementById("pendingFacilityTableBody");
        if (tbody && tbody.innerText.indexOf("Đang kiểm tra phiếu chờ xác nhận...") !== -1 && tbody.innerText.indexOf("⏳") === -1) {
          if (typeof loadPendingFacilityList === "function") {
            loadPendingFacilityList();
          }
        }
      }
    }

    setTimeout(triggerIfNotLoaded, 300);
    window.addEventListener("load", function() {
      setTimeout(triggerIfNotLoaded, 500);
    });

    var checkAuthTimer = setInterval(function() {
      if (typeof CURRENT_USER !== "undefined" && CURRENT_USER) {
        triggerIfNotLoaded();
        clearInterval(checkAuthTimer);
      }
    }, 600);
  })();

  // ==============================================================================
  // PHÂN TRANG (50 PHIẾU/TRANG) & TÌM KIẾM TRONG "HỒ SƠ PHIẾU ĐÃ LƯU GẦN ĐÂY"
  // ==============================================================================
  var RECENT_HISTORY_STATE = {
    page: 1,
    pageSize: 50,
    totalCount: 0,
    totalPages: 1,
    keyword: ""
  };
  var RECENT_SEARCH_DEBOUNCE = null;

  function normalizeSearchTextVN_(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .trim();
  }

  function loadRecentList(page) {
    if (typeof CURRENT_USER === "undefined" || !CURRENT_USER) return;

    const targetPage = Math.max(1, parseInt(page, 10) || 1);
    const sheetEl = document.getElementById("historySheetFilter");
    const kwInput = document.getElementById("txtSearchRecentHistory");
    const tbody = document.getElementById("recentTableBody");
    const statusEl = document.getElementById("recentSearchStatus");
    const pagArea = document.getElementById("recentPaginationArea");
    if (!tbody) return;

    const sheetName = sheetEl ? sheetEl.value : "Heo";
    const keyword = kwInput ? kwInput.value.trim() : "";
    const rawSt = String(CURRENT_USER.stationCode || "").trim().toUpperCase();
    const stCode = (rawSt && rawSt !== "ALL" && rawSt !== "QLCN") ? rawSt : "ALL";

    RECENT_HISTORY_STATE.page = targetPage;
    RECENT_HISTORY_STATE.keyword = keyword;

    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-3">⏳ Đang tải trang ${targetPage}...</td></tr>`;
    if (statusEl) statusEl.innerText = "Đang tải dữ liệu...";
    if (pagArea) pagArea.classList.add("d-none");

    google.script.run
      .withSuccessHandler(function(res) {
        const items = (res && Array.isArray(res.items)) ? res.items : (Array.isArray(res) ? res : []);
        const totalCount = (res && typeof res.totalCount === "number") ? res.totalCount : items.length;
        const currentPage = (res && res.page) ? res.page : targetPage;
        const pageSize = (res && res.pageSize) ? res.pageSize : 50;
        const totalPages = (res && res.totalPages) ? res.totalPages : Math.max(1, Math.ceil(totalCount / pageSize));

        RECENT_HISTORY_STATE = {
          page: currentPage,
          pageSize: pageSize,
          totalCount: totalCount,
          totalPages: totalPages,
          keyword: keyword
        };

        renderRecentSearchResults_(items, keyword, totalCount, currentPage, pageSize);
        renderRecentPaginationBar_();
      })
      .withFailureHandler(function(err) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center text-danger py-3">❌ Lỗi tải danh sách: ${err.message}</td></tr>`;
        if (statusEl) statusEl.innerText = "Lỗi tải dữ liệu";
      })
      .getRecentRecordsPaged(sheetName, stCode, keyword, targetPage, 50);
  }

  function goToRecentHistoryPage(targetPage) {
    if (targetPage < 1 || targetPage > RECENT_HISTORY_STATE.totalPages || targetPage === RECENT_HISTORY_STATE.page) return;
    loadRecentList(targetPage);
    const card = document.getElementById("recentHistoryCard");
    if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function renderRecentPaginationBar_() {
    const pagArea = document.getElementById("recentPaginationArea");
    if (!pagArea) return;

    const { page, pageSize, totalCount, totalPages } = RECENT_HISTORY_STATE;
    if (totalPages <= 1) {
      pagArea.classList.add("d-none");
      pagArea.innerHTML = "";
      return;
    }

    const fromIdx = (page - 1) * pageSize + 1;
    const toIdx = Math.min(page * pageSize, totalCount);

    const pagesToShow = [];
    for (let p = 1; p <= totalPages; p++) {
      if (p === 1 || p === totalPages || (p >= page - 2 && p <= page + 2)) {
        pagesToShow.push(p);
      } else if (pagesToShow[pagesToShow.length - 1] !== "...") {
        pagesToShow.push("...");
      }
    }

    let btnsHtml = `
      <li class="page-item ${page <= 1 ? "disabled" : ""}">
        <button type="button" class="page-link fw-semibold" onclick="goToRecentHistoryPage(${page - 1})">« Trước</button>
      </li>`;

    pagesToShow.forEach(function(p) {
      if (p === "...") {
        btnsHtml += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
      } else {
        btnsHtml += `
          <li class="page-item ${p === page ? "active" : ""}">
            <button type="button" class="page-link fw-bold" onclick="goToRecentHistoryPage(${p})">${p}</button>
          </li>`;
      }
    });

    btnsHtml += `
      <li class="page-item ${page >= totalPages ? "disabled" : ""}">
        <button type="button" class="page-link fw-semibold" onclick="goToRecentHistoryPage(${page + 1})">Sau »</button>
      </li>`;

    pagArea.classList.remove("d-none");
    pagArea.innerHTML = `
      <div class="small text-muted">
        Đang xem phiếu <b>${fromIdx}–${toIdx}</b> trong tổng số <b>${totalCount}</b> phiếu (Trang <b>${page}/${totalPages}</b>)
      </div>
      <nav aria-label="Phân trang hồ sơ phiếu">
        <ul class="pagination pagination-sm mb-0 flex-wrap">${btnsHtml}</ul>
      </nav>`;
  }

  function onRecentSheetFilterChange() {
    loadRecentList(1);
  }

  function onRecentSearchInput() {
    const kwInput = document.getElementById("txtSearchRecentHistory");
    const btnClear = document.getElementById("btnClearRecentSearch");
    if (!kwInput) return;

    const rawKw = kwInput.value.trim();
    if (btnClear) {
      if (rawKw) btnClear.classList.remove("d-none");
      else btnClear.classList.add("d-none");
    }

    if (RECENT_HISTORY_STATE.totalPages > 1 || RECENT_HISTORY_STATE.keyword !== "") {
      clearTimeout(RECENT_SEARCH_DEBOUNCE);
      RECENT_SEARCH_DEBOUNCE = setTimeout(function() {
        loadRecentList(1);
      }, 350);
      return;
    }

    filterRecentTableLocal();
  }

  function filterRecentTableLocal() {
    const kwInput = document.getElementById("txtSearchRecentHistory");
    const statusEl = document.getElementById("recentSearchStatus");
    const tbody = document.getElementById("recentTableBody");
    if (!kwInput || !tbody) return;

    const rawKw = kwInput.value.trim();
    const normKw = normalizeSearchTextVN_(rawKw);
    const rows = Array.from(tbody.querySelectorAll("tr"));
    if (rows.length === 1 && rows[0].querySelector("td[colspan]")) return;

    let visibleCount = 0;
    rows.forEach(function(tr) {
      const rowText = normalizeSearchTextVN_(tr.innerText);
      const matched = !normKw || rowText.indexOf(normKw) !== -1;
      tr.style.display = matched ? "" : "none";
      if (matched) visibleCount++;
    });

    if (statusEl) {
      if (!rawKw) {
        statusEl.innerHTML = `Hiển thị <b>${rows.length}</b> / <b>${RECENT_HISTORY_STATE.totalCount}</b> phiếu`;
      } else {
        statusEl.innerHTML = `Lọc nhanh: <b>${visibleCount}/${rows.length}</b> dòng khớp (bấm <b>Tìm toàn bộ</b> để quét cả file lưu trữ)`;
      }
    }
  }

  function searchRecentRecordsServer(page) {
    clearTimeout(RECENT_SEARCH_DEBOUNCE);
    const kwInput = document.getElementById("txtSearchRecentHistory");
    const btnClear = document.getElementById("btnClearRecentSearch");
    if (kwInput && btnClear) {
      if (kwInput.value.trim()) btnClear.classList.remove("d-none");
      else btnClear.classList.add("d-none");
    }
    loadRecentList(page || 1);
  }

  function renderRecentSearchResults_(list, keyword, totalCount, page, pageSize) {
    const tbody = document.getElementById("recentTableBody");
    const statusEl = document.getElementById("recentSearchStatus");
    if (!tbody) return;

    const total = (typeof totalCount === "number") ? totalCount : list.length;
    const p = page || 1;
    const size = pageSize || 50;
    const fromIdx = total > 0 ? ((p - 1) * size + 1) : 0;
    const toIdx = Math.min(p * size, total);

    if (statusEl) {
      if (keyword) {
        statusEl.innerHTML = `Tìm thấy <b class="text-primary">${total}</b> phiếu khớp <i>"${keyword}"</i>`;
      } else if (total > size) {
        statusEl.innerHTML = `Hiển thị <b>${fromIdx}–${toIdx}</b> / <b>${total}</b> phiếu`;
      } else {
        statusEl.innerHTML = `Hiển thị <b>${total}</b> phiếu (tối đa 50 phiếu/trang)`;
      }
    }

    if (list.length === 0) {
      tbody.innerHTML = keyword
        ? `<tr><td colspan="7" class="text-center text-muted py-3">Không tìm thấy cơ sở nào khớp với từ khóa "<b>${keyword}</b>".</td></tr>`
        : `<tr><td colspan="7" class="text-center text-muted py-3">Chưa có phiếu nào được lưu trong biểu mẫu này.</td></tr>`;
      return;
    }

    const currentSheetName = document.getElementById("historySheetFilter")
      ? document.getElementById("historySheetFilter").value
      : "Heo";

    tbody.innerHTML = list.map(function(r) {
      const maPhieuHtml = r.maPhieu
        ? `<span class="fw-bold text-primary">${r.maPhieu}</span>`
        : `<span class="badge bg-secondary-subtle text-secondary border">Chờ cấp số</span>`;
      const isPending = String(r.trangThai || "").indexOf("Chờ") !== -1;
      const statusBadge = isPending
        ? `<span class="badge bg-warning text-dark">${r.trangThai}</span>`
        : `<span class="badge bg-success">${r.trangThai || "Đã xác nhận"}</span>`;
      const pdfHtml = r.pdfUrl
        ? `<a href="${r.pdfUrl}" target="_blank" class="btn btn-sm btn-outline-danger py-0 px-2">📄 PDF</a>`
        : `<span class="text-muted small">-</span>`;

      const editMode = (typeof r.rowNumber === "number") ? getRecordEditActionMode_(r.maTram) : "NONE";
      let editBtnHtml = "";
      if (editMode === "DIRECT_EDIT") {
        editBtnHtml = `<button type="button" class="btn btn-sm btn-warning text-dark fw-bold py-0 px-2 ms-1" onclick="openRecordForOfficerConfirm('${currentSheetName}', ${r.rowNumber})" title="Chỉnh sửa trực tiếp phiếu này">✍️ Sửa</button>`;
      } else if (editMode === "REQUEST_EDIT") {
        editBtnHtml = `<button type="button" class="btn btn-sm btn-outline-primary fw-bold py-0 px-2 ms-1" onclick="openRecordForOfficerConfirm('${currentSheetName}', ${r.rowNumber})" title="Mở phiếu để đề xuất chỉnh sửa (Chuyên viên / Lãnh đạo Trạm sẽ phê duyệt)">📝 Xin sửa</button>`;
      }

      const canDelete = (typeof r.rowNumber === "number") && canCurrentUserDeleteRecord_(r.maTram);
      const delBtnHtml = canDelete
        ? `<button type="button" class="btn btn-sm btn-outline-danger fw-bold py-0 px-2 ms-1"
            data-sheet="${currentSheetName}" data-row="${r.rowNumber}" data-name="${(r.tenCoSo || "").replace(/"/g, "&quot;")}" data-code="${(r.maPhieu || "").replace(/"/g, "&quot;")}"
            onclick="handleDeleteSavedOrPendingRecord(this.getAttribute('data-sheet'), parseInt(this.getAttribute('data-row'), 10), this.getAttribute('data-name'), this.getAttribute('data-code'))"
            title="Xóa phiếu bị trùng hoặc nhập lỗi">🗑️ Xóa</button>`
        : "";

      const maHoSub = r.maSoHo ? ` <span class="badge bg-light text-dark border">Mã hộ: ${r.maSoHo}</span>` : "";
      const diaChiSub = r.diaChi ? `<div class="small text-muted">📍 ${r.diaChi}</div>` : "";
      const sdtSub = r.dienThoai ? `<div class="small text-primary">📞 ${r.dienThoai}</div>` : "";

      return `
        <tr>
          <td class="text-center">${r.rowNumber}</td>
          <td class="text-center">${maPhieuHtml}</td>
          <td class="text-center fw-bold">${r.maTram || ""}</td>
          <td><div class="fw-bold">${r.tenCoSo || ""}${maHoSub}</div>${diaChiSub}</td>
          <td><div>${r.nguoiCungCap || ""}</div>${sdtSub}</td>
          <td class="text-center">${statusBadge}</td>
          <td class="text-center text-nowrap">${pdfHtml}${editBtnHtml}${delBtnHtml}</td>
        </tr>`;
    }).join("");
  }

  function clearRecentHistorySearch() {
    clearTimeout(RECENT_SEARCH_DEBOUNCE);
    const kwInput = document.getElementById("txtSearchRecentHistory");
    const btnClear = document.getElementById("btnClearRecentSearch");
    if (kwInput) kwInput.value = "";
    if (btnClear) btnClear.classList.add("d-none");
    loadRecentList(1);
  }

  // ==============================================================================
  // HỆ THỐNG PHÂN QUYỀN 05 CẤP + TÙY CHỌN QUYỀN TỪNG TÀI KHOẢN & CÔNG CỤ CHI CỤC
  // ==============================================================================
  const FRONTEND_ROLE_PERMS = {
    "Quản trị viên": { scope: "CITY", canInvestigate: true, canApproveNew: true, canApproveEdit: true, canDirectEditConfirmed: true, canDeleteRecords: true, canManageUsers: true, canChiCucTools: true },
    "Phòng Quản lý chăn nuôi": { scope: "CITY", canInvestigate: true, canApproveNew: true, canApproveEdit: true, canDirectEditConfirmed: true, canDeleteRecords: true, canManageUsers: false, canChiCucTools: false },
    "Lãnh đạo trạm Khu vực": { scope: "STATION", canInvestigate: true, canApproveNew: true, canApproveEdit: true, canDirectEditConfirmed: true, canDeleteRecords: true, canManageUsers: false, canChiCucTools: false },
    "Chuyên viên trạm Khu vực": { scope: "STATION", canInvestigate: true, canApproveNew: true, canApproveEdit: true, canDirectEditConfirmed: false, canDeleteRecords: true, canManageUsers: false, canChiCucTools: false },
    "Nhân viên thú y": { scope: "STATION", canInvestigate: true, canApproveNew: false, canApproveEdit: false, canDirectEditConfirmed: false, canDeleteRecords: false, canManageUsers: false, canChiCucTools: false }
  };

  function getFrontendCanonicalRole_(user) {
    if (!user) return "Nhân viên thú y";
    const u = String(user.username || "").trim().toLowerCase();
    const r = String(user.role || "").trim().toLowerCase();
    const st = String(user.stationCode || "").trim().toUpperCase();
    if (u === "admin" || r.indexOf("quản trị") !== -1 || st === "ALL") return "Quản trị viên";
    if (r.indexOf("phòng") !== -1 || r.indexOf("qlcn") !== -1 || r.indexOf("quản lý chăn nuôi") !== -1 || st === "QLCN") return "Phòng Quản lý chăn nuôi";
    if (r.indexOf("lãnh đạo") !== -1 || r.indexOf("trưởng trạm") !== -1 || r.indexOf("phó trạm") !== -1) return "Lãnh đạo trạm Khu vực";
    if (r.indexOf("chuyên viên") !== -1) return "Chuyên viên trạm Khu vực";
    if (r.indexOf("nhân viên") !== -1 || r.indexOf("thú y") !== -1) return "Nhân viên thú y";
    return "Chuyên viên trạm Khu vực";
  }

  function getCurrentUserEffectivePerms_() {
    if (typeof CURRENT_USER === "undefined" || !CURRENT_USER) return null;
    if (CURRENT_USER.effectivePerms) return CURRENT_USER.effectivePerms;
    const role = getFrontendCanonicalRole_(CURRENT_USER);
    const base = Object.assign({}, FRONTEND_ROLE_PERMS[role] || FRONTEND_ROLE_PERMS["Nhân viên thú y"]);
    if (CURRENT_USER.customPerms && typeof CURRENT_USER.customPerms === "object") {
      Object.assign(base, CURRENT_USER.customPerms);
    }
    const st = String(CURRENT_USER.stationCode || "").trim().toUpperCase();
    if (st === "ALL" || st === "QLCN") base.scope = "CITY";
    return base;
  }

  function getRecordEditActionMode_(recordStationCode) {
    if (typeof CURRENT_USER === "undefined" || !CURRENT_USER || CURRENT_USER.accountType === "FACILITY") return "NONE";
    const perms = getCurrentUserEffectivePerms_();
    if (!perms) return "NONE";
    const userSt = String(CURRENT_USER.stationCode || "").trim().toUpperCase();
    const recSt = String(recordStationCode || "").trim().toUpperCase();
    const inScope = (perms.scope === "CITY" || !recSt || userSt === recSt);
    if (!inScope) return "NONE";

    if (perms.canDirectEditConfirmed) return "DIRECT_EDIT";
    if (perms.canInvestigate) return "REQUEST_EDIT";
    return "NONE";
  }

  function canCurrentUserDeleteRecord_(recordStationCode) {
    if (typeof CURRENT_USER === "undefined" || !CURRENT_USER || CURRENT_USER.accountType === "FACILITY") return false;
    const perms = getCurrentUserEffectivePerms_();
    if (!perms) return false;

    const allowedRole = (
      perms.canonicalRole === "Quản trị viên" ||
      perms.canonicalRole === "Phòng Quản lý chăn nuôi" ||
      perms.canonicalRole === "Lãnh đạo trạm Khu vực" ||
      perms.canonicalRole === "Chuyên viên trạm Khu vực" ||
      perms.canDeleteRecords ||
      perms.canApproveNew ||
      perms.canApproveEdit
    );
    if (!allowedRole) return false;

    const userSt = String(CURRENT_USER.stationCode || "").trim().toUpperCase();
    const recSt = String(recordStationCode || "").trim().toUpperCase();
    return (perms.scope === "CITY" || !recSt || userSt === recSt);
  }

  function getCleanAdminPayloadUser_() {
    if (typeof CURRENT_USER === "undefined" || !CURRENT_USER) return null;
    return {
      username: CURRENT_USER.username || "",
      fullName: CURRENT_USER.fullName || "",
      role: CURRENT_USER.role || "",
      stationCode: CURRENT_USER.stationCode || "",
      customPerms: CURRENT_USER.customPerms || null
    };
  }

  function checkIsAdminWebApp_() {
    const perms = getCurrentUserEffectivePerms_();
    return !!(perms && (perms.canonicalRole === "Quản trị viên" || perms.canManageUsers));
  }

  function syncAdminChiCucToolsCard_() {
    const perms = getCurrentUserEffectivePerms_();
    const canTools = !!(perms && (perms.canonicalRole === "Quản trị viên" || perms.canChiCucTools));
    const btn = document.getElementById("btnToggleAdminChiCucTools");
    const panel = document.getElementById("adminChiCucToolsPanel");

    if (btn) {
      if (canTools) btn.classList.remove("d-none");
      else btn.classList.add("d-none");
    }
    if (!canTools && panel) {
      panel.classList.add("d-none");
    }
  }

  function toggleAdminChiCucToolsPanel(forceState) {
    const perms = getCurrentUserEffectivePerms_();
    if (!perms || (perms.canonicalRole !== "Quản trị viên" && !perms.canChiCucTools)) {
      alert("🔒 Chức năng này chỉ dành cho tài khoản Quản trị viên (Admin)!");
      return;
    }
    const panel = document.getElementById("adminChiCucToolsPanel");
    if (!panel) return;
    const shouldShow = (typeof forceState === "boolean") ? forceState : panel.classList.contains("d-none");
    if (shouldShow) {
      panel.classList.remove("d-none");
      panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      panel.classList.add("d-none");
    }
  }

  function scrollToAdminReportSection() {
    const reportCard = document.getElementById("adminReportCard");
    if (reportCard && !reportCard.classList.contains("d-none")) {
      reportCard.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      alert("Vui lòng đăng nhập tài khoản Quản trị viên (Admin) và quay về màn hình chọn biểu mẫu để mở Mục 3: Trích xuất báo cáo.");
    }
  }

  function handleAdminDriveExcelImport() {
    const driveInput = (document.getElementById("txtAdminDriveExcelFolder").value || "").trim();
    const logBox = document.getElementById("adminChiCucToolsLogBox");

    showLoading("Đang quét thư mục Google Drive và tổng hợp các tệp Excel Trạm...");
    google.script.run
      .withSuccessHandler(function(res) {
        hideLoading();
        if (logBox) {
          logBox.classList.remove("d-none");
          logBox.className = "mt-3 p-2 bg-white border rounded small " + (res && res.success ? "border-success text-dark" : "border-danger text-danger");
          logBox.innerText = res ? res.message : "Không nhận được phản hồi từ máy chủ.";
        }
        alert(res ? res.message : "Lỗi không xác định.");
        if (res && res.success) {
          if (typeof loadPendingFacilityList === "function") loadPendingFacilityList();
          if (typeof loadRecentList === "function") loadRecentList();
          if (typeof loadDashboardStats === "function") loadDashboardStats();
        }
      })
      .withFailureHandler(function(err) {
        hideLoading();
        alert("Lỗi máy chủ: " + err.message);
      })
      .adminImportExcelsFromDrive({
        user: getCleanAdminPayloadUser_(),
        driveInput: driveInput
      });
  }

  function handleAdminDrivePdfOcr() {
    const driveInput = (document.getElementById("txtAdminDrivePdfTarget").value || "").trim();
    const sheetType = document.getElementById("selAdminDrivePdfSheet").value || "AUTO";
    const stationCode = document.getElementById("selAdminDrivePdfStation").value || "AUTO";
    const logBox = document.getElementById("adminChiCucToolsLogBox");

    showLoading("Đang tải tệp PDF từ Drive lên Gemini Files API để OCR bóc tách phiếu (có thể mất 15–45 giây)...");
    google.script.run
      .withSuccessHandler(function(res) {
        hideLoading();
        if (logBox) {
          logBox.classList.remove("d-none");
          logBox.className = "mt-3 p-2 bg-white border rounded small " + (res && res.success ? "border-primary text-dark" : "border-danger text-danger");
          logBox.innerText = res ? res.message : "Không nhận được phản hồi từ máy chủ.";
        }
        alert(res ? res.message : "Lỗi không xác định.");
        if (res && res.success) {
          if (typeof loadPendingFacilityList === "function") loadPendingFacilityList();
          if (typeof loadRecentList === "function") loadRecentList();
          if (typeof loadDashboardStats === "function") loadDashboardStats();
        }
      })
      .withFailureHandler(function(err) {
        hideLoading();
        alert("Lỗi máy chủ khi OCR PDF: " + err.message);
      })
      .adminRunOcrPdfFromDrive({
        user: getCleanAdminPayloadUser_(),
        driveInput: driveInput,
        sheetType: sheetType,
        stationCode: stationCode
      });
  }

  function onAdmNewRoleChange(roleVal) {
    const stSel = document.getElementById("admNewStation");
    if (!stSel) return;
    if (roleVal === "Quản trị viên") stSel.value = "ALL";
    else if (roleVal === "Phòng Quản lý chăn nuôi") stSel.value = "QLCN";
    else if (stSel.value === "ALL" || stSel.value === "QLCN") stSel.value = "KV1";
  }

  function syncAdminAccountManagerButton_() {
    const isAdmin = checkIsAdminWebApp_();
    const btn = document.getElementById("btnToggleAdminAccountManager");
    const panel = document.getElementById("adminAccountManagerPanel");

    if (btn) {
      if (isAdmin) btn.classList.remove("d-none");
      else btn.classList.add("d-none");
    }
    if (!isAdmin && panel) {
      panel.classList.add("d-none");
    }

    const perms = getCurrentUserEffectivePerms_();
    if (perms) {
      const btnBatch = document.getElementById("btnBatchConfirmSelected");
      if (btnBatch) btnBatch.classList.toggle("d-none", !perms.canApproveNew && !perms.canApproveEdit && !perms.canDirectEditConfirmed);
    }
  }

  function toggleAdminAccountManagerPanel(forceState) {
    if (!checkIsAdminWebApp_()) {
      alert("🔒 Chức năng này chỉ dành cho tài khoản Quản trị viên (Admin)!");
      return;
    }
    const panel = document.getElementById("adminAccountManagerPanel");
    if (!panel) return;
    const shouldShow = (typeof forceState === "boolean") ? forceState : panel.classList.contains("d-none");
    if (shouldShow) {
      panel.classList.remove("d-none");
      panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      loadAdminAccountsTable();
    } else {
      panel.classList.add("d-none");
    }
  }

  function loadAdminAccountsTable() {
    if (!checkIsAdminWebApp_()) return;
    const tbody = document.getElementById("adminAccountsTableBody");
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-3">⏳ Đang tải danh sách tài khoản...</td></tr>`;

    google.script.run
      .withSuccessHandler(function(res) {
        if (!res || !res.success) {
          tbody.innerHTML = `<tr><td colspan="7" class="text-center text-danger py-3">❌ ${res ? res.message : "Lỗi tải danh sách"}</td></tr>`;
          return;
        }
        const list = res.accounts || [];
        if (list.length === 0) {
          tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-3">Chưa có tài khoản nào.</td></tr>`;
          return;
        }

        const stations = ["ALL", "QLCN", "KV1", "KV2", "KV3", "KV4", "KV5", "KV6", "KV7", "KV8", "KV9"];
        const roles = [
          { val: "Quản trị viên", label: "1. Admin cao nhất (Toàn quyền)" },
          { val: "Phòng Quản lý chăn nuôi", label: "2. Phòng QLCN (Lãnh đạo 9 Trạm)" },
          { val: "Lãnh đạo trạm Khu vực", label: "3. Lãnh đạo trạm Khu vực" },
          { val: "Chuyên viên trạm Khu vực", label: "4. Chuyên viên trạm Khu vực" },
          { val: "Nhân viên thú y", label: "5. Nhân viên thú y Trạm" }
        ];
        const statuses = ["Đang hoạt động", "Tạm khóa"];

        tbody.innerHTML = list.map(function(acc) {
          const isRootAdmin = acc.username.toLowerCase() === "admin";
          const ep = acc.effectivePerms || FRONTEND_ROLE_PERMS[acc.role] || FRONTEND_ROLE_PERMS["Nhân viên thú y"];

          const stOpts = stations.map(function(st) {
            let label = st;
            if (st === "ALL") label = "ALL (Toàn Chi cục)";
            else if (st === "QLCN") label = "QLCN (Phòng QLCN)";
            return `<option value="${st}" ${acc.stationCode === st ? "selected" : ""}>${label}</option>`;
          }).join("");

          const roleOpts = roles.map(function(rl) {
            return `<option value="${rl.val}" ${acc.role === rl.val ? "selected" : ""}>${rl.label}</option>`;
          }).join("");

          const statusOpts = statuses.map(function(stt) {
            return `<option value="${stt}" ${acc.status === stt ? "selected" : ""}>${stt}</option>`;
          }).join("");

          return `
            <tr id="admAccRow_${acc.rowNumber}">
              <td class="fw-bold text-primary">${acc.username}</td>
              <td>
                <input type="text" class="form-control form-control-sm adm-acc-name" value="${acc.fullName.replace(/"/g, "&quot;")}" ${isRootAdmin ? "readonly" : ""}>
              </td>
              <td>
                <select class="form-select form-select-sm fw-bold adm-acc-station" ${isRootAdmin ? "disabled" : ""}>${stOpts}</select>
              </td>
              <td>
                <select class="form-select form-select-sm fw-bold text-primary adm-acc-role" onchange="onAdmRowRoleSelectChange(${acc.rowNumber}, this.value)" ${isRootAdmin ? "disabled" : ""}>${roleOpts}</select>
              </td>
              <td class="text-center">
                <button type="button" class="btn btn-sm btn-outline-dark py-0 px-2 fw-bold" onclick="toggleRowCustomPerms(${acc.rowNumber})" ${isRootAdmin ? "disabled" : ""}>
                  🎛️ Chi tiết
                </button>
              </td>
              <td>
                <select class="form-select form-select-sm adm-acc-status" ${isRootAdmin ? "disabled" : ""}>${statusOpts}</select>
              </td>
              <td class="text-center">
                ${isRootAdmin
                  ? '<span class="badge bg-secondary">Mặc định</span>'
                  : `<button type="button" class="btn btn-sm btn-success fw-bold py-0 px-2" onclick="handleAdminSaveAccountRow(${acc.rowNumber}, '${acc.username.replace(/'/g, "\\'")}')">💾 Lưu</button>`
                }
              </td>
            </tr>
            <tr id="admCustomPermRow_${acc.rowNumber}" class="d-none bg-warning-subtle">
              <td colspan="7" class="p-2">
                <div class="d-flex flex-wrap gap-3 align-items-center small fw-semibold">
                  <span class="text-danger fw-bold">🎛️ Tùy chọn quyền riêng cho [${acc.username}]:</span>
                  <label><input type="checkbox" class="form-check-input me-1 perm-chk-inv" ${ep.canInvestigate ? "checked" : ""}> Điều tra &amp; nhập phiếu</label>
                  <label><input type="checkbox" class="form-check-input me-1 perm-chk-appnew" ${ep.canApproveNew ? "checked" : ""}> Duyệt phiếu mới</label>
                  <label><input type="checkbox" class="form-check-input me-1 perm-chk-appedit" ${ep.canApproveEdit ? "checked" : ""}> Duyệt phiếu xin sửa (NVTY)</label>
                  <label><input type="checkbox" class="form-check-input me-1 perm-chk-direct" ${ep.canDirectEditConfirmed ? "checked" : ""}> Sửa trực tiếp phiếu đã duyệt</label>
                  <label><input type="checkbox" class="form-check-input me-1 perm-chk-del" ${ep.canDeleteRecords ? "checked" : ""}> Xóa phiếu trùng/lỗi</label>
                  <label><input type="checkbox" class="form-check-input me-1 perm-chk-tools" ${ep.canChiCucTools ? "checked" : ""}> Công cụ Chi cục (OCR/Import)</label>
                  <label><input type="checkbox" class="form-check-input me-1 perm-chk-admin" ${ep.canManageUsers ? "checked" : ""}> Quản trị phân quyền TK</label>
                </div>
              </td>
            </tr>`;
        }).join("");
      })
      .withFailureHandler(function(err) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center text-danger py-3">❌ Lỗi máy chủ: ${err.message}</td></tr>`;
      })
      .adminGetAllStaffAccounts({ user: getCleanAdminPayloadUser_() });
  }

  function toggleRowCustomPerms(rowNumber) {
    const detailRow = document.getElementById("admCustomPermRow_" + rowNumber);
    if (detailRow) detailRow.classList.toggle("d-none");
  }

  function onAdmRowRoleSelectChange(rowNumber, newRole) {
    const def = FRONTEND_ROLE_PERMS[newRole] || FRONTEND_ROLE_PERMS["Nhân viên thú y"];
    const detailRow = document.getElementById("admCustomPermRow_" + rowNumber);
    const mainRow = document.getElementById("admAccRow_" + rowNumber);
    if (mainRow) {
      const stSel = mainRow.querySelector(".adm-acc-station");
      if (stSel && newRole === "Phòng Quản lý chăn nuôi") stSel.value = "QLCN";
      else if (stSel && newRole === "Quản trị viên") stSel.value = "ALL";
    }
    if (!detailRow) return;
    detailRow.querySelector(".perm-chk-inv").checked = !!def.canInvestigate;
    detailRow.querySelector(".perm-chk-appnew").checked = !!def.canApproveNew;
    detailRow.querySelector(".perm-chk-appedit").checked = !!def.canApproveEdit;
    detailRow.querySelector(".perm-chk-direct").checked = !!def.canDirectEditConfirmed;
    detailRow.querySelector(".perm-chk-del").checked = !!def.canDeleteRecords;
    detailRow.querySelector(".perm-chk-tools").checked = !!def.canChiCucTools;
    detailRow.querySelector(".perm-chk-admin").checked = !!def.canManageUsers;
  }

  function handleAdminCreateAccount() {
    if (!checkIsAdminWebApp_()) return;
    const username = document.getElementById("admNewUsername").value.trim();
    const password = document.getElementById("admNewPassword").value.trim();
    const fullName = document.getElementById("admNewFullName").value.trim();
    const stationCode = document.getElementById("admNewStation").value;
    const role = document.getElementById("admNewRole").value;

    if (!username || !password || !fullName) {
      alert("Vui lòng nhập đầy đủ Tên đăng nhập, Mật khẩu và Họ tên cán bộ!");
      return;
    }

    showLoading("Đang tạo tài khoản và cấp phân quyền...");
    google.script.run
      .withSuccessHandler(function(res) {
        hideLoading();
        alert(res ? res.message : "Lỗi không xác định.");
        if (res && res.success) {
          document.getElementById("admNewUsername").value = "";
          document.getElementById("admNewPassword").value = "";
          document.getElementById("admNewFullName").value = "";
          loadAdminAccountsTable();
        }
      })
      .withFailureHandler(function(err) {
        hideLoading();
        alert("Lỗi máy chủ: " + err.message);
      })
      .adminCreateStaffAccount({
        user: getCleanAdminPayloadUser_(),
        username: username,
        password: password,
        fullName: fullName,
        stationCode: stationCode,
        role: role,
        status: "Đang hoạt động"
      });
  }

  function handleAdminSaveAccountRow(rowNumber, targetUsername) {
    if (!checkIsAdminWebApp_()) return;
    const tr = document.getElementById("admAccRow_" + rowNumber);
    const detailRow = document.getElementById("admCustomPermRow_" + rowNumber);
    if (!tr) return;

    const fullName = tr.querySelector(".adm-acc-name").value.trim();
    const stationCode = tr.querySelector(".adm-acc-station").value;
    const role = tr.querySelector(".adm-acc-role").value;
    const status = tr.querySelector(".adm-acc-status").value;

    let customPerms = null;
    if (detailRow) {
      customPerms = {
        canInvestigate: detailRow.querySelector(".perm-chk-inv").checked,
        canApproveNew: detailRow.querySelector(".perm-chk-appnew").checked,
        canApproveEdit: detailRow.querySelector(".perm-chk-appedit").checked,
        canDirectEditConfirmed: detailRow.querySelector(".perm-chk-direct").checked,
        canDeleteRecords: detailRow.querySelector(".perm-chk-del").checked,
        canChiCucTools: detailRow.querySelector(".perm-chk-tools").checked,
        canManageUsers: detailRow.querySelector(".perm-chk-admin").checked
      };
    }

    showLoading(`Đang lưu phân quyền cho tài khoản "${targetUsername}"...`);
    google.script.run
      .withSuccessHandler(function(res) {
        hideLoading();
        alert(res ? res.message : "Lỗi không xác định.");
        if (res && res.success) loadAdminAccountsTable();
      })
      .withFailureHandler(function(err) {
        hideLoading();
        alert("Lỗi máy chủ: " + err.message);
      })
      .adminUpdateAccountPermission({
        user: getCleanAdminPayloadUser_(),
        rowNumber: rowNumber,
        targetUsername: targetUsername,
        fullName: fullName,
        stationCode: stationCode,
        role: role,
        status: status,
        customPerms: customPerms
      });
  }

  (function initAllAdminWatchers() {
    function syncAll() {
      syncAdminChiCucToolsCard_();
      syncAdminAccountManagerButton_();
    }
    setInterval(syncAll, 600);
    window.addEventListener("load", syncAll);
  })();
