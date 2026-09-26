const http = require("http");
const fs = require("fs");
const path = require("path");
const { exec, spawn } = require("child_process");

const PORT = 8080;
const BASE_DIR = __dirname;

const MIME_TYPES = {
  // HTML/CSS/JS untuk web app
  ".html": "text/html; charset=UTF-8",
  ".htm": "text/html; charset=UTF-8",
  ".js": "application/javascript; charset=UTF-8",
  ".css": "text/css; charset=UTF-8",
  ".json": "application/json; charset=UTF-8",
  ".wasm": "application/wasm",

  // 3D files
  ".stp": "application/octet-stream",
  ".step": "application/octet-stream",
  ".stl": "application/octet-stream",
  ".iges": "application/octet-stream",
  ".igs": "application/octet-stream",
  ".obj": "text/plain",
  ".mtl": "text/plain",
  ".skp": "application/octet-stream",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".3mf": "model/3mf",
  ".ply": "application/octet-stream",
  ".fbx": "application/octet-stream",
  ".dae": "model/vnd.collada+xml",
  ".blend": "application/x-blender",
  ".x3d": "model/x3d",

  // Archive untuk ZIP texture packs
  ".zip": "application/zip",

  // Texture images
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".bmp": "image/bmp",
  ".webp": "image/webp",
  ".tga": "image/x-targa",
  ".tif": "image/tiff",
  ".tiff": "image/tiff",

  // PHP API
  ".php": "application/json; charset=UTF-8",
};

const server = http.createServer((req, res) => {
  // ------------------------------------------------------------
  // CORS
  // ------------------------------------------------------------
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Handle preflight request
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  // ------------------------------------------------------------
  // Resolve request path safely
  // ------------------------------------------------------------
  let reqPath;

  try {
    reqPath = decodeURIComponent(req.url.split("?")[0]);
  } catch (error) {
    res.writeHead(400, {
      "Content-Type": "text/plain; charset=UTF-8",
    });

    res.end("400 Bad Request");
    return;
  }

  if (reqPath === "/" || reqPath === "") {
    reqPath = "/index.html";
  }

  // ------------------------------------------------------------
  // Resolve request path safely
  // ------------------------------------------------------------
  const normalizedPath = path.normalize(reqPath);

  // Remove leading slash so Windows does not treat it
  // as an absolute filesystem path.
  const relativePath = normalizedPath.replace(/^[/\\]+/, "");

  const filePath = path.resolve(BASE_DIR, relativePath);
  const basePath = path.resolve(BASE_DIR);

  // Prevent directory traversal.
  // The resolved file must remain inside BASE_DIR.
  if (filePath !== basePath && !filePath.startsWith(basePath + path.sep)) {
    res.writeHead(403, {
      "Content-Type": "text/plain; charset=UTF-8",
    });

    res.end("403 Forbidden");
    return;
  }

  // ------------------------------------------------------------
  // PHP API
  // ------------------------------------------------------------
  if (reqPath.startsWith("/api/") && reqPath.toLowerCase().endsWith(".php")) {
    handlePhpRequest(req, res, filePath);
    return;
  }

  // ------------------------------------------------------------
  // Static files
  // ------------------------------------------------------------
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, {
        "Content-Type": "text/plain; charset=UTF-8",
      });

      res.end(`404 Not Found: ${reqPath}`);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": stats.size,
      "Cache-Control": "no-cache",
    });

    const readStream = fs.createReadStream(filePath);

    readStream.on("error", (streamError) => {
      console.error("File read error:", streamError);

      if (!res.headersSent) {
        res.writeHead(500, {
          "Content-Type": "text/plain; charset=UTF-8",
        });
      }

      res.end("500 Internal Server Error");
    });

    readStream.pipe(res);
  });
});

// ================================================================
// PHP API HANDLER
// ================================================================
function handlePhpRequest(req, res, filePath) {
  exec("php -v", (error) => {
    if (error) {
      console.warn("PHP not available, falling back to mock API responses");
      handleMockApi(req, res, filePath);
      return;
    }

    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      const php = exec(
        `php "${filePath}"`,
        {
          env: {
            ...process.env,
            REQUEST_METHOD: req.method,
            CONTENT_TYPE: req.headers["content-type"] || "",
            CONTENT_LENGTH: Buffer.byteLength(body).toString(),
            REQUEST_URI: req.url,
            HTTP_HOST: req.headers.host || "localhost",
            REMOTE_ADDR: req.socket.remoteAddress || "127.0.0.1",
          },
        },
        (error, stdout, stderr) => {
          if (error) {
            console.error("PHP execution error:", error);
            console.error("PHP stderr:", stderr);
            console.error("PHP stdout:", stdout);

            res.writeHead(500, {
              "Content-Type": "application/json; charset=UTF-8",
            });

            res.end(
              JSON.stringify({
                success: false,
                error: "PHP execution failed",
                details: stderr || error.message,
                stdout: stdout,
              }),
            );

            return;
          }

          res.writeHead(200, {
            "Content-Type": "application/json; charset=UTF-8",
          });

          res.end(stdout);
        },
      );

      // Kirim request body ke stdin PHP
      if (body) {
        php.stdin.write(body);
      }

      php.stdin.end();
    });
  });
}

