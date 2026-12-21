const { app, BrowserWindow, dialog, shell, Menu } = require("electron");
const { autoUpdater } = require("electron-updater");
const http = require("http");
const fs = require("fs");
const path = require("path");

let server;
let mainWindow;

const UPDATE_INTERVALS = {
  startup: 0,
  "4h": 4 * 60 * 60 * 1000,
  daily: 24 * 60 * 60 * 1000,
  weekly: 7 * 24 * 60 * 60 * 1000,
  off: -1
};
let updateTimer = null;
let checkForUpdatesFn = null;

function updateSettingsPath() {
  return path.join(app.getPath("userData"), "update-settings.json");
}
function loadUpdateInterval() {
  try {
    const data = JSON.parse(fs.readFileSync(updateSettingsPath(), "utf8"));
    if (Object.prototype.hasOwnProperty.call(UPDATE_INTERVALS, data.interval)) return data.interval;
  } catch (e) {}
  return "4h";
}
function saveUpdateInterval(interval) {
  try {
    fs.mkdirSync(path.dirname(updateSettingsPath()), { recursive: true });
    fs.writeFileSync(updateSettingsPath(), JSON.stringify({ interval }), "utf8");
  } catch (e) { console.error("Không lưu được tùy chọn cập nhật:", e); }
}
function scheduleUpdateChecks(interval) {
  if (updateTimer) { clearInterval(updateTimer); updateTimer = null; }
  const ms = UPDATE_INTERVALS[interval];
  if (ms > 0 && checkForUpdatesFn) {
    updateTimer = setInterval(checkForUpdatesFn, ms);
    updateTimer.unref();
  }
}
function buildAppMenu() {
  const current = loadUpdateInterval();
  const choices = [
    ["startup", "Chỉ khi mở phần mềm"],
    ["4h", "Mỗi 4 giờ"],
    ["daily", "Mỗi ngày"],
    ["weekly", "Mỗi tuần"],
    ["off", "Tắt kiểm tra tự động"]
  ];
  const template = [
    {
      label: "Cập nhật",
      submenu: [
        {
          label: "Kiểm tra bản mới ngay",
          click: () => { if (checkForUpdatesFn) checkForUpdatesFn(true); }
        },
        { type: "separator" },
        { label: "Tần suất kiểm tra tự động", enabled: false },
        ...choices.map(([value, label]) => ({
          label,
          type: "radio",
          checked: current === value,
          click: () => {
            saveUpdateInterval(value);
            scheduleUpdateChecks(value);
            buildAppMenu();
            if (value !== "off" && checkForUpdatesFn) checkForUpdatesFn();
          }
        }))
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function startAutoUpdates() {
  buildAppMenu();
  if (!app.isPackaged) return;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  let notifiedVersion = null;
  autoUpdater.on("update-available", async (info) => {
    const version = (info && info.version) || "";
    if (notifiedVersion === version) return;
    notifiedVersion = version;
    const options = {
      type: "info",
      title: "Có phiên bản mới",
      message: version
        ? `PM Quan Ly Chan Nuoi đã có phiên bản ${version}.`
        : "PM Quan Ly Chan Nuoi đã có phiên bản mới.",
      detail: "Bản mới đang được tải tự động ở nền. Tải xong phần mềm sẽ hỏi khởi động lại để cập nhật.",
      buttons: ["Đã hiểu"]
    };
    try {
      if (mainWindow && !mainWindow.isDestroyed()) await dialog.showMessageBox(mainWindow, options);
      else await dialog.showMessageBox(options);
    } catch (error) {
      console.error("Không thể hiển thị thông báo phiên bản mới:", error);
    }
  });

  let updateDialogShownFor = null;
  autoUpdater.on("update-downloaded", async (info) => {
    const version = (info && info.version) || "";
    if (updateDialogShownFor === version) return;
    updateDialogShownFor = version;
    const options = {
      type: "info",
      title: "Có bản cập nhật mới",
      message: version
        ? `Đã tải xong PM Quan Ly Chan Nuoi phiên bản ${version}.`
        : "Đã tải xong bản cập nhật mới của PM Quan Ly Chan Nuoi.",
      detail:
        "Khởi động lại phần mềm để cập nhật ngay, hoặc chọn Để sau — bản mới sẽ tự cài khi đóng phần mềm.",
      buttons: ["Khởi động lại và cập nhật ngay", "Để sau"],
      defaultId: 0,
      cancelId: 1
    };
    try {
      const result =
        mainWindow && !mainWindow.isDestroyed()
          ? await dialog.showMessageBox(mainWindow, options)
          : await dialog.showMessageBox(options);
      if (result.response === 0) {
        autoUpdater.quitAndInstall();
      }
    } catch (error) {
      console.error("Không thể hiển thị thông báo cập nhật:", error);
    }
  });

  autoUpdater.on("error", (error) => {
    console.error("Lỗi tự động cập nhật:", error);
  });

  checkForUpdatesFn = (manual) => {
    autoUpdater.checkForUpdates().then((result) => {
      if (manual && (!result || !result.updateInfo || result.updateInfo.version === app.getVersion())) {
        dialog.showMessageBox(mainWindow, {
          type: "info",
          title: "Kiểm tra cập nhật",
          message: "Phần mềm đang ở phiên bản mới nhất.",
          buttons: ["Đã hiểu"]
        }).catch(() => {});
      }
    }).catch((error) => {
      console.error("Không thể kiểm tra cập nhật:", error);
      if (manual) {
        dialog.showMessageBox(mainWindow, {
          type: "warning",
          title: "Kiểm tra cập nhật",
          message: "Chưa kiểm tra được bản mới. Vui lòng kiểm tra kết nối mạng rồi thử lại.",
          buttons: ["Đã hiểu"]
        }).catch(() => {});
      }
    });
  };

  const interval = loadUpdateInterval();
  if (interval !== "off") checkForUpdatesFn();
  scheduleUpdateChecks(interval);
}

function contentType(filePath) {
  const types = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon"
  };
  return types[path.extname(filePath).toLowerCase()] || "application/octet-stream";
}

function startLocalServer() {
  const root = __dirname;
  server = http.createServer((request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
    } catch {
      response.writeHead(400);
      response.end("Bad request");
      return;
    }

    const relativePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    const filePath = path.resolve(root, relativePath);
    if (filePath !== root && !filePath.startsWith(root + path.sep)) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }

    fs.stat(filePath, (statError, stats) => {
      if (statError || !stats.isFile()) {
        response.writeHead(404);
        response.end("Not found");
        return;
      }
      response.writeHead(200, {
        "Content-Type": contentType(filePath),
        "Cache-Control": "no-cache"
      });
      fs.createReadStream(filePath).pipe(response);
    });
  });

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      resolve(server.address().port);
    });
  });
}

async function createWindow() {
  const port = await startLocalServer();
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: "PM Quan Ly Chan Nuoi",
    icon: fs.existsSync(path.join(__dirname, "assets", "icon.png"))
      ? path.join(__dirname, "assets", "icon.png")
      : undefined,
    backgroundColor: "#ffffff",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  await mainWindow.loadURL(`http://127.0.0.1:${port}/index.html`);
}

app.whenReady().then(async () => {
  await createWindow();
  startAutoUpdates();
});

app.on("window-all-closed", () => {
  app.quit();
});

app.on("before-quit", () => {
  if (server) server.close();
});
