const http = require("node:http");
const fs = require("node:fs/promises");
const fsStream = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const host = "127.0.0.1";
const port = Number(process.env.PORT || process.argv[2] || 4173);
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const databaseName = process.env.MONGODB_DB || "bomisAdmissions";
const allowedOrigins = new Set([
  "http://127.0.0.1:5500",
  "http://localhost:5500",
  "http://" + host + ":" + port,
  "http://localhost:" + port,
]);
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".ogg": "video/ogg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".webm": "video/webm",
};
const requestCounts = new Map();
let mongoClientPromise;

function json(response, status, payload, headers = {}) {
  const body = JSON.stringify(payload);
  response.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body),
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    ...headers,
  });
  response.end(body);
}

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Origin": origin,
    "Vary": "Origin",
  };
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let tooLarge = false;
    request.on("data", (chunk) => {
      size += chunk.length;
      if (size > 8192) { tooLarge = true; return; }
      chunks.push(chunk);
    });
    request.on("end", () => {
      if (tooLarge) {
        reject(Object.assign(new Error("Request is too large."), { statusCode: 413 }));
        return;
      }
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8"))); }
      catch { reject(Object.assign(new Error("Please check the form and try again."), { statusCode: 400 })); }
    });
    request.on("error", () => reject(Object.assign(new Error("The enquiry could not be read."), { statusCode: 400 })));
  });
}

function field(value, label, limit, required = false) {
  if (typeof value !== "string") {
    if (!required && (value === undefined || value === null)) return "";
    throw Object.assign(new Error("Please check the " + label + " field."), { statusCode: 400 });
  }
  const clean = value.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (required && !clean) throw Object.assign(new Error("Please add " + label + "."), { statusCode: 400 });
  if (clean.length > limit) throw Object.assign(new Error(label + " is too long."), { statusCode: 400 });
  return clean;
}

function validate(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw Object.assign(new Error("Please check the form and try again."), { statusCode: 400 });
  }
  if (typeof data.website === "string" && data.website.trim()) return null;
  if (data.consent !== true) {
    throw Object.assign(new Error("Please confirm the local storage note to continue."), { statusCode: 400 });
  }

  const guardianName = field(data.guardianName, "guardian name", 90, true);
  const gradeOfInterest = field(data.gradeOfInterest, "class of interest", 20, true);
  const grades = new Set([
    "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5",
    "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 11", "Not sure yet",
  ]);
  if (!grades.has(gradeOfInterest)) {
    throw Object.assign(new Error("Please choose a class of interest."), { statusCode: 400 });
  }

  const contactMethod = field(data.contactMethod || "none", "contact choice", 10);
  const message = field(data.message, "message", 1000);
  let phone = "";
  let email = "";

  if (contactMethod === "phone") {
    phone = field(data.phone, "phone number", 30, true);
    if (!/^[+0-9][0-9\s().-]{5,28}$/.test(phone)) {
      throw Object.assign(new Error("Please check the phone number."), { statusCode: 400 });
    }
  } else if (contactMethod === "email") {
    email = field(data.email, "email address", 254, true);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw Object.assign(new Error("Please check the email address."), { statusCode: 400 });
    }
  } else if (contactMethod !== "none") {
    throw Object.assign(new Error("Please choose phone, email, or no reply."), { statusCode: 400 });
  }

  return {
    guardianName,
    gradeOfInterest,
    contactMethod,
    phone: phone || null,
    email: email || null,
    message,
    submittedAt: new Date(),
    source: "admissions-page",
  };
}

function rateLimited(request) {
  const key = request.socket.remoteAddress || "local";
  const now = Date.now();
  const previous = requestCounts.get(key);
  if (!previous || now - previous.started > 15 * 60 * 1000) {
    requestCounts.set(key, { started: now, count: 1 });
    return false;
  }
  previous.count += 1;
  return previous.count > 8;
}

async function admissionsCollection() {
  if (!mongoClientPromise) {
    mongoClientPromise = (async () => {
      const { MongoClient } = require("mongodb");
      const client = new MongoClient(mongoUri, {
        maxPoolSize: 3,
        serverSelectionTimeoutMS: 3000,
      });
      await client.connect();
      return client;
    })().catch((error) => {
      mongoClientPromise = null;
      throw error;
    });
  }
  const client = await mongoClientPromise;
  return client.db(databaseName).collection("admissionsEnquiries");
}

