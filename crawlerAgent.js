import { chromium } from "playwright";

export async function runCrawler(url, sendWS) {
  sendWS({ agent: "planner", type: "log", message: "Launching browser..." });

  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(url);

  sendWS({ agent: "planner", type: "log", message: "Collecting links..." });

  const links = await page.$$eval("a", els =>
    els.map(e => e.innerText).filter(t => t.trim() !== "")
  );

  const buttons = await page.$$eval("button", els =>
    els.map(e => e.innerText).filter(t => t.trim() !== "")
  );

  const forms = await page.$$eval("form", els => els.length);

  await browser.close();

  const plan = `
# Test Plan

## URL
${url}

## Links
${links.slice(0, 5).join("\n")}

## Buttons
${buttons.slice(0, 5).join("\n")}

## Forms Count
${forms}

## Basic Scenarios
- Page loads successfully
- Links are clickable
- Buttons are visible
- Forms exist (if any)
`;

  return plan;
}
