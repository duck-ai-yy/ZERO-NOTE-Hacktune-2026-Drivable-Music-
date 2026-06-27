const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const BASE_URL = "https://rest-api.cyanite.ai/v1";
const DEFAULT_MODELS = [
  "MoodSimpleV2",
  "MoodAdvancedV2",
  "MainGenreV2",
  "SubgenreV2",
  "FreeGenreV3",
  "InstrumentsV2",
  "CharacterV2",
  "MovementV2",
  "BpmV2",
  "TempoV1",
  "ValenceArousalV2",
  "MusicForV1",
  "AutoDescriptionV2",
  "RepresentativeSegmentV2",
];

loadDotEnv();

const PORT = Number(process.env.PORT || 5177);
const HOST = process.env.HOST || "127.0.0.1";
const API_KEY = process.env.CYANITE_API_KEY || "";

function loadDotEnv() {
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return;
  const text = fs.readFileSync(envPath, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

function sendJson(res, status, value) {
  const body = JSON.stringify(value, null, 2);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  res.end(body);
}

function sendText(res, status, text) {
  res.writeHead(status, { "content-type": "text/plain; charset=utf-8" });
  res.end(text);
}

function getBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Request body too large"));
        req.destroy();
      }
    });
    req.on("end", () => resolve(body ? JSON.parse(body) : {}));
    req.on("error", reject);
  });
}

async function callCyanite(endpoint, options = {}) {
  if (!API_KEY) {
    const error = new Error("Missing CYANITE_API_KEY in .env or environment.");
    error.status = 500;
    throw error;
  }

  const startedAt = Date.now();
  const headers = {
    accept: "application/json",
    "x-api-key": API_KEY,
    ...(options.headers || {}),
  };
  if (options.body) {
    headers["content-type"] = "application/json";
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }

  return {
    ok: response.ok,
    status: response.status,
    durationMs: Date.now() - startedAt,
    data,
  };
}

function jamendoIdFromTrack(track) {
  if (!track || typeof track !== "object") return "";
  if (track.externalId) return String(track.externalId);
  if (track.title) return String(track.title).replace(/\.mp3$/i, "");
  return "";
}

function enrichItems(items) {
  return (items || []).map((item) => {
    const track = item.track || item;
    const jamendoId = jamendoIdFromTrack(track);
    return {
      ...item,
      jamendoId,
      audioUrl: jamendoId
        ? `https://prod-1.storage.jamendo.com/download/track/${jamendoId}/mp32/`
        : null,
    };
  });
}

async function handleSearch(req, res) {
  const body = await getBody(req);
  const limit = Math.max(1, Math.min(Number(body.limit || 8), 50));
  const requestBody = { query: body.query || "" };
  if (body.metadataFilter && Object.keys(body.metadataFilter).length) {
    requestBody.metadataFilter = body.metadataFilter;
  }

  const endpoint = `/private-alpha/library-tracks/search?limit=${limit}`;
  const result = await callCyanite(endpoint, {
    method: "POST",
    body: JSON.stringify(requestBody),
  });

  if (result.data && Array.isArray(result.data.items)) {
    result.data.items = enrichItems(result.data.items);
  }

  sendJson(res, result.ok ? 200 : result.status, {
    endpoint,
    method: "POST",
    requestBody,
    responseStatus: result.status,
    durationMs: result.durationMs,
    data: result.data,
  });
}

async function handleModels(req, res, trackId) {
  const params = DEFAULT_MODELS.map((model) => `model=${encodeURIComponent(model)}`).join("&");
  const endpoint = `/library-tracks/${encodeURIComponent(trackId)}/models?${params}`;
  const result = await callCyanite(endpoint, { method: "GET" });
  sendJson(res, result.ok ? 200 : result.status, {
    endpoint,
    method: "GET",
    models: DEFAULT_MODELS,
    responseStatus: result.status,
    durationMs: result.durationMs,
    data: result.data,
  });
}

function serveStatic(req, res, pathname) {
  const filePath = pathname === "/" ? path.join(PUBLIC_DIR, "index.html") : path.join(PUBLIC_DIR, pathname);
  const normalized = path.normalize(filePath);
  if (!normalized.startsWith(PUBLIC_DIR)) {
    sendText(res, 403, "Forbidden");
    return;
  }
  fs.readFile(normalized, (err, data) => {
    if (err) {
      sendText(res, 404, "Not found");
      return;
    }
    const ext = path.extname(normalized);
    const types = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "application/javascript; charset=utf-8",
      ".json": "application/json; charset=utf-8",
    };
    res.writeHead(200, { "content-type": types[ext] || "application/octet-stream" });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === "GET" && url.pathname === "/api/config") {
      sendJson(res, 200, {
        hasApiKey: Boolean(API_KEY),
        baseUrl: BASE_URL,
        searchEndpoint: "/private-alpha/library-tracks/search",
        modelsEndpoint: "/library-tracks/{id}/models",
        audioUrlTemplate: "https://prod-1.storage.jamendo.com/download/track/{trackId}/mp32/",
      });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/search") {
      await handleSearch(req, res);
      return;
    }

    const modelMatch = url.pathname.match(/^\/api\/models\/([^/]+)$/);
    if (req.method === "GET" && modelMatch) {
      await handleModels(req, res, decodeURIComponent(modelMatch[1]));
      return;
    }

    if (req.method === "GET") {
      serveStatic(req, res, url.pathname);
      return;
    }

    sendText(res, 405, "Method not allowed");
  } catch (error) {
    sendJson(res, error.status || 500, {
      error: error.message || "Unexpected server error",
    });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Driving Sound MVP running at http://${HOST}:${PORT}`);
});
