const { app, BrowserWindow, dialog, shell } = require("electron");
const { autoUpdater } = require("electron-updater");
const http = require("http");
const fs = require("fs");
const path = require("path");

let server;
let mainWindow;

function startAutoUpdates() {
  if (!app.isPackaged) return;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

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

  const checkForUpdates = () => {
    autoUpdater.checkForUpdates().catch((error) => {
      console.error("Không thể kiểm tra cập nhật:", error);
    });
  };

  checkForUpdates();
  const updateCheckInterval = setInterval(checkForUpdates, 4 * 60 * 60 * 1000);
  updateCheckInterval.unref();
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
