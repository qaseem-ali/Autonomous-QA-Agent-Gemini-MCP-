import { askGemini } from "./geminiClient.js";

/**
 * Remove markdown backticks if Gemini returns code in ```javascript ... ``` format
 */
function cleanGeminiCode(rawCode) {
  return rawCode
    .replace(/^```(?:javascript)?\s*/, "")  // Remove starting ``` or ```javascript
    .replace(/```$/, "")                    // Remove ending ```
    .trim();                                // Remove extra whitespace
}

export async function generateTestCode(plan, url) {
  const prompt = `
You are a Playwright test generator.

Base URL: ${url}

Test Plan:
${plan}

Generate a single Playwright test file using @playwright/test.
Return ONLY JavaScript code, do NOT include markdown backticks.
`;

  const rawCode = await askGemini(prompt);
  return cleanGeminiCode(rawCode);
}

export async function fixTestCode(code, error) {
  const prompt = `
The following Playwright test failed.

Error:
${error}

Original Code:
${code}

The following Playwright test failed. Only fix the failing test code.
Do NOT rewrite the entire file. Return ONLY the corrected JavaScript, do NOT include markdown backticks.
`;

  const rawFixed = await askGemini(prompt);
  return cleanGeminiCode(rawFixed);
}
