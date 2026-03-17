import express from "express";
import http from "http";
import { WebSocketServer } from "ws";
import dotenv from "dotenv";
import fs from "fs";
import cors from "cors";
import { runCrawler } from "./crawlerAgent.js";
import { generateTestCode, fixTestCode } from "./codeAgent.js";

import { callMcpTool } from "./mcp/server.js";

dotenv.config();

//  Create Express app
const app = express();

// Middlewares
app.use(cors({
  origin: "*", // You can restrict to frontend URL if needed
}));
app.use(express.json());

// Create HTTP server
const server = http.createServer(app);

// WebSocket server
const wss = new WebSocketServer({ server, path: "/logs" });

let clients = [];

wss.on("connection", (ws) => {
  clients.push(ws);

  ws.on("close", () => {
    clients = clients.filter((c) => c !== ws);
  });
});

// Helper to send logs to frontend
function sendWS(data) {
  clients.forEach((c) => {
    if (c.readyState === 1) {
      c.send(JSON.stringify(data));
    }
  });
}

app.post("/run-tests", async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  res.json({ message: "Execution started" });

  try {
    // -----------------------------
    // PLANNER
    // -----------------------------
    sendWS({ agent: "planner", type: "status", message: "RUNNING" });

    const plan = await runCrawler(url, sendWS);

    fs.mkdirSync("./artifacts", { recursive: true });
    fs.writeFileSync("./artifacts/test-plan.md", plan);

    sendWS({ agent: "planner", type: "code", message: plan });
    sendWS({ agent: "planner", type: "status", message: "DONE" });

    // -----------------------------
    // GENERATOR
    // -----------------------------
    sendWS({ agent: "generator", type: "status", message: "RUNNING" });

    const code = await generateTestCode(plan, url);

    fs.mkdirSync("./tests", { recursive: true });
    fs.writeFileSync("./tests/generated.spec.js", code);

    sendWS({ agent: "generator", type: "code", message: code });
    sendWS({ agent: "generator", type: "status", message: "DONE" });

    

// -----------------------------
// EXECUTION / HEALER
// -----------------------------
sendWS({ agent: "healer", type: "status", message: "RUNNING" });

// Run tests
const result = await callMcpTool("run_playwright_test", { specFile: "tests/generated.spec.js" });
console.log("MCP result raw:", result);
// Retry failing tests
for (let failedTestId of result.failedTests) {
  const brokenCode = fs.readFileSync("./tests/generated.spec.js", "utf-8");

  const failedTestRegex = new RegExp(
    `test\\([\\s\\S]*?${failedTestId}[\\s\\S]*?\\}\\);`,
    "g"
  );

  const failedBlock = brokenCode.match(failedTestRegex)?.[0];
  if (!failedBlock) continue;

  const fixedBlock = await fixTestCode(failedBlock, result.error);
  const fixedCode = brokenCode.replace(failedBlock, fixedBlock);
  fs.writeFileSync("./tests/generated.spec.js", fixedCode);
  sendWS({ agent: "healer", type: "code", message: fixedCode });

  // Re-run after fix
  result = await callMcpTool("run_playwright_test", { specFile: "tests/generated.spec.js" });
}

// Compute final summary
const summary = {
  total:
    (result.passedTests?.length || 0) +
    (result.failedTests?.length || 0) +
    (result.skippedTests?.length || 0),
  passed: result.passedTests?.length || 0,
  failed: result.failedTests?.length || 0,
  skipped: result.skippedTests?.length || 0,
}

// Send healer DONE first
sendWS({ agent: "healer", type: "status", message: "DONE" });
// Send summary last
console.log("Final result to send:", result);
sendWS({ type: "summary", data: summary });


  } catch (err) {
    console.error(err);
    sendWS({ agent: "planner", type: "error", message: err.message });
  }
});


//Start Server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
