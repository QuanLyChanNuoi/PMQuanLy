// ================= BẢNG KÝ TÊN CẢM ỨNG TRÊN ĐIỆN THOẠI =================
let canvas, ctx, drawing = false;
let PENDING_BATCH_CALLBACK = null;

function initSignaturePad() {
  canvas = document.getElementById("sigCanvas");
  if (!canvas) return;
  ctx = canvas.getContext("2d");

  const getPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const touch = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
    const clientX = touch ? touch.clientX : e.clientX;
    const clientY = touch ? touch.clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const startDraw = (e) => {
    if (!ctx) return;
    e.preventDefault();
    drawing = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };

  const moveDraw = (e) => {
    if (!drawing || !ctx) return;
    e.preventDefault();
    const p = getPos(e);
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0a2540";
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const endDraw = (e) => {
    if (!drawing) return;
    if (e && e.cancelable) e.preventDefault();
    drawing = false;
  };

  canvas.addEventListener("mousedown", startDraw);
  canvas.addEventListener("mousemove", moveDraw);
  window.addEventListener("mouseup", endDraw);
  canvas.addEventListener("touchstart", startDraw, { passive: false });
  canvas.addEventListener("touchmove", moveDraw, { passive: false });
  canvas.addEventListener("touchend", endDraw, { passive: false });
  canvas.addEventListener("touchcancel", endDraw, { passive: false });
}

function openSigModal(target) {
  if (!canvas || !ctx) initSignaturePad();
  ACTIVE_SIG_TARGET = target;

  const titleEl = document.getElementById("sigModalTitle");
  if (titleEl) {
    titleEl.innerText = target === "provider"
      ? "Chữ ký NGƯỜI CUNG CẤP THÔNG TIN (Chủ cơ sở)"
      : "Chữ ký NGƯỜI THU THẬP THÔNG TIN (Cán bộ Trạm CNTY)";
  }

  const modalEl = document.getElementById("sigModal");
  if (modalEl) modalEl.style.display = "flex";

  setTimeout(() => {
    if (!canvas || !ctx) return;
    canvas.width = Math.max(300, canvas.offsetWidth || 560);
    canvas.height = Math.max(180, canvas.offsetHeight || 250);
    clearSigCanvas();
  }, 50);
}

function closeSigModal() {
  const modalEl = document.getElementById("sigModal");
  if (modalEl) modalEl.style.display = "none";
  PENDING_BATCH_CALLBACK = null;
}

function clearSigCanvas() {
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function confirmSignature() {
  if (!canvas) return;
  const dataUrl = canvas.toDataURL("image/png");
  if (ACTIVE_SIG_TARGET === "provider") {
    SIG_PROVIDER = dataUrl;
  } else {
    SIG_COLLECTOR = dataUrl;
    if (typeof CURRENT_USER !== "undefined" && CURRENT_USER) {
      CURRENT_USER.savedSignature = dataUrl;
    }
    updateOfficerSigStatusBadge();
  }
  refreshSignaturePreviews();
  if (typeof saveSessionCache === "function") saveSessionCache();
  const cb = PENDING_BATCH_CALLBACK;
  closeSigModal();
  if (typeof cb === "function") cb(dataUrl);
}

function updateOfficerSigStatusBadge() {
  const el = document.getElementById("officerSavedSigStatus");
  if (!el) return;
  const hasSig = Boolean(
    (typeof SIG_COLLECTOR !== "undefined" && SIG_COLLECTOR) ||
    (typeof CURRENT_USER !== "undefined" && CURRENT_USER && CURRENT_USER.savedSignature)
  );
  if (hasSig) {
    el.className = "badge bg-success-subtle text-success border border-success-subtle";
    el.innerText = "✓ Đã có chữ ký mẫu Cán bộ (Sẵn sàng duyệt đồng loạt)";
  } else {
    el.className = "badge bg-warning-subtle text-dark border border-warning";
    el.innerText = "⚠️ Chưa có chữ ký mẫu Cán bộ (Nhấn '🖊️ Chữ ký mẫu Cán bộ' để ký 1 lần)";
  }
}

function refreshSignaturePreviews() {
  const provImg = document.getElementById("sigProviderImg");
  const provPh = document.getElementById("sigProviderPlaceholder");
  if (provImg && provPh) {
    if (typeof SIG_PROVIDER !== "undefined" && SIG_PROVIDER) {
      provImg.src = SIG_PROVIDER;
      provImg.classList.remove("d-none");
      provPh.classList.add("d-none");
    } else {
      provImg.classList.add("d-none");
      provPh.classList.remove("d-none");
    }
  }

  const colImg = document.getElementById("sigCollectorImg");
  const colPh = document.getElementById("sigCollectorPlaceholder");
  if (colImg && colPh) {
    if (typeof SIG_COLLECTOR !== "undefined" && SIG_COLLECTOR) {
      colImg.src = SIG_COLLECTOR;
      colImg.classList.remove("d-none");
      colPh.classList.add("d-none");
    } else {
      colImg.classList.add("d-none");
      colPh.classList.remove("d-none");
    }
  }
}
