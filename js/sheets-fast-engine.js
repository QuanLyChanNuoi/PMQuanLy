/**
 * ENGINE ĐỌC & TỔNG HỢP DỮ LIỆU GOOGLE SHEETS SIÊU TỐC TRÊN GITHUB PAGES
 * Fix lỗi lệch chỉ số dòng do Google Visualization API tự cắt dòng trống đầu trang
 */
(function (global) {
  const MEM_CACHE = {};

  function getSheetIds_() {
    return (typeof PM_HUB_CONFIG !== "undefined" && PM_HUB_CONFIG.sheets) ? PM_HUB_CONFIG.sheets : {};
  }

  function toNumFast_(val) {
    if (val === null || val === undefined || val === "") return 0;
    if (typeof val === "number") return isNaN(val) ? 0 : val;
    let s = String(val).trim();
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
      s = s.replace(/\./g, "").replace(",", ".");
    } else {
      s = s.replace(/,/g, "");
    }
    const n = parseFloat(s.replace(/[^0-9.-]/g, ""));
    return isNaN(n) ? 0 : n;
  }

  function normKey_(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase();
  }

  function normLabel_(str) {
    const s = String(str || "").trim().replace(/\s+/g, " ");
    if (!s) return "";
    return s.replace(/(^|\s)\S/g, ch => ch.toUpperCase());
  }

  function parseKvCode_(val) {
    const s = String(val || "").trim().toUpperCase();
    const m = s.match(/\bKV\s*([1-9])\b/) || s.match(/KHU\s*VỰC\s*([1-9])\b/);
    return m ? ("KV" + m[1]) : "";
  }

  function parseRangeMinMaxFast_(rawStr) {
    const s = String(rawStr || "").trim();
    if (!s) return { min: 0, max: 0 };
    const parts = s.split("-");
    const p1 = toNumFast_(parts[0]);
    const p2 = parts.length > 1 ? toNumFast_(parts[1]) : p1;
    return { min: p1, max: p2 };
  }

  function parseGvizDate_(val) {
    if (!val) return null;
    if (val instanceof Date) return val;
    const s = String(val).trim();
    const mGviz = s.match(/^Date\((\d+),(\d+),(\d+)/);
    if (mGviz) {
      return new Date(parseInt(mGviz[1], 10), parseInt(mGviz[2], 10), parseInt(mGviz[3], 10));
    }
    const mVn = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (mVn) {
      return new Date(parseInt(mVn[3], 10), parseInt(mVn[2], 10) - 1, parseInt(mVn[1], 10));
    }
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }

  function fmtDateVn_(d) {
    if (!d) return "";
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return dd + "/" + mm + "/" + d.getFullYear();
  }

  /**
   * Đọc một sheet dưới dạng mảng 2 chiều (giữ nguyên chỉ số dòng 1-based nếu có range A1:AZ200)
   */
  async function fetchSheetGridFast(spreadsheetId, sheetName, bypassCache = false, rangeA1 = "A1:AZ200") {
    const key = spreadsheetId + "::" + sheetName + "::" + rangeA1;
    if (!bypassCache && MEM_CACHE[key]) {
      return MEM_CACHE[key];
    }

    const url =
      "https://docs.google.com/spreadsheets/d/" +
      encodeURIComponent(spreadsheetId) +
      "/gviz/tq?tqx=out:json&headers=0&range=" +
      encodeURIComponent(rangeA1) +
      "&sheet=" +
      encodeURIComponent(sheetName) +
      "&_t=" + Math.floor(Date.now() / 15000);

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error("Không tải được sheet [" + sheetName + "] (HTTP " + res.status + "). Hãy bật chia sẻ 'Bất kỳ ai có liên kết đều xem được'.");
    }

    const txt = await res.text();
    const p1 = txt.indexOf("{");
    const p2 = txt.lastIndexOf("}");
    if (p1 === -1 || p2 === -1) {
      throw new Error("Sheet [" + sheetName + "] chưa mở quyền xem công khai qua liên kết.");
    }

    const json = JSON.parse(txt.substring(p1, p2 + 1));
    if (json.status === "error") {
      const msg = (json.errors && json.errors[0] && json.errors[0].detailed_message) || "Lỗi đọc sheet";
      throw new Error("Sheet [" + sheetName + "]: " + msg);
    }

    const table = json.table || {};
    const cols = table.cols || [];
    const rows = table.rows || [];

    const values = [];
    const displays = [];

    rows.forEach(r => {
      const cArr = r.c || [];
      const rowV = [];
      const rowD = [];
      for (let c = 0; c < cols.length; c++) {
        const cell = cArr[c];
        if (!cell || cell.v === null || cell.v === undefined) {
          rowV.push("");
          rowD.push("");
        } else {
          const rawV = cell.v;
          const dispV = (cell.f !== undefined && cell.f !== null) ? String(cell.f) : String(rawV);
          rowV.push(rawV);
          rowD.push(dispV);
        }
      }
      values.push(rowV);
      displays.push(rowD);
    });

    const out = { values, displays };
    MEM_CACHE[key] = out;
    return out;
  }

  function clearAllFastCache() {
    Object.keys(MEM_CACHE).forEach(k => delete MEM_CACHE[k]);
    try {
      const bundleKey = (PM_HUB_CONFIG.apps && PM_HUB_CONFIG.apps.TONG_DAN && PM_HUB_CONFIG.apps.TONG_DAN.bundleCacheKey) || "QLCN_TONGDAN_BUNDLE_V1";
      localStorage.removeItem(bundleKey);
    } catch (e) {}
  }

  // Tìm dòng theo từ khóa ở cột A hoặc cột B (tránh lệch dòng khi gviz bỏ qua dòng trống)
  function findRowByMarker_(displays, markerKeywords, startIdx = 0) {
    const kws = Array.isArray(markerKeywords) ? markerKeywords : [markerKeywords];
    for (let i = startIdx; i < displays.length; i++) {
      const c0 = normKey_(displays[i][0]);
      const c1 = normKey_(displays[i][1]);
      for (let k = 0; k < kws.length; k++) {
        const kw = normKey_(kws[k]);
        if (c0 === kw || c1 === kw || c0.indexOf(kw) === 0 || c1.indexOf(kw) === 0) {
          return i;
        }
      }
    }
    return -1;
  }

  // Tìm 9 dòng KV1..KV9 thuộc khu vực I (Hộ chăn nuôi) hoặc khu vực II (XNCN/DN)
  function extractStationSectionRows_(values, displays, sectionKeyword) {
    const out = {};
    let inSection = !sectionKeyword;
    for (let i = 0; i < displays.length; i++) {
      const colA = normKey_(displays[i][0]);
      const colB = normKey_(displays[i][1]);
      const combined = colA + " " + colB;

      if (sectionKeyword) {
        if (combined.indexOf(normKey_(sectionKeyword)) !== -1) {
          inSection = true;
          continue;
        }
        if (inSection && (colA === "ii" || colA.indexOf("ii/") === 0 || combined.indexOf("xncn") !== -1 || combined.indexOf("doanh nghiep") !== -1) && normKey_(sectionKeyword).indexOf("ho") !== -1) {
          break;
        }
      }

      if (!inSection) continue;
      const kv = parseKvCode_(displays[i][0]) || parseKvCode_(displays[i][1]);
      if (kv && !out[kv]) {
        out[kv] = { val: values[i], disp: displays[i], rowIdx: i };
      }
    }
    return out;
  }

  async function buildPortalBundleOnClient(stationFilter, periodFilter) {
    const ids = getSheetIds_();
    const rawFilter = String(stationFilter || "ALL").trim().toUpperCase();
    const stFilter = (rawFilter === "" || rawFilter === "ALL" || rawFilter === "QLCN") ? "ALL" : rawFilter;
    const cleanPeriod = String(periodFilter || "").trim();

    const result = {
      success: true,
      updatedAt: fmtDateVn_(new Date()) + " " + new Date().toTimeString().slice(0, 8),
      periodLabel: "",
      selectedPeriod: cleanPeriod,
      availablePeriods: [],
      errors: [],
      wardBreakdown: [],
      herdSummary: null,
      stationBreakdown: [],
      scaleSummary: [],
      cncSummary: null,
      vietgahpSummary: null,
      costMarketSummary: null
    };

    const tasks = {
      dmDiaBan: fetchSheetGridFast(ids.SYSTEM_SPREADSHEET_ID, "Danh_Muc_Dia_Ban", false, "A1:E180").catch(e => ({ err: e.message })),
      csdlHeo: fetchSheetGridFast(ids.CSDL_TONG_DAN_ID, "CSDL_Heo", false, "A1:Z500").catch(e => ({ err: e.message })),
      csdlTb: fetchSheetGridFast(ids.CSDL_TONG_DAN_ID, "CSDL_Trau_Bo", false, "A1:Z500").catch(e => ({ err: e.message })),
      csdlDc: fetchSheetGridFast(ids.CSDL_TONG_DAN_ID, "CSDL_De_Cuu", false, "A1:Z500").catch(e => ({ err: e.message })),
      csdlGc: fetchSheetGridFast(ids.CSDL_TONG_DAN_ID, "CSDL_Gia_Cam", false, "A1:Z500").catch(e => ({ err: e.message })),
      csdlCm: fetchSheetGridFast(ids.CSDL_TONG_DAN_ID, "CSDL_Cho_Meo", false, "A1:Z500").catch(e => ({ err: e.message })),
      csdlCy: fetchSheetGridFast(ids.CSDL_TONG_DAN_ID, "CSDL_Chim_Yen", false, "A1:Z500").catch(e => ({ err: e.message })),
      csdlDvk: fetchSheetGridFast(ids.CSDL_TONG_DAN_ID, "CSDL_Dong_Vat_Khac", false, "A1:AK500").catch(e => ({ err: e.message })),

      tkHeo: fetchSheetGridFast(ids.THONG_KE_3CS_ID, "HEO Gộp", false, "A1:T35").catch(e => ({ err: e.message })),
      tkTb: fetchSheetGridFast(ids.THONG_KE_3CS_ID, "TRÂU, BÒ, DÊ, CỪU GỘP", false, "A1:X35").catch(e => ({ err: e.message })),
      tkGc: fetchSheetGridFast(ids.THONG_KE_3CS_ID, "GIA CẦM GỘP", false, "A1:V35").catch(e => ({ err: e.message })),
      tkCm: fetchSheetGridFast(ids.THONG_KE_3CS_ID, "CHÓ, MÈO GỘP", false, "A1:P25").catch(e => ({ err: e.message })),
      tkYen: fetchSheetGridFast(ids.THONG_KE_3CS_ID, "CHIM YẾN", false, "A1:J25").catch(e => ({ err: e.message })),
      tkKhac: fetchSheetGridFast(ids.THONG_KE_3CS_ID, "ĐV KHÁC", false, "A1:AG35").catch(e => ({ err: e.message })),

      qmSheet: fetchSheetGridFast(ids.QUY_MO_ID, "PL QUY MÔ CHĂN NUÔI", false, "A1:AQ15").catch(e => ({ err: e.message })),
      cncSheet: fetchSheetGridFast(ids.CNC_3CS_ID, "CNC GỘP", false, "A1:P25").catch(e => ({ err: e.message })),
      vgSheet: fetchSheetGridFast(ids.VIETGAHP_ID, "DANH SÁCH VIETGAHP", false, "A1:R500").catch(e => ({ err: e.message })),
      vgCertSheet: fetchSheetGridFast(ids.VIETGAHP_ID, "GCN", false, "A1:L500").catch(e => ({ err: e.message })),
      vgLinkSheet: fetchSheetGridFast(ids.VIETGAHP_ID, "CO_SO_GCN", false, "A1:J500").catch(e => ({ err: e.message })),
      vgGopSheet: fetchSheetGridFast(ids.VIETGAHP_ID, "VIETGAHP GOP", false, "A1:M40").catch(e => ({ err: e.message })),
      gtTrai1: fetchSheetGridFast(ids.GIA_THANH_ID, "TRẠI 1", false, "A1:Z75").catch(e => ({ err: e.message })),
      gtPrev: fetchSheetGridFast(ids.GIA_THANH_ID, "TRẠI 1 (Tháng trước)", false, "A1:Z75").catch(e => ({ err: e.message })),
      gtW1: fetchSheetGridFast(ids.GIA_THANH_ID, "Tuần 1", false, "A1:F25").catch(() => ({ err: "" })),
      gtW2: fetchSheetGridFast(ids.GIA_THANH_ID, "Tuần 2", false, "A1:F25").catch(() => ({ err: "" })),
      gtW3: fetchSheetGridFast(ids.GIA_THANH_ID, "Tuần 3", false, "A1:F25").catch(() => ({ err: "" })),
      gtW4: fetchSheetGridFast(ids.GIA_THANH_ID, "Tuần 4", false, "A1:F25").catch(() => ({ err: "" })),
      gtW4p: fetchSheetGridFast(ids.GIA_THANH_ID, "Tuần 4+", false, "A1:F25").catch(() => ({ err: "" }))
    };

    const keys = Object.keys(tasks);
    const resolvedArr = await Promise.all(keys.map(k => tasks[k]));
    const data = {};
    keys.forEach((k, idx) => { data[k] = resolvedArr[idx]; });

    // --- 1. TỔNG HỢP 168 XÃ / PHƯỜNG / ĐẶC KHU TỪ 7 SHEET CSDL_* ---
    try {
      const periodSet = {};
      [data.csdlHeo, data.csdlTb, data.csdlDc, data.csdlGc, data.csdlCm, data.csdlCy, data.csdlDvk].forEach(sh => {
        if (!sh || sh.err || !sh.displays) return;
        for (let i = 1; i < sh.displays.length; i++) {
          const p = String(sh.displays[i][0] || "").trim();
          const m = p.match(/^(\d{1,2})\/(\d{4})$/);
          if (m) periodSet[m[1].padStart(2, "0") + "/" + m[2]] = true;
        }
      });
      result.availablePeriods = Object.keys(periodSet).sort((a, b) => {
        const pa = a.split("/"), pb = b.split("/");
        return (parseInt(pb[1], 10) * 100 + parseInt(pb[0], 10)) - (parseInt(pa[1], 10) * 100 + parseInt(pa[0], 10));
      });

      let targetPeriod = cleanPeriod || (result.availablePeriods[0] || "ALL");
      const normPeriod = (v) => {
        const s = String(v || "").trim().toLowerCase();
        const m = s.match(/^(\d{1,2})\/(\d{4})$/);
        if (m) return m[1].padStart(2, "0") + "/" + m[2];
        const md = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if (md) return md[2].padStart(2, "0") + "/" + md[3];
        return s;
      };
      const targetP = normPeriod(targetPeriod);
      const matchP = (cellDisp) => {
        if (!targetP || targetP === "all") return true;
        const s = normPeriod(cellDisp);
        return !s || s === targetP;
      };

      const wardMap = {};
      if (data.dmDiaBan && !data.dmDiaBan.err && data.dmDiaBan.values.length >= 2) {
        const rows = data.dmDiaBan.values;
        const hdr = rows[0].map(h => normKey_(h));
        let wCol = hdr.findIndex(h => h.includes("phuong") || h.includes("xa") || h.includes("dia ban") || h.includes("dac khu"));
        let kvCol = hdr.findIndex(h => h.includes("tram") || h.includes("khu vuc") || h === "kv" || h.includes("ma tram"));

        for (let i = 1; i < rows.length; i++) {
          const r = rows[i];
          let wRaw = wCol >= 0 ? String(r[wCol] || "").trim() : "";
          let st = kvCol >= 0 ? parseKvCode_(r[kvCol]) : "";
          if (!wRaw || !st) {
            for (let c = 0; c < r.length; c++) {
              const cell = String(r[c] || "").trim();
              const kv = parseKvCode_(cell);
              if (!st && kv) st = kv;
              else if (!wRaw && cell && !/^\d+$/.test(cell) && !/^CS\s*[1-3]$/i.test(cell) && !cell.includes("Trạm")) wRaw = cell;
            }
          }
          const wName = normLabel_(wRaw);
          if (!wName) continue;
          if (stFilter !== "ALL" && st && st !== stFilter) continue;
          wardMap[normKey_(wName) + "|" + st] = {
            wardName: wName, stationCode: st, hasReport: false,
            totalFarms: 0, heoTotal: 0, trauBoTotal: 0, deCuuTotal: 0,
            giaCamTotal: 0, choMeoTotal: 0, chimYenHouses: 0, dvKhacTotal: 0,
            heoFarms: 0, trauBoFarms: 0, deCuuFarms: 0, giaCamFarms: 0,
            choMeoFarms: 0, chimYenFarms: 0, dvKhacFarms: 0
          };
        }
      }

      const getW = (rawWard, rawSt) => {
        const nameKey = normKey_(rawWard);
        if (!nameKey) return null;
        const st = parseKvCode_(rawSt);
        if (stFilter !== "ALL" && st && st !== stFilter) return null;
        let k = nameKey + "|" + st;
        if (!wardMap[k] && !st) {
          const found = Object.keys(wardMap).find(key => key.indexOf(nameKey + "|") === 0);
          if (found) k = found;
        }
        if (!wardMap[k]) {
          wardMap[k] = {
            wardName: normLabel_(rawWard), stationCode: st, hasReport: false,
            totalFarms: 0, heoTotal: 0, trauBoTotal: 0, deCuuTotal: 0,
            giaCamTotal: 0, choMeoTotal: 0, chimYenHouses: 0, dvKhacTotal: 0,
            heoFarms: 0, trauBoFarms: 0, deCuuFarms: 0, giaCamFarms: 0,
            choMeoFarms: 0, chimYenFarms: 0, dvKhacFarms: 0
          };
        } else if (!wardMap[k].stationCode && st) {
          wardMap[k].stationCode = st;
        }
        return wardMap[k];
      };

      const scanCsdl = (shObj, fnExtract) => {
        if (!shObj || shObj.err || !shObj.values || shObj.values.length < 2) return;
        const hdr = shObj.displays[0].map(h => normKey_(h));
        for (let i = 1; i < shObj.values.length; i++) {
          if (!matchP(shObj.displays[i][0])) continue;
          const r = shObj.values[i];
          const w = getW(r[3], r[1]);
          if (!w) continue;
          fnExtract(w, r, hdr);
          w.hasReport = true;
        }
      };

      scanCsdl(data.csdlHeo, (w, r) => { w.heoTotal += toNumFast_(r[5]); w.heoFarms += toNumFast_(r[7]); w.totalFarms += toNumFast_(r[7]); });
      scanCsdl(data.csdlTb, (w, r) => { w.trauBoTotal += toNumFast_(r[5]); w.trauBoFarms += toNumFast_(r[6]); w.totalFarms += toNumFast_(r[6]); });
      scanCsdl(data.csdlDc, (w, r) => { w.deCuuTotal += toNumFast_(r[5]); w.deCuuFarms += toNumFast_(r[6]); w.totalFarms += toNumFast_(r[6]); });
      scanCsdl(data.csdlGc, (w, r) => { w.giaCamTotal += toNumFast_(r[5]); w.giaCamFarms += toNumFast_(r[6]); w.totalFarms += toNumFast_(r[6]); });
      scanCsdl(data.csdlCm, (w, r, hdr) => {
        let cHo = hdr.findIndex(h => h.includes("tong so ho") || h.includes("ho nuoi cho meo"));
        let cTd = hdr.findIndex(h => h.includes("tong dan cho meo"));
        if (cHo === -1) cHo = 4;
        if (cTd === -1) cTd = 5;
        w.choMeoTotal += toNumFast_(r[cTd]);
        w.choMeoFarms += toNumFast_(r[cHo]);
        w.totalFarms += toNumFast_(r[cHo]);
      });
      scanCsdl(data.csdlCy, (w, r, hdr) => {
        let cChu = hdr.findIndex(h => h.includes("chu nha yen") && !h.includes("cung ky"));
        let cNha = hdr.findIndex(h => (h.includes("nha nuoi") || h.includes("so nha yen")) && !h.includes("cung ky"));
        if (cChu === -1) cChu = 4;
        if (cNha === -1) cNha = 5;
        w.chimYenHouses += toNumFast_(r[cNha]);
        w.chimYenFarms += toNumFast_(r[cChu]);
        w.totalFarms += toNumFast_(r[cChu]);
      });
      scanCsdl(data.csdlDvk, (w, r) => {
        [5, 7, 9, 11, 13, 15, 17, 19, 21].forEach(idx => { w.dvKhacTotal += toNumFast_(r[idx]); });
        [6, 8, 10, 12, 14, 16, 18, 20, 22].forEach(idx => { w.dvKhacFarms += toNumFast_(r[idx]); w.totalFarms += toNumFast_(r[idx]); });
      });

      result.wardBreakdown = Object.values(wardMap).sort((a, b) =>
        (a.stationCode || "").localeCompare(b.stationCode || "") || a.wardName.localeCompare(b.wardName, "vi")
      );
    } catch (e0) {
      result.errors.push("CSDL 168 Xã/Phường: " + e0.message);
    }

    // --- 2. TỔNG ĐÀN 6 NHÓM & ĐV KHÁC (DÒ THEO NHÃN DÒNG CHỐNG LỆCH INDEX) ---
    try {
      if (data.tkHeo.err || data.tkTb.err || data.tkGc.err) {
        throw new Error(data.tkHeo.err || data.tkTb.err || data.tkGc.err);
      }

      const hv = data.tkHeo.values, hd = data.tkHeo.displays;
      const tbv = data.tkTb.values, tbd = data.tkTb.displays;
      const gcv = data.tkGc.values, gcd = data.tkGc.displays;
      const cmv = (!data.tkCm.err && data.tkCm.values) ? data.tkCm.values : [];
      const cmd = (!data.tkCm.err && data.tkCm.displays) ? data.tkCm.displays : [];
      const yenv = (!data.tkYen.err && data.tkYen.values) ? data.tkYen.values : [];
      const yend = (!data.tkYen.err && data.tkYen.displays) ? data.tkYen.displays : [];
      const khacv = (!data.tkKhac.err && data.tkKhac.values) ? data.tkKhac.values : [];
      const khacd = (!data.tkKhac.err && data.tkKhac.displays) ? data.tkKhac.displays : [];

      for (let i = 0; i < Math.min(4, hd.length); i++) {
        const pTxt = String(hd[i][0] || "").trim();
        if (pTxt.toLowerCase().includes("tuần") || pTxt.toLowerCase().includes("từ ngày")) {
          result.periodLabel = pTxt;
          break;
        }
      }
      if (!result.periodLabel) result.periodLabel = "Tuần thứ: 47 (từ ngày 18/11/2026 đến ngày 24/11/2026)";

      const idxHeoTot = findRowByMarker_(hd, ["tc", "tong cong", "tong so"], 2);
      const idxHeoHo = findRowByMarker_(hd, ["i/.", "i. ho chan nuoi", "ho chan nuoi"], 2);
      const idxHeoDn = findRowByMarker_(hd, ["ii/", "ii. xncn", "xncn"], 2);
      const hRow5 = (idxHeoTot >= 0 ? hv[idxHeoTot] : hv[4]) || [];
      const hHo = (idxHeoHo >= 0 ? hv[idxHeoHo] : hv[5]) || [];
      const hDn = (idxHeoDn >= 0 ? hv[idxHeoDn] : hv[15]) || [];

      const idxTbTot = findRowByMarker_(tbd, ["tc", "tong cong", "tong so"], 2);
      const tbRow6 = (idxTbTot >= 0 ? tbv[idxTbTot] : tbv[5]) || [];

      const idxGcTot = findRowByMarker_(gcd, ["tc", "tong cong", "tong so"], 2);
      const gcRow6 = (idxGcTot >= 0 ? gcv[idxGcTot] : gcv[5]) || [];

      const idxCmTot = findRowByMarker_(cmd, ["tong cong", "tong so", "tc"], 4);
      const cmRow17 = (idxCmTot >= 0 ? cmv[idxCmTot] : cmv[cmv.length - 1]) || [];

      const idxYenTot = findRowByMarker_(yend, ["tong cong", "tong so", "tc"], 4);
      const yenRow17 = (idxYenTot >= 0 ? yenv[idxYenTot] : yenv[yenv.length - 1]) || [];

      // ĐV khác (dò động theo KV1..KV9 ở từng mục I và II)
      let dvKhacObj = null;
      if (khacv.length >= 10) {
        const khacHoMap = extractStationSectionRows_(khacv, khacd, "ho chan nuoi");
        const khacDnMap = extractStationSectionRows_(khacv, khacd, "xncn");
        const spDefs = [
          { key: "huouSao", name: "Hươu sao", unit: "con", hc: 1, fc: 2, phc: 19, pfc: 20 },
          { key: "ngua", name: "Ngựa", unit: "con", hc: 3, fc: 4, phc: 21, pfc: 22 },
          { key: "tho", name: "Thỏ", unit: "con", hc: 5, fc: 6, phc: 23, pfc: 24 },
          { key: "khi", name: "Khỉ", unit: "con", hc: 7, fc: 8, phc: 25, pfc: 26 },
          { key: "vet", name: "Vẹt", unit: "con", hc: 9, fc: 10, phc: 27, pfc: 28 },
          { key: "ongMat", name: "Ong mật", unit: "đàn", hc: 11, fc: 12, phc: -1, pfc: -1 },
          { key: "ongDu", name: "Ong dú", unit: "đàn", hc: 13, fc: 14, phc: -1, pfc: -1 },
          { key: "ruoiLinhDen", name: "Ruồi lính đen", unit: "m²", hc: 15, fc: 16, phc: -1, pfc: -1 },
          { key: "chon", name: "Chồn", unit: "con", hc: 17, fc: 18, phc: 29, pfc: 30 }
        ];
        const speciesList = spDefs.map(sp => {
          let hoH = 0, hoF = 0, dnH = 0, dnF = 0, pH = 0, pF = 0;
          for (let i = 1; i <= 9; i++) {
            const code = "KV" + i;
            if (stFilter !== "ALL" && stFilter !== code) continue;
            const rH = khacHoMap[code] ? khacHoMap[code].val : [];
            const rD = khacDnMap[code] ? khacDnMap[code].val : [];
            hoH += toNumFast_(rH[sp.hc]);
            hoF += toNumFast_(rH[sp.fc]);
            dnH += toNumFast_(rD[sp.hc]);
            dnF += toNumFast_(rD[sp.fc]);
            if (sp.phc >= 0) {
              pH += toNumFast_(rH[sp.phc]) + toNumFast_(rD[sp.phc]);
              pF += toNumFast_(rH[sp.pfc]) + toNumFast_(rD[sp.pfc]);
            }
          }
          return {
            key: sp.key, name: sp.name, unit: sp.unit,
            hoHerd: hoH, hoFarms: hoF, dnHerd: dnH, dnFarms: dnF,
            totalHerd: hoH + dnH, totalFarms: hoF + dnF, prevHerd: pH, prevFarms: pF
          };
        });
        const bySt = [];
        for (let i = 1; i <= 9; i++) {
          const code = "KV" + i;
          if (stFilter !== "ALL" && stFilter !== code) continue;
          const rHo = khacHoMap[code] ? khacHoMap[code].val : [];
          const rDn = khacDnMap[code] ? khacDnMap[code].val : [];
          const dHo = khacHoMap[code] ? khacHoMap[code].disp : [];
          const dDn = khacDnMap[code] ? khacDnMap[code].disp : [];
          const prog = String(dHo[31] || dDn[31] || "").trim();
          bySt.push({
            stationCode: code, stationName: "Trạm CNTY Khu vực " + i,
            huouSao: toNumFast_(rHo[1]) + toNumFast_(rDn[1]),
            ngua: toNumFast_(rHo[3]) + toNumFast_(rDn[3]),
            tho: toNumFast_(rHo[5]) + toNumFast_(rDn[5]),
            khi: toNumFast_(rHo[7]) + toNumFast_(rDn[7]),
            vet: toNumFast_(rHo[9]) + toNumFast_(rDn[9]),
            ongMat: toNumFast_(rHo[11]) + toNumFast_(rDn[11]),
            ongDu: toNumFast_(rHo[13]) + toNumFast_(rDn[13]),
            ruoiLinhDen: toNumFast_(rHo[15]) + toNumFast_(rDn[15]),
            chon: toNumFast_(rHo[17]) + toNumFast_(rDn[17]),
            progress: prog || "Đang cập nhật"
          });
        }
        const mSp = {};
        speciesList.forEach(x => { mSp[x.key] = x; });
        let dateLbl = "";
        for (let i = 0; i < Math.min(4, khacd.length); i++) {
          if (String(khacd[i][0] || "").includes("Tính đến")) { dateLbl = String(khacd[i][0]).trim(); break; }
        }
        dvKhacObj = {
          dateLabel: dateLbl,
          huouSao: mSp.huouSao.totalHerd, ngua: mSp.ngua.totalHerd, tho: mSp.tho.totalHerd,
          khi: mSp.khi.totalHerd, vet: mSp.vet.totalHerd, ongMat: mSp.ongMat.totalHerd,
          ongDu: mSp.ongDu.totalHerd, ruoiLinhDen: mSp.ruoiLinhDen.totalHerd, chon: mSp.chon.totalHerd,
          speciesList, byStation: bySt
        };
      }

      result.herdSummary = {
        heo: {
          total: toNumFast_(hRow5[1]), noPiglet: toNumFast_(hRow5[2]), farms: toNumFast_(hRow5[3]),
          caiSua: toNumFast_(hRow5[4]), duc: toNumFast_(hRow5[5]) + toNumFast_(hRow5[7]),
          hauBiCai: toNumFast_(hRow5[6]), heoThit: toNumFast_(hRow5[8]), naiSinhSan: toNumFast_(hRow5[9]),
          theoMe: toNumFast_(hRow5[10]), samePeriod: toNumFast_(hRow5[11]), diffCon: toNumFast_(hRow5[12]),
          hoTotal: toNumFast_(hHo[1]), dnTotal: toNumFast_(hDn[1])
        },
        trauBo: {
          total: toNumFast_(tbRow6[1]), farms: toNumFast_(tbRow6[2]), trau: toNumFast_(tbRow6[6]),
          boTotal: toNumFast_(tbRow6[11]), boSuaCai: toNumFast_(tbRow6[7]), boSuaDuc: toNumFast_(tbRow6[8]),
          boLaiSind: toNumFast_(tbRow6[9]), boThit: toNumFast_(tbRow6[10]), samePeriod: toNumFast_(tbRow6[20])
        },
        deCuu: {
          total: toNumFast_(tbRow6[17]), farms: toNumFast_(tbRow6[16]),
          de: toNumFast_(tbRow6[14]), cuu: toNumFast_(tbRow6[15]), samePeriod: toNumFast_(tbRow6[21])
        },
        giaCam: {
          total: toNumFast_(gcRow6[1]), farms: toNumFast_(gcRow6[2]),
          ga: toNumFast_(gcRow6[4]) + toNumFast_(gcRow6[5]) + toNumFast_(gcRow6[6]) + toNumFast_(gcRow6[7]) + toNumFast_(gcRow6[8]),
          vit: toNumFast_(gcRow6[9]) + toNumFast_(gcRow6[10]) + toNumFast_(gcRow6[11]),
          cut: toNumFast_(gcRow6[13]), boCau: toNumFast_(gcRow6[3]), nganNgong: toNumFast_(gcRow6[12]),
          samePeriod: toNumFast_(gcRow6[15])
        },
        choMeo: {
          total: toNumFast_(cmRow17[3]), farms: toNumFast_(cmRow17[2]),
          cho: toNumFast_(cmRow17[5]), meo: toNumFast_(cmRow17[7])
        },
        chimYen: {
          owners: toNumFast_(yenRow17[2]), houses: toNumFast_(yenRow17[3]), yieldKg: toNumFast_(yenRow17[4])
        },
        dvKhac: dvKhacObj
      };

      const heoHoMap = extractStationSectionRows_(hv, hd, "ho chan nuoi");
      const heoDnMap = extractStationSectionRows_(hv, hd, "xncn");
      const tbHoMap = extractStationSectionRows_(tbv, tbd, "ho chan nuoi");
      const tbDnMap = extractStationSectionRows_(tbv, tbd, "xncn");
      const gcHoMap = extractStationSectionRows_(gcv, gcd, "ho chan nuoi");
      const gcDnMap = extractStationSectionRows_(gcv, gcd, "xncn");

      for (let i = 1; i <= 9; i++) {
        const code = "KV" + i;
        if (stFilter !== "ALL" && stFilter !== code) continue;
        const cs = i <= 3 ? "CS1" : (i <= 6 ? "CS2" : "CS3");
        const rH = heoHoMap[code] ? heoHoMap[code].val : [];
        const rD = heoDnMap[code] ? heoDnMap[code].val : [];
        const dH = heoHoMap[code] ? heoHoMap[code].disp : [];
        const dD = heoDnMap[code] ? heoDnMap[code].disp : [];
        const rTbH = tbHoMap[code] ? tbHoMap[code].val : [];
        const rTbD = tbDnMap[code] ? tbDnMap[code].val : [];
        const rGcH = gcHoMap[code] ? gcHoMap[code].val : [];
        const rGcD = gcDnMap[code] ? gcDnMap[code].val : [];
        const prog = String(dH[17] || dD[17] || "").trim();

        const sum2 = (x, y, idx) => toNumFast_(x[idx]) + toNumFast_(y[idx]);
        const cmRow = cmv.find(r => normKey_(r[1]) === normKey_("Khu vực " + i)) || [];
        const yenRow = yenv.find(r => normKey_(r[1]) === normKey_("Khu vực " + i)) || [];
        const yenConDao = (i === 9) ? (yenv.find(r => normKey_(r[1]).indexOf("con dao") !== -1) || []) : [];
        const dvSt = (dvKhacObj && dvKhacObj.byStation)
          ? (dvKhacObj.byStation.find(x => x.stationCode === code) || {}) : {};

        result.stationBreakdown.push({
          stationCode: code, cs, stationName: "Trạm CNTY Khu vực " + i,
          heoHo: toNumFast_(rH[1]), heoDn: toNumFast_(rD[1]),
          heoTotal: toNumFast_(rH[1]) + toNumFast_(rD[1]),
          trauBoTotal: toNumFast_(rTbH[1]) + toNumFast_(rTbD[1]),
          deCuuTotal: toNumFast_(rTbH[17]) + toNumFast_(rTbD[17]),
          giaCamTotal: toNumFast_(rGcH[1]) + toNumFast_(rGcD[1]),
          detail: {
            heo: {
              farms: sum2(rH, rD, 3), caiSua: sum2(rH, rD, 4),
              duc: sum2(rH, rD, 5) + sum2(rH, rD, 7), hauBiCai: sum2(rH, rD, 6),
              heoThit: sum2(rH, rD, 8), naiSinhSan: sum2(rH, rD, 9), theoMe: sum2(rH, rD, 10)
            },
            trauBo: {
              farms: sum2(rTbH, rTbD, 2), trau: sum2(rTbH, rTbD, 6),
              boSuaCai: sum2(rTbH, rTbD, 7), boSuaDuc: sum2(rTbH, rTbD, 8),
              boLaiSind: sum2(rTbH, rTbD, 9), boThit: sum2(rTbH, rTbD, 10),
              boTotal: sum2(rTbH, rTbD, 11)
            },
            deCuu: {
              farms: sum2(rTbH, rTbD, 16), de: sum2(rTbH, rTbD, 14), cuu: sum2(rTbH, rTbD, 15)
            },
            giaCam: {
              farms: sum2(rGcH, rGcD, 2), boCau: sum2(rGcH, rGcD, 3),
              ga: sum2(rGcH, rGcD, 4) + sum2(rGcH, rGcD, 5) + sum2(rGcH, rGcD, 6) + sum2(rGcH, rGcD, 7) + sum2(rGcH, rGcD, 8),
              vit: sum2(rGcH, rGcD, 9) + sum2(rGcH, rGcD, 10) + sum2(rGcH, rGcD, 11),
              nganNgong: sum2(rGcH, rGcD, 12), cut: sum2(rGcH, rGcD, 13)
            },
            choMeo: {
              farms: toNumFast_(cmRow[2]), total: toNumFast_(cmRow[3]),
              choFarms: toNumFast_(cmRow[4]), cho: toNumFast_(cmRow[5]),
              meoFarms: toNumFast_(cmRow[6]), meo: toNumFast_(cmRow[7])
            },
            chimYen: {
              owners: toNumFast_(yenRow[2]) + toNumFast_(yenConDao[2]),
              houses: toNumFast_(yenRow[3]) + toNumFast_(yenConDao[3]),
              yieldKg: toNumFast_(yenRow[4]) + toNumFast_(yenConDao[4])
            },
            dvKhac: {
              huouSao: dvSt.huouSao || 0, ngua: dvSt.ngua || 0, tho: dvSt.tho || 0,
              khi: dvSt.khi || 0, vet: dvSt.vet || 0, ongMat: dvSt.ongMat || 0,
              ongDu: dvSt.ongDu || 0, ruoiLinhDen: dvSt.ruoiLinhDen || 0, chon: dvSt.chon || 0
            }
          },
          progress: prog || "Đang cập nhật"
        });
      }
    } catch (e1) {
      result.errors.push("Tệp Tổng đàn 3CS: " + e1.message);
    }

    // --- 3. PHÂN LOẠI QUY MÔ ---
    try {
      if (data.qmSheet.err) throw new Error(data.qmSheet.err);
      const qmv = data.qmSheet.values;
      const targetSpecies = ["heo", "trau, bo", "ga", "vit", "de+cuu"];
      for (let i = 0; i < qmv.length; i++) {
        const r = qmv[i] || [];
        const sp = String(r[1] || "").trim();
        if (!sp || targetSpecies.indexOf(normKey_(sp)) === -1) continue;
        result.scaleSummary.push({
          species: sp,
          nongHoFarms: toNumFast_(r[32]), nongHoHerd: toNumFast_(r[33]),
          nhoFarms: toNumFast_(r[34]), nhoHerd: toNumFast_(r[35]),
          vuaFarms: toNumFast_(r[36]), vuaHerd: toNumFast_(r[37]),
          lonFarms: toNumFast_(r[38]), lonHerd: toNumFast_(r[39]),
          totalFarms: toNumFast_(r[40]), totalHerd: toNumFast_(r[41])
        });
      }
    } catch (e2) {
      result.errors.push("Tệp Phân loại Quy mô: " + e2.message);
    }

    // --- 4. CHĂN NUÔI CNC ---
    try {
      if (data.cncSheet.err) throw new Error(data.cncSheet.err);
      const cv = data.cncSheet.values;
      const cd = data.cncSheet.displays;
      const cncMap = extractStationSectionRows_(cv, cd, "");
      const idxTotCnc = findRowByMarker_(cd, ["tong cong", "tong so", "tc"], 3);
      const tot = (idxTotCnc >= 0 ? cv[idxTotCnc] : cv[cv.length - 1]) || [];

      const bySt = [];
      for (let i = 1; i <= 9; i++) {
        const code = "KV" + i;
        if (stFilter !== "ALL" && stFilter !== code) continue;
        const r = cncMap[code] ? cncMap[code].val : [];
        bySt.push({
          stationCode: code,
          heoFarms: toNumFast_(r[2]), heoHerd: toNumFast_(r[3]),
          boFarms: toNumFast_(r[6]), boHerd: toNumFast_(r[7]),
          gcFarms: toNumFast_(r[10]), gcHerd: toNumFast_(r[11])
        });
      }
      const bHeo = result.herdSummary ? result.herdSummary.heo.total : 0;
      const bBo = result.herdSummary ? result.herdSummary.trauBo.boTotal : 0;
      const bGc = result.herdSummary ? result.herdSummary.giaCam.total : 0;
      const hCnc = toNumFast_(tot[3]), bCnc = toNumFast_(tot[7]), gCnc = toNumFast_(tot[11]);

      result.cncSummary = {
        heo: { farms: toNumFast_(tot[2]), herd: hCnc, samePeriodFarms: toNumFast_(tot[4]), samePeriodHerd: toNumFast_(tot[5]), pctOfCityHerd: bHeo > 0 ? Number(((hCnc / bHeo) * 100).toFixed(2)) : 0 },
        bo: { farms: toNumFast_(tot[6]), herd: bCnc, samePeriodFarms: toNumFast_(tot[8]), samePeriodHerd: toNumFast_(tot[9]), pctOfCityHerd: bBo > 0 ? Number(((bCnc / bBo) * 100).toFixed(2)) : 0 },
        giaCam: { farms: toNumFast_(tot[10]), herd: gCnc, samePeriodFarms: toNumFast_(tot[12]), samePeriodHerd: toNumFast_(tot[13]), pctOfCityHerd: bGc > 0 ? Number(((gCnc / bGc) * 100).toFixed(2)) : 0 },
        byStation: bySt
      };
    } catch (e3) {
      result.errors.push("Tệp Chăn nuôi CNC: " + e3.message);
    }

    // --- 5. VIETGAHP ---
    try {
      if (data.vgSheet.err) throw new Error(data.vgSheet.err);
      const vgv = data.vgSheet.values;
      const vgd = data.vgSheet.displays;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const in30 = new Date(today.getTime() + 30 * 24 * 3600 * 1000);

      let totalValid = 0, validHeo = 0, validGc = 0, validBo = 0;
      let validHeoHerd = 0, validGcHerd = 0, validMissingHerd = 0;
      let expiringSoonCount = 0, expiredCount = 0;
      const alertList = [];
      const facilities = [];
      const certMap = {};
      if (data.vgCertSheet && !data.vgCertSheet.err && data.vgCertSheet.values) {
        data.vgCertSheet.values.forEach(function(cr) {
          const cno = String((cr && cr[1]) || "").trim();
          if (!cno || normKey_(cno) === "so gcn") return;
          certMap[cno] = {
            maGCN: String(cr[0] || "").trim(),
            certType: String(cr[2] || "").trim(),
            issuer: String(cr[3] || "").trim(),
            scope: String(cr[6] || "").trim(),
            form: String(cr[7] || "").trim(),
            linkGCN: String(cr[8] || "").trim(),
            linkPhuLuc: String(cr[9] || "").trim()
          };
        });
      }

      const linkByMaHo = {};
      const linkByName = {};
      if (data.vgLinkSheet && !data.vgLinkSheet.err && data.vgLinkSheet.values) {
        data.vgLinkSheet.values.forEach(function(lr) {
          const maHo = String((lr && lr[2]) || "").trim();
          const nm = normKey_(String((lr && lr[3]) || ""));
          const info = { maGCN: String(lr[0] || "").trim(), certNo: String(lr[9] || "").trim() };
          if (!info.certNo && (!info.maGCN || info.maGCN === "Chưa gắn GCN")) return;
          if (maHo) linkByMaHo[maHo] = info;
          if (nm) linkByName[nm] = info;
        });
      }
      const certByMaGCN = {};
      Object.keys(certMap).forEach(function(k) { if (certMap[k].maGCN) certByMaGCN[certMap[k].maGCN] = certMap[k]; });

      for (let i = 3; i < vgv.length; i++) {
        const r = vgv[i] || [];
        const name = String(r[2] || "").trim();
        if (!name || normKey_(name).includes("ten co so")) continue;
        const kvRaw = String(r[6] || "").trim();
        const mKv = kvRaw.match(/([0-9]+)/);
        const kvCode = mKv ? ("KV" + mKv[1]) : "";
        if (stFilter !== "ALL" && kvCode && stFilter !== kvCode) continue;

        const expDate = parseGvizDate_(r[9]);
        const issueDate = parseGvizDate_(r[8]);
        const prod = String(r[10] || "").trim().toLowerCase();
        const isInactive = /ngưng|trống chuồng/i.test(String(r[16] || ""));
        const herd = isInactive ? 0 : toNumFast_(r[14]); // ngưng nuôi/trống chuồng = tổng đàn hiện tại 0
        const isExpired = expDate ? (expDate < today) : false;
        const isSoon = expDate ? (!isExpired && expDate <= in30) : false;
        const daysLeft = expDate ? Math.round((expDate - today) / 86400000) : null;
        facilities.push({
          rowNum: i + 1, name,
          maHo: String(r[3] || "").trim(),
          address: String(r[5] || "").trim(),
          station: kvCode || kvRaw,
          certNo: (function() {
            const direct = String(r[7] || "").trim();
            const lk = linkByMaHo[String(r[3] || "").trim()] || linkByName[normKey_(name)];
            const linked = lk ? String(lk.certNo || "").trim() : "";
            // Ưu tiên mã số phụ đầy đủ ở CO_SO_GCN nếu dài hơn số giấy gốc ở cột H
            if (linked && linked.length > direct.length) return linked;
            return direct || linked;
          })(),
          cert: (function() {
            const direct = String(r[7] || "").trim();
            if (direct && (certMap[direct] || certMap[direct.slice(0, -4)])) return certMap[direct] || certMap[direct.slice(0, -4)];
            const lk = linkByMaHo[String(r[3] || "").trim()] || linkByName[normKey_(name)];
            if (!lk) return null;
            return certMap[lk.certNo] || certMap[lk.certNo.slice(0, -4)] || certByMaGCN[lk.maGCN] || null;
          })(),
          issueDateStr: (vgd[i] && vgd[i][8]) || fmtDateVn_(issueDate),
          expDateStr: (vgd[i] && vgd[i][9]) || fmtDateVn_(expDate),
          expTs: expDate ? expDate.getTime() : null,
          daysLeft,
          product: String(r[10] || "").trim(),
          certType: String(r[13] || "").trim(),
          herd,
          herdPrev: toNumFast_(r[15]),
          note: String(r[16] || "").trim(),
          status: !expDate ? "Chưa có ngày hết hạn" : (isExpired ? "Đã hết hạn" : (daysLeft <= 30 ? "Sắp hết hạn (≤30 ngày)" : (daysLeft <= 90 ? "Sắp hết hạn (≤90 ngày)" : "Còn hiệu lực")))
        });

        if (isExpired) {
          expiredCount++;
        } else if (expDate) {
          totalValid++;
          if (prod.includes("heo")) { validHeo++; validHeoHerd += herd; }
          else if (prod.includes("gà") || prod.includes("vịt") || prod.includes("gia cầm")) { validGc++; validGcHerd += herd; }
          else if (prod.includes("bò")) { validBo++; }

          const issues = [];
          if (herd <= 0 && !isInactive) { validMissingHerd++; issues.push("Chưa có tổng đàn"); }
          if (isSoon) { expiringSoonCount++; issues.push("Sắp hết hiệu lực (≤30 ngày)"); }
          if (issues.length) {
            alertList.push({
              rowNum: i + 1, name, station: kvCode || kvRaw, product: String(r[10] || ""),
              expDateStr: (vgd[i] && vgd[i][9]) || fmtDateVn_(expDate),
              issue: issues.join(" + ")
            });
          }
        }
      }

      // Bảng tổng hợp báo cáo từ sheet VIETGAHP GOP (hiển thị nguyên số để lấy báo cáo nhanh)
      let gop = null;
      try {
        if (data.vgGopSheet && !data.vgGopSheet.err && data.vgGopSheet.values) {
          const gv = data.vgGopSheet.values;
          const gd = data.vgGopSheet.displays || [];
          const label = function(r) { return String((gv[r] && gv[r][1]) || "").trim(); };
          const num = function(r, c) { return Math.round(toNumFast_(gv[r] && gv[r][c])); };
          const disp = function(r, c) { return String((gd[r] && gd[r][c]) || "").trim(); };
          gop = { updatedNote: label(1), byStation: [], herdByStation: [], byGroup: [] };
          let block = 0;
          for (let r = 0; r < gv.length; r++) {
            const lb = label(r);
            if (!lb) continue;
            if (/BẢNG TỔNG HỢP THEO NHÓM/i.test(lb)) { block = 3; continue; }
            if (/^Trạm CCNTY/i.test(lb)) { block++; continue; }
            if (block === 1 && (/^Khu vực/i.test(lb) || /^Tổng cộng/i.test(lb))) {
              gop.byStation.push({ name: lb, total: num(r,2), valid: num(r,3), heo: num(r,4), bo: num(r,5), ga: num(r,6), vit: num(r,7), expired: num(r,8), herd: num(r,10), herdPrev: num(r,11), diff: num(r,12) });
            } else if (block === 2 && (/^Khu vực/i.test(lb) || /^Tổng cộng/i.test(lb))) {
              gop.herdByStation.push({ name: lb, heo: num(r,2), heoDiff: num(r,3), bo: num(r,4), boDiff: num(r,5), ga: num(r,6), gaDiff: num(r,7), vit: num(r,8), vitDiff: num(r,9), herd: num(r,10), herdPrev: num(r,11), diff: num(r,12) });
            } else if (block === 3 && /^(Heo|Bò|Gà|Vịt|Tổng cộng)$/i.test(lb)) {
              gop.byGroup.push({ name: lb, valid: num(r,2), expired: num(r,3), total: num(r,4), herd: num(r,5), herdPrev: num(r,6), diff: num(r,7), pct: disp(r,8) });
            }
          }
        }
      } catch (eGop) { gop = null; }

      const inactiveFacilities = facilities.filter(f => /ngưng|trống chuồng/i.test(f.note || ""));
      result.vietgahpSummary = {
        totalFacilities: facilities.length,
        inactiveCount: inactiveFacilities.length,
        inactiveValid: inactiveFacilities.filter(f => f.daysLeft !== null && f.daysLeft >= 0).length,
        inactiveExpired: inactiveFacilities.filter(f => f.daysLeft !== null && f.daysLeft < 0).length,
        gop: gop,
        totalValid, validHeo, validGc, validBo,
        validHeoHerd, validGcHerd, totalValidHerd: validHeoHerd + validGcHerd,
        validMissingHerd, expiringSoonCount, expiredCount,
        alertList: alertList.slice(0, 30),
        facilities: facilities
      };
    } catch (e4) {
      result.errors.push("Tệp VietGAHP: " + e4.message);
    }

    // --- 6. GIÁ THÀNH & THỊ TRƯỜNG ---
    try {
      if (data.gtTrai1.err) throw new Error(data.gtTrai1.err);
      const t1v = data.gtTrai1.values;
      const t1d = data.gtTrai1.displays;
      const tpv = (!data.gtPrev.err && data.gtPrev.values) ? data.gtPrev.values : [];

      const weeks = [data.gtW4p, data.gtW4, data.gtW3, data.gtW2, data.gtW1].filter(w => w && !w.err && w.displays && w.displays[6] && String(w.displays[6][3] || "").trim() !== "");
      const wsLatest = weeks[0] || null;
      const wsPrevW = weeks[1] || null;

      const breedRangeStr = String((t1d[62] && t1d[62][11]) || "2.600.000-3.200.000").trim();
      const breedMM = parseRangeMinMaxFast_(breedRangeStr);
      const breedAvg = Math.round(toNumFast_(t1v[62] && t1v[62][10]));
      const feedAvg = Math.round(toNumFast_(t1v[63] && t1v[63][10]));
      const costPerKg = Math.round(toNumFast_(t1v[64] && t1v[64][3]));
      const costPerPig = Math.round(toNumFast_(t1v[63] && t1v[63][3]));

      const prevCostPerKg = tpv[64] ? Math.round(toNumFast_(tpv[64][3])) : 0;
      const prevFeedAvg = tpv[67] ? Math.round(toNumFast_(tpv[67][22] || (tpv[63] && tpv[63][10]))) : 0;
      const prevBreedAvg = tpv[62] ? Math.round(toNumFast_(tpv[62][10])) : 0;

      const curSell = parseRangeMinMaxFast_(wsLatest ? wsLatest.displays[6][3] : "");
      const prevSell = parseRangeMinMaxFast_(wsPrevW ? wsPrevW.displays[6][3] : "");

      const totalCost = toNumFast_(t1v[60] && t1v[60][5]);
      const breakdown = [];
      for (let i = 0; i < 7; i++) {
        const r = t1v[53 + i] || [];
        const amt = toNumFast_(r[5]);
        breakdown.push({
          item: String(r[1] || "").trim(),
          qty: toNumFast_(r[2]),
          unitPrice: Math.round(toNumFast_(r[3])),
          amount: Math.round(amt),
          pct: totalCost > 0 ? Number(((amt / totalCost) * 100).toFixed(2)) : 0
        });
      }

      const marketItems = [];
      if (wsLatest && wsLatest.displays) {
        for (let i = 3; i <= 21; i++) {
          const r = wsLatest.displays[i] || [];
          if (String(r[1] || "").trim()) {
            marketItems.push({ stt: r[0], product: r[1], unit: r[2], price: r[3] });
          }
        }
      }

      result.costMarketSummary = {
        reportDate: wsLatest ? String((wsLatest.displays[1] && wsLatest.displays[1][0]) || "").trim() : "",
        breedMin: breedMM.min, breedMax: breedMM.max, breedAvg, prevBreedAvg,
        feedAvg, prevFeedAvg, costPerKg, prevCostPerKg, costPerPig,
        sellLow: curSell.min, sellHigh: curSell.max, prevSellLow: prevSell.min, prevSellHigh: prevSell.max,
        lossAtLow: curSell.min > 0 ? (curSell.min - costPerKg) : 0,
        lossAtHigh: curSell.max > 0 ? (curSell.max - costPerKg) : 0,
        prevLossAtLow: prevSell.min > 0 ? (prevSell.min - prevCostPerKg) : 0,
        prevLossAtHigh: prevSell.max > 0 ? (prevSell.max - prevCostPerKg) : 0,
        totalCost: Math.round(totalCost),
        breakdown, marketItems
      };
    } catch (e5) {
      result.errors.push("Tệp Giá thành heo hơi: " + e5.message);
    }

    try {
      const bKey = (PM_HUB_CONFIG.apps && PM_HUB_CONFIG.apps.TONG_DAN && PM_HUB_CONFIG.apps.TONG_DAN.bundleCacheKey) || "QLCN_TONGDAN_BUNDLE_V1";
      localStorage.setItem(bKey, JSON.stringify({ ts: Date.now(), st: stFilter, period: cleanPeriod, data: result }));
    } catch (e) {}

    return result;
  }

  global.SheetsFastEngine = {
    fetchSheetGridFast,
    buildPortalBundleOnClient,
    clearAllFastCache
  };
})(window);
