import { spawn } from "child_process";

export const runPlaywrightTool = {
  name: "run_playwright_test",
  description: "Execute Playwright test file and return structured results",
  inputSchema: {
    type: "object",
    properties: {
      specFile: { type: "string" }
    },
    required: ["specFile"]
  },

  async run({ specFile }) {
    return new Promise((resolve) => {
      const child = spawn(
        "npx",
        ["playwright", "test", specFile, "--reporter=json"],
        { shell: true }
      );

      let stdout = "";
      let stderr = "";

      child.stdout.on("data", (d) => (stdout += d.toString()));
      child.stderr.on("data", (d) => (stderr += d.toString()));

      child.on("close", () => {
        try {
          const parsed = JSON.parse(stdout);
          const stats = parsed[0]?.stats || {};
          const suites = parsed[0]?.suites || [];

          const failedTests = suites.flatMap(s =>
            s.tests.filter(t => t.status === "failed").map(t => t.title)
          );

          resolve({
            status: failedTests.length ? "failed" : "passed",
            total: stats.tests || 0,
            passed: stats.passes || 0,
            failed: stats.failures || 0,
            skipped: stats.skipped || 0,
            failedTests,
            error: stderr || null
          });
        } catch (err) {
          resolve({
            status: "failed",
            error: stdout + stderr
          });
        }
      });
    });
  }
};
