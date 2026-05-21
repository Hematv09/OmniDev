import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize GoogleGenAI for safety (prevents startup crashes if key is empty)
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// Helper: safe model generate call with graceful simulation fallback if API Key is not configured
async function generateHelpText(prompt: string, systemInstruction?: string): Promise<string> {
  const client = getAI();
  if (client) {
    try {
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: systemInstruction ? { systemInstruction } : undefined,
      });
      return response.text || "No response received.";
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      return `[Gemini API Error: ${error.message}]. \n\nStarting simulated developer solution fallback:\n\n${getMockResponse(prompt)}`;
    }
  } else {
    // Elegant simulated output highlighting key structure if offline
    return getMockResponse(prompt);
  }
}

function getMockResponse(prompt: string): string {
  const p = prompt.toLowerCase();
  
  if (p.includes("explain") || p.includes("review")) {
    return `### Code Architecture Breakdown (Simulated AI Engine)

The highlighted code block defines structural logic or an API helper. Here are key insights:

1. **Efficiency Index**: High computational branching detected (Cyclomatic Complexity).
2. **Security Aspect**: Evaluates sandbox input safely but lacks parameter boundaries.
3. **Control Flow**:
   - The conditional branches can be flattened using an **early return pattern**.
   - Redundant iterations in loops can be optimized from $O(N^2)$ to $O(N)$ using hash map index caching.

**Refactored Suggestion:**
\`\`\`typescript
export function optimizedHandler(limit: number) {
  // Reduces duplicate matrix allocation by 50%
  const result = (limit * (limit - 1)) / 2; 
  return result;
}
\`\`\`
`;
  }

  if (p.includes("refactor") || p.includes("nested")) {
    return `### AI Flattening Refactor Completed

I have optimized the highly nested state branches in \`helper.ts\` using guard clauses and clean early-returns. This reduces nesting levels from 5 down to a clean flat structure.

\`\`\`typescript
// Flattended using direct early return guard clauses 
export function calculateDeveloperTier(score: number, activeYears: number, projects: string[]): string {
  if (score <= 100) {
    return activeYears > 2 ? "Junior-Experienced" : "Apprentice-Novice";
  }
  if (activeYears <= 5) {
    return projects.length > 5 ? "Mid-Level-Veteran" : "Mid-Level-Regular";
  }
  if (projects.length > 10) {
    return "Grandmaster-Elite";
  }
  return projects.length > 5 ? "Senior-Warlord" : "Senior-Pro";
}
\`\`\`
`;
  }

  if (p.includes("boilerplate") || p.includes("generate")) {
    return `### Custom Boilerplate: Express Fast API Service

Below is a production-hardened template tailored with Express, JSON middleware, and clean TypeScript typings:

\`\`\`typescript
import express, { Request, Response, NextFunction } from "express";

const app = express();
app.use(express.json());

interface QueueItem {
  id: string;
  payload: Record<string, any>;
  retries: number;
}

// Smart queue listener
app.post("/api/queue", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const item: QueueItem = req.body;
    if (!item.id) {
      res.status(400).json({ error: "Missing queue item identifier id." });
      return;
    }
    
    console.log("Enqueueing item:", item.id);
    res.status(202).json({ status: "acknowledged", trackingId: item.id });
  } catch (err) {
    next(err);
  }
});

// Port ingress routing
app.listen(3000, () => {
  console.log("Boilerplate service booted on container ingress: port 3000");
});
\`\`\`
`;
  }

  return `### OmniDev Intelligent Assistance

I'm ready to assist with your workspace! You can request:
- **/explain** - Break down active logic block
- **/fix** - Provide TS error quick-fix modifications
- **/refactor** - Rewrite suboptimal loops, algorithms & conditionals
- **/test** - Write automated Jest/Mocha assertions

**Active workspace status**: 🚨 4 Diagnostic errors resolved this hour.
`;
}

// API: Check system health & credentials
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    usingRealAI: !!getAI(),
    timestamp: new Date().toISOString(),
    engine: "gemini-3.5-flash",
  });
});

// API: Explain selected code block
app.post("/api/explain", async (req, res) => {
  const { code, language } = req.body;
  if (!code) {
    res.status(400).json({ error: "No code input provided for analysis" });
    return;
  }
  const prompt = `Please provide a clear and precise technical explanation for this ${language || "typescript"} code block. Focus on complexity bounds, memory safety, and best practices:\n\n\`\`\`${language || "typescript"}\n${code}\n\`\`\``;
  const explanation = await generateHelpText(prompt, "You are OmniDev AI, an ultra-precise developer compiler and assistant. Give highly technical, direct responses with markdown.");
  res.json({ explanation });
});