// ================================================================
// EXECUTE PHP
// ================================================================

function executePhp(req, res, filePath, body) {
  const phpCommand = `php "${filePath}"`;

  const phpEnv = {
    ...process.env,

    REQUEST_METHOD: req.method,
    CONTENT_TYPE: req.headers["content-type"] || "",
    CONTENT_LENGTH: Buffer.byteLength(body).toString(),
    REQUEST_URI: req.url,
    QUERY_STRING: req.url.includes("?") ? req.url.split("?")[1] : "",
    HTTP_HOST: req.headers.host || "localhost",
    REMOTE_ADDR: req.socket.remoteAddress || "127.0.0.1",
  };

  // ------------------------------------------------------------
  // IMPORTANT:
  // PHP CLI does not automatically receive HTTP request body.
  //
  // For GET requests this is not a problem.
  // For POST requests, the body is provided through STDIN.
  // ------------------------------------------------------------

  const child = exec(
    phpCommand,
    {
      env: phpEnv,
      maxBuffer: 10 * 1024 * 1024,
    },
    (error, stdout, stderr) => {
      if (error) {
        console.error("====================================================");
        console.error("PHP EXECUTION ERROR");
        console.error("====================================================");
        console.error("File:", filePath);
        console.error("Error:", error.message);
        console.error("STDERR:", stderr);
        console.error("STDOUT:", stdout);

        res.writeHead(500, {
          "Content-Type": "application/json; charset=UTF-8",
        });

        res.end(
          JSON.stringify({
            success: false,
            error: "PHP execution failed",
            details: stderr || error.message || "Unknown PHP error",
            stdout: stdout || "",
          }),
        );

        return;
      }

      // PHP may output warnings/notices before JSON.
      // We keep stdout untouched so existing API responses
      // remain compatible.
      res.writeHead(200, {
        "Content-Type": "application/json; charset=UTF-8",
        "Cache-Control": "no-cache",
      });

      res.end(stdout);
    },
  );

  // Send POST body to PHP STDIN
  if (body) {
    child.stdin.write(body);
  }

  child.stdin.end();
}

// ================================================================
// MOCK API
// ================================================================

function handleMockApi(req, res, filePath) {
  const apiName = path.basename(filePath, ".php");

  let mockResponse = {
    success: false,
    error: "PHP not available",
  };

  switch (apiName) {
    case "get-counter":
      mockResponse = {
        success: true,
        counter: 52400,
        last_updated: new Date().toISOString(),
        mock: true,
      };
      break;

    case "increment-counter":
      mockResponse = {
        success: true,
        message: "Counter incremented (mock)",
        new_counter: 52401,
        mock: true,
      };
      break;

    case "upload-history":
      mockResponse = {
        success: true,
        message: "Upload history recorded (mock)",
        id: 1,
        mock: true,
      };
      break;

    case "version-history":
      mockResponse = {
        success: true,
        versions: [
          {
            version: "1.6",
            title: "Current Version",
            description: "Latest version",
            path: "../index.html",
            is_current: true,
          },
          {
            version: "1.5",
            title: "SketchUp Integration",
            description: "SKP support",
            path: "../versions/v1.5/index.html",
            is_current: false,
          },
          {
            version: "1.4",
            title: "OBJ/MTL Support",
            description: "Wavefront 3D format",
            path: "../versions/v1.4/index.html",
            is_current: false,
          },
          {
            version: "1.3",
            title: "CAD Solid Foundation",
            description: "Initial CAD viewer",
            path: "../versions/v1.3/index.html",
            is_current: false,
          },
        ],
        mock: true,
      };
      break;
  }

  res.writeHead(200, {
    "Content-Type": "application/json; charset=UTF-8",
    "Cache-Control": "no-cache",
  });

  res.end(JSON.stringify(mockResponse));
}

// ================================================================
// SERVER START
// ================================================================

server.listen(PORT, () => {
  console.log("====================================================");
  console.log("  EVO WEB 3D VIEWER SERVER v1.6");
  console.log(`  Website siap dibuka di: http://localhost:${PORT}`);
  console.log("  PHP API: Enabled when PHP CLI is available");
  console.log("  Mock API: Fallback when PHP is unavailable");
  console.log("====================================================");
});
