# OmniDev: Production-grade AI Developer Tooling Platform

OmniDev is a next-generation AI-powered development workspace and companion daemon. It integrates high-speed Language Server Protocol (LSP) modules, real-time static AST analysis, automated code actions, interactive code diagnostic engines, and deep GitHub audits.

---

## 🗺️ Architectural Topology

Here is the modular topology mapping the interactive React IDE workspace, Node/FastAPI controller gateways, and AI background servers.

```
       ┌────────────────────────────────────────────────────────┐
       │                 OmniDev UI Canvas (React)               │
       └───────────────────────────┬────────────────────────────┘
                                   │
                     HTTPS / JSON over Port 3000
                                   │
                                   ▼
       ┌────────────────────────────────────────────────────────┐
       │             LSP & Telemetry Agent (Node/Express)        │
       └───────────────────────────┬────────────────────────────┘
                                   │ [Proxies requests]
                     Secure Key / G-AI protocol
                                   │
                                   ▼
       ┌────────────────────────────────────────────────────────┐
       │            Google Gemini 3.5 LLM Engine                │
       └────────────────────────────────────────────────────────┘
```

---

## 📦 Workspace File Hierarchy

OmniDev is pre-configured with a structured layout supporting seamless local development and automated CI runs:

```
.
├── Dockerfile                   # Multi-stage optimized production assembly
├── docker-compose.yml           # Relational and memory sync configuration
├── package.json                 # Core bundle manifest
├── tsconfig.json                # TypeScript compiler properties
├── vite.config.ts               # SPA asset bundler
├── server.ts                    # Full-stack companion API middleware gateway
├── src/
│   ├── main.tsx                 # Client setup entrypoint
│   ├── App.tsx                  # Primary workspace viewport
│   ├── types.ts                 # Strongly typed shared interface declarations
│   ├── data.ts                  # Target diagnostic playground templates
│   └── components/
│       ├── DashboardAnalytics.tsx # Performance and heuristic trace viewer
│       ├── GithubDashboard.tsx    # Source auditing dashboard
│       └── ExtensionPlayground.tsx# VS Code extension simulator & registry
```

---

## 🔌 VS Code Extension Simulator Structure

To install and initialize the OmniDev daemon locally in your desktop VS Code editor, copy the following boilerplate structure to `~/.vscode/extensions/vscode-omnidev`:

```
└── vscode-omnidev/
    ├── package.json            # Extension metadata and system triggers
    ├── src/
    │   └── extension.ts        # Node activation hooks & LSP configuration
    └── README.md               # Quick-start manual
```

---

## 🛠️ Docker Deployment Instructions

Deploy the multi-container stack safely behind secure ingress proxies using standard compose engines:

```bash
# 1. Provide your live API access credential
export GEMINI_API_KEY="AIzaSy..."

# 2. Spin up standard PostgreSQL, Redis, and high performance app instances
docker-compose up --build -d

# 3. Confirm all containers are active
docker ps
```

---

## ⚙️ Automated Github Action CI/CD (`.github/workflows/ci.yml`)

Save this inside your target repository directory to trigger automated Type Checks, Linters, and container build steps on every push:

```yaml
name: OmniDev Continuous Ingress

on:
  push:
    branches: [ main, dev ]
  pull_request:
    branches: [ main ]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    
    - name: Use Node.js 20
      uses: actions/setup-node@v4
      with:
        node-version: 20
        cache: 'npm'
        
    - name: Install playground packages
      run: npm ci
      
    - name: Asset Compilation Build Check
      run: npm run build
      
    - name: Run Typings Linter
      run: npm run lint
```



<img width="1903" height="804" alt="{84E8F03D-26FE-440C-8AB6-E9BA24533CA8}" src="https://github.com/user-attachments/assets/58904c8c-0437-478d-a6ab-de8331c7082a" />  OUTPUT