async function admissionsApi(request, response) {
  const origin = request.headers.origin || "";
  const hosts = new Set(["127.0.0.1:" + port, "localhost:" + port]);
  if (origin && !allowedOrigins.has(origin)) {
    json(response, 403, { message: "This local page is not allowed to submit enquiries." });
    return;
  }
  if (!hosts.has(request.headers.host || "")) {
    json(response, 403, { message: "This local service only accepts requests from this computer." });
    return;
  }

  const cors = origin ? corsHeaders(origin) : {};
  if (request.method === "OPTIONS") {
    response.writeHead(204, cors);
    response.end();
    return;
  }
  if (request.method !== "POST") {
    json(response, 405, { message: "Use the enquiry form to submit a note." }, { Allow: "POST, OPTIONS", ...cors });
    return;
  }
  if (rateLimited(request)) {
    json(response, 429, { message: "Please wait a little before sending another enquiry." }, cors);
    return;
  }
  if (!String(request.headers["content-type"] || "").toLowerCase().startsWith("application/json")) {
    json(response, 415, { message: "The enquiry form sent an unsupported format." }, cors);
    return;
  }

  try {
    const submission = validate(await readJson(request));
    if (!submission) {
      json(response, 202, { saved: false }, cors);
      return;
    }
    const collection = await admissionsCollection();
    await collection.insertOne(submission);
    json(response, 201, { saved: true }, cors);
  } catch (error) {
    const status = error.statusCode || 503;
    const message = status < 500
      ? error.message
      : "We couldn't record your enquiry just now. Please use the phone or email details on this page.";
    json(response, status, { message }, cors);
  }
}

const server = http.createServer(async (request, response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, "http://" + host + ":" + port).pathname); }
  catch {
    response.writeHead(400);
    response.end("Invalid request path");
    return;
  }

  if (pathname === "/api/admissions") {
    await admissionsApi(request, response);
    return;
  }
  if (pathname.toLowerCase() === "/bomis.zip") {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end("Method not allowed");
    return;
  }
  if (pathname.startsWith("/api/")) {
    json(response, 404, { message: "Not found" });
    return;
  }
  if (pathname === "/") pathname = "/pages/";

  const filePath = path.resolve(projectRoot, "." + pathname);
  const relativePath = path.relative(projectRoot, filePath);
  if (relativePath === ".." || relativePath.startsWith(".." + path.sep) || path.isAbsolute(relativePath)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    let resolvedPath = filePath;
    let info = await fs.stat(resolvedPath);
    if (info.isDirectory()) {
      resolvedPath = path.join(resolvedPath, "index.html");
      info = await fs.stat(resolvedPath);
    }

    const extension = path.extname(resolvedPath).toLowerCase();
    const headers = {
      "Cache-Control": "no-store",
      "Content-Type": contentTypes[extension] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    };
    const videoExtensions = new Set([".mp4", ".ogg", ".webm"]);

    if (videoExtensions.has(extension)) {
      headers["Accept-Ranges"] = "bytes";
      if (request.method === "HEAD") {
        response.writeHead(200, { ...headers, "Content-Length": info.size });
        response.end();
        return;
      }

      const range = request.headers.range;
      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        let start;
        let end;
        if (!match || (!match[1] && !match[2])) {
          response.writeHead(416, { ...headers, "Content-Range": "bytes */" + info.size });
          response.end();
          return;
        }
        if (!match[1]) {
          const suffixLength = Number(match[2]);
          start = Math.max(info.size - suffixLength, 0);
          end = info.size - 1;
        } else {
          start = Number(match[1]);
          end = match[2] ? Math.min(Number(match[2]), info.size - 1) : info.size - 1;
        }
        if (info.size === 0 || start > end || start >= info.size || !Number.isSafeInteger(start) || !Number.isSafeInteger(end)) {
          response.writeHead(416, { ...headers, "Content-Range": "bytes */" + info.size });
          response.end();
          return;
        }

        response.writeHead(206, {
          ...headers,
          "Content-Length": end - start + 1,
          "Content-Range": "bytes " + start + "-" + end + "/" + info.size,
        });
        fsStream.createReadStream(resolvedPath, { start, end }).pipe(response);
        return;
      }

      response.writeHead(200, { ...headers, "Content-Length": info.size });
      fsStream.createReadStream(resolvedPath).pipe(response);
      return;
    }

    const body = await fs.readFile(resolvedPath);
    response.writeHead(200, { ...headers, "Content-Length": body.length });
    response.end(request.method === "HEAD" ? undefined : body);
  } catch (error) {
    const status = error.code === "ENOENT" || error.code === "ENOTDIR" ? 404 : 500;
    if (status === 404) {
      try {
        const pagePath = path.join(projectRoot, "Root files", "404.html");
        const page = (await fs.readFile(pagePath, "utf8")).replace("<head>", "<head>\n  <base href=\"/\">");
        response.writeHead(404, {
          "Cache-Control": "no-store",
          "Content-Type": "text/html; charset=utf-8",
          "X-Content-Type-Options": "nosniff",
        });
        response.end(request.method === "HEAD" ? undefined : page);
        return;
      } catch {
        response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        response.end(request.method === "HEAD" ? undefined : "Not found");
        return;
      }
    }
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(request.method === "HEAD" ? undefined : "Unable to read the requested file");
  }
});

server.on("error", (error) => {
  console.error("BOMIS local service failed: " + error.message);
  process.exitCode = 1;
});
server.listen(port, host, () => {
  console.log("BOMIS local service listening at http://" + host + ":" + port);
});

