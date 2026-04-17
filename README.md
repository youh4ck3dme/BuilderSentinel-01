# 🛡️ Sentinel AI

**The Intelligent Build Commander.**

Sentinel AI is a professional, runtime-aware AI development platform built as a high-performance Progressive Web App (PWA). It transforms the way developers build, audit, and deploy applications by combining strict AI orchestration with real-time security auditing and honest deployment transparency.

[![CI Status](https://github.com/community/sentinel-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/community/sentinel-ai/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Stability: Release Candidate](https://img.shields.io/badge/Stability-Release_Candidate-blue.svg)](#)

---

## ✨ Key Capabilities

- **Runtime-Aware Generation**: Sentinel understands your target environment (Next.js, React, or Vanilla) and enforces strict compatibility rules.
- **🛡️ Sentinel Guard**: Integrated security and quality auditing that surfaces critical vulnerabilities before you apply AI changes.
- **Truth-First Deployment**: Real-time deployment orchestration with honest state reporting. No fake success states—if the provider doesn't confirm it, it's not live.
- **Live Preview Console**: A high-fidelity preview environment with an intercepted developer console streamed directly to your workspace.
- **Voice-Enabled Workflow**: Natural language interaction via OpenAI Realtime for hands-free code modifications.

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v20 or higher.
- **Firebase**: A Firebase project for hosting and persistence.
- **OpenAI/Gemini**: API Keys for AI orchestration.

### 2. Installation
```bash
git clone https://github.com/youh4ck3dme/BuilderSentinel-01.git
cd BuilderSentinel-01
npm install
```

### 3. Configuration
Copy the example environment file and fill in your keys:
```bash
cp .env.local.example .env.local
```

### 4. Development
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to start building.

---

## 🧪 Testing State of the Art

Sentinel AI maintains a rigorous test suite to ensure the "Truth Flow" remains intact.

- **Unit Tests**: Logic validation for parsers and state machines.
- **Integration Tests**: Verification of provider adapters and persistence layers.
- **E2E Tests**: Comprehensive browser-based scenarios using Playwright.

Run all checks:
```bash
npm run ci:check
```

### Staging Smoke Verification
Before promoting to production, Sentinel AI requires a strict human-in-the-loop staging verification using the real orchestrator and honest Vercel paths.
Please read the [Staging Verification Protocol](./docs/staging-verification.md) to understand exactly how to perform the mandated end-to-end Smoke verification.

---

## 📦 Deployment

Sentinel AI uses Firebase Hosting for rapid delivery.
```bash
npx firebase login
npx firebase deploy --only hosting
```

---

## 🛠️ Architecture Overview

- **Frontend**: Next.js 16 (App Router), React 19, Tailwind CSS.
- **State Management**: Zustand (Offline-first / IndexedDB persistence).
- **AI Engine**: Gemini & OpenAI (Streaming via SSE).
- **Auditing**: Sentinel Guard (Rule-based heuristics & AI scanning).

## 🛡️ Security

We take security seriously. Please refer to our [SECURITY.md](./SECURITY.md) for vulnerability reporting.

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for our workflow and standards.

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

*Note: Sentinel AI is currently a Release Candidate. It is stable for staging and team demo environments.*