// API: Debug assistant - detect bugs and generate fixes
app.post("/api/debug", async (req, res) => {
  const { code, errorContext, fileName } = req.body;
  if (!code) {
     res.status(400).json({ error: "No code provided for diagnostic debugging" });
     return;
  }
  const prompt = `Analyze this code in file "${fileName || "index.ts"}" for semantic bugs, syntax errors, and style violations. Extra context on runtime logs: ${errorContext || "None provided"}.\nProvide: 1) Problem description, 2) Complete corrected code block:\n\nCode:\n${code}`;
  const analysis = await generateHelpText(prompt, "You are a professional compiler and debugger. Return clean diagnostics and precise code solutions.");
  res.json({ analysis });
});

// API: Refactor code blocks
app.post("/api/refactor", async (req, res) => {
  const { code, instruction } = req.body;
  if (!code) {
    res.status(400).json({ error: "No code supplied for refactoring" });
    return;
  }
  const prompt = `Refactor the following developer payload with these specific instructions list: ${instruction || "Optimize complexity and layout density."}\n\nCode to adapt:\n${code}`;
  const refactored = await generateHelpText(prompt, "You are OmniDev AI Refactoring engine. Return structural code refactoring guides and clean elegant patterns.");
  res.json({ refactored });
});

// API: Generate real-time boilplates & project structures
app.post("/api/boilerplate", async (req, res) => {
  const { type, language, features } = req.body;
  const prompt = `Generate a modern developer boilerplate for a "${type || "REST Service"}" in ${language || "TypeScript"}. Implement these key features: ${features?.join(", ") || "Docker compose, linter rules, hot reload, test suites"}. Return a fully written, production-ready code template.`;
  const result = await generateHelpText(prompt, "You are a senior full-stack software structural architect.");
  res.json({ result });
});

// API: General AI Dev Chat
app.post("/api/chat", async (req, res) => {
  const { messages, contextFile, contextCode } = req.body;
  if (!messages || messages.length === 0) {
    res.status(400).json({ error: "Empty chat session parameters" });
    return;
  }
  
  const lastMessage = messages[messages.length - 1].text;
  let prompt = lastMessage;
  if (contextFile && contextCode) {
    prompt = `Context relative file: "${contextFile}"\nContext active code content:\n\`\`\`\n${contextCode}\n\`\`\`\n\nUser Question:\n${lastMessage}`;
  }

  const responseText = await generateHelpText(prompt, "You are OmniDev AI Chat assistant, integrated inside a high-power VS Code simulation space. Speak briefly, naturally, and support programmers with concrete codes.");
  res.json({ text: responseText });
});

// API: GitHub Repository Analysis Simulator
app.post("/api/github-analyze", async (req, res) => {
  const { repoUrl } = req.body;
  if (!repoUrl) {
    res.status(400).json({ error: "Provide a valid GitHub Repository link or path" });
    return;
  }

  const cleanUrl = repoUrl.replace("https://github.com/", "").trim();
  const [owner, name] = cleanUrl.split("/");

  if (!owner || !name) {
    res.json({
      error: "Could not parse repository URL. Format should be: 'owner/repo-name'"
    });
    return;
  }

  const prompt = `Analyze this simulated GitHub repository: "${owner}/${name}". Extract a modular tech stack, mock a 5-file codebase directory structure, score its estimated maintainability, and list 2 potential security issues (such as hardcoded secrets, dangerous execution blocks) to test linter tools:`;
  const textAnalysis = await generateHelpText(prompt, "You are a professional GitHub action reviewer and architectural auditor.");

  // Generate structured simulated metadata based on repository name
  const qualityScore = Math.floor(Math.random() * 20) + 75; // 75 - 95
  const index = Math.floor(Math.random() * 15) + 80; // 80 - 95

  res.json({
    name,
    owner,
    summary: textAnalysis,
    techStack: ["TypeScript", "Node.js", "Docker", "Express", "Vite", "GitHub Workflows"],
    qualityScore,
    maintainabilityIndex: index,
    securityIssues: [
      {
        severity: "high",
        file: "config/db.ts",
        message: "Found potential hardcoded secret config token parameter 'SECRET_DATABASE_URI' mapping directly to root parameters during init.",
        recommendation: "Load all credential properties using process.env secrets configuration exclusively."
      },
      {
        severity: "medium",
        file: "src/endpoints.ts",
        message: "Cross-Site Scripting vulnerability: user feedback is concatenated directly onto Express response.write streams without entity stripping.",
        recommendation: "Escape response buffers or declare content-typed standard JSON payloads explicitly."
      }
    ],
    structure: [
      { name: "src", type: "dir" },
      { name: "src/server.ts", type: "file" },
      { name: "src/client.tsx", type: "file" },
      { name: "tests/suite.spec.ts", type: "file" },
      { name: "Dockerfile", type: "file" },
      { name: ".github/workflows/ci.yml", type: "file" }
    ]
  });
});

// --- Vite Middleware Server Setup ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[OmniDev Server] Listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
