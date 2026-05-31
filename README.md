# 🚀 AetherAgent Console

### The testing UI that every AI Agent developer needs.

![Built with React](https://img.shields.io/badge/React-19-blue?logo=react)
![Vite](https://img.shields.io/badge/Vite-8-purple?logo=vite)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue?logo=typescript)

---

## 😩 The Problem

If you're building AI agents with FastAPI (LangGraph, CrewAI, AutoGen, or custom pipelines), you already know the pain:

- **Repeatedly typing Thread IDs** just to test a single conversation flow
- **No UI** — you're stuck with Swagger docs, `curl`, or Postman for every single request
- **Guessing if the server is alive** — constantly switching tabs to check terminal logs
- **Can't see the pipeline** — no idea which agent step failed or what the raw JSON looks like
- **CORS nightmares** — the browser blocks everything and you don't know why
- **Payload headaches** — every framework expects a different JSON schema and you keep editing `curl` commands

You spend more time **debugging the testing setup** than actually building your agent.

---

## ✅ The Solution

**AetherAgent Console** — a single, clean, browser-based UI that connects to **any FastAPI agent endpoint** and handles everything for you.

---

## ✨ What It Does

| Feature | How It Helps |
| :--- | :--- |
| 🟢 **Real-Time Health Monitor** | Auto-pings your server every 10s — Green (online), Amber (slow), Red (offline). No more guessing. |
| 🧵 **Thread Manager** | Create, switch, rename threads in one click. All saved to browser storage. Never type a thread ID again. |
| 💬 **Chat Interface** | Send messages to your agent and see responses instantly — like ChatGPT but for YOUR backend. |
| 🔍 **Inspect API Logs** | Click any agent response to see the exact raw JSON your FastAPI returned. Every field, every token count. |
| 🛠️ **Custom Payload Editor** | Edit the JSON request body template to match your schema. Uses `{{message}}` and `{{thread_id}}` placeholders. |
| 📊 **Pipeline Visualizer** | Animated stepper showing agent execution stages: Planning → Tool Calls → Formulate → Response. |
| 📋 **Transaction Ledger** | Timestamped log of every request with status codes, latency, and endpoint paths. |
| 🔑 **Custom HTTP Headers** | Add `Authorization: Bearer <token>` or any custom headers your API requires. |
| 🚫 **Smart CORS Diagnostics** | When CORS fails, the chat shows the **exact Python fix** to paste into your FastAPI app. |
| 🌐 **Works With Any Host** | Localhost, AWS, Azure, Render, Railway — just paste the URL. |

---

## 🔌 Two Ways To Use

### 🌐 Option 1 — Hosted Version (for remote backends)

**Live App → [https://agent-tester-ui.vercel.app](https://agent-tester-ui.vercel.app)**

Use this when your FastAPI agent is deployed on a **remote server** (AWS, Azure, Render, Railway, etc.).

Just open the link → paste your backend URL → start testing. That's it.

> ✅ Works with: `https://my-agent.onrender.com`, `https://my-api.azurewebsites.net`, etc.
>
> ❌ Does NOT work with: `http://localhost:8000` (browsers block HTTP requests from HTTPS pages)

---

### 💻 Option 2 — Run Locally (for localhost backends)

Use this when your FastAPI agent is running on **your machine** (`localhost`).

```bash
git clone https://github.com/mks19992019-sudo/agent-tester-ui.git
cd agent-tester-ui
npm install
npm run dev
```

Open `http://localhost:5173` → connect to `http://localhost:8000` → done.

> ✅ Works with: `http://localhost:8000`, `http://127.0.0.1:5000`, and also remote URLs
>
> 💡 This is the best option during development — test local AND remote backends from one place.

---

### Why two options?

| Scenario | Use |
| :--- | :--- |
| Backend on **localhost** (during development) | **Run locally** (`npm run dev`) |
| Backend on **Render / AWS / Azure** (deployed) | **Hosted version** (Vercel link) |
| Want to test **both local + remote** | **Run locally** — it connects to everything |

---

## ⚙️ FastAPI CORS Setup (Required)

Your FastAPI server must allow cross-origin requests. Add this after `app = FastAPI()`:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Without this, the browser blocks all requests and you'll see a CORS error.

---

## 🧪 Mock Server for Testing

A mock FastAPI server is included (`mock_server.py`) to try the UI without your own backend:

```bash
pip install fastapi uvicorn pydantic
python mock_server.py
```

Try messages like `hello`, `tools`, `code`, or `error` to see different agent behaviors.

---

## 🛠️ Tech Stack

- **React 19** + TypeScript (strict)
- **Vite 8** — blazing fast builds
- **Vanilla CSS** — glassmorphism, dark mode, micro-animations
- **Lucide Icons** + custom SVGs
- **Zero backend** — everything runs in the browser, connects to YOUR FastAPI

---

## 🤝 Built By

**Mohit Kumar Suman**

[![GitHub](https://img.shields.io/badge/GitHub-mks19992019--sudo-181717?logo=github&style=for-the-badge)](https://github.com/mks19992019-sudo)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Mohit_Kumar_Suman-0A66C2?logo=linkedin&style=for-the-badge)](https://www.linkedin.com/in/mohit-kumar-suman-4ab261346/)

---

## 📄 License

MIT — use it, modify it, ship it.
