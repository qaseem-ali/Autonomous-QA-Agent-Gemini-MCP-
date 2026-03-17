# 🤖 Autonomous QA Agent

An AI-powered autonomous testing system that leverages Gemini and Playwright to intelligently generate, execute, and validate test cases using a modular MCP (Model Context Protocol) architecture.

---

## 🚀 Key Features

- 🧠 AI-driven test case generation using Gemini
- 🏗️ MCP-based architecture (Planner, Controller, Executor, Validator)
- 🎭 End-to-end automation with Playwright (UI + API)
- 📊 Custom HTML dashboard for test reporting
- 🔍 Intelligent validation (UI, API, and chatbot/LLM responses)
- 📸 Screenshot capture and execution logs
- 📄 Exportable reports (HTML + PDF)

---

## 🧠 Architecture Overview (MCP)

This system is designed using a modular MCP-based architecture:

- **Planner (AI Layer)**  
  Uses Gemini to analyze input and generate dynamic test scenarios

- **Controller**  
  Orchestrates the overall test execution flow

- **Executor**  
  Executes test cases using Playwright automation

- **Validator**  
  Validates results including UI, API responses, and AI outputs

---

## 🔄 Execution Flow


User Input → Gemini (Planner)
→ Test Steps Generated
→ Playwright Execution
→ Result Collection
→ Validation Layer
→ Dashboard Report


---

## 🛠️ Tech Stack

- Playwright (Automation)
- Node.js (Backend)
- Gemini API (AI Integration)
- HTML/CSS/JS (Dashboard)
- JSON (Data Handling)

---

## 📸 Dashboard Preview

![Dashboard](frontend/AI%20Test%20Automation%20Dashboard.pdf)

---

## 📄 Sample Report

[Download Report](testresults/last-run.json)

---

## ⚙️ Setup & Run

```bash
# Install dependencies
npm install

# Run server
node backend/server.js

# Execute tests
npx playwright test