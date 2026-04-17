import type { ProjectFile, RuntimeTarget } from "@/lib/domain/types";

export type TemplateDefinition = {
    id: string;
    name: string;
    description: string;
    runtimeTarget: RuntimeTarget;
    tags: string[];
    files: Omit<ProjectFile, 'id'>[]; // IDs generated on creation
};

export const TEMPLATES: Record<string, TemplateDefinition> = {
    "minibuilder": {
        id: "minibuilder",
        name: "MiniBuilder",
        description: "Minimal AI project builder with plain HTML/CSS/JS.",
        runtimeTarget: "plain-preview",
        tags: ["vanilla", "beginner", "fast"],
        files: [
            {
                name: "index.html",
                path: "index.html",
                content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MiniBuilder App</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <div id="root"></div>
    <script src="main.js"></script>
</body>
</html>`,
                language: "html",
                parentId: null
            },
            {
                name: "styles.css",
                path: "styles.css",
                content: `:root {
  --bg: #09090b;
  --surface: #18181b;
  --primary: #6366f1;
  --primary-hover: #4f46e5;
  --text: #f4f4f5;
  --text-muted: #a1a1aa;
  --border: #27272a;
}

body {
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  margin: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}

.container {
  width: 100%;
  max-width: 450px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 1.5rem;
  padding: 2rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
}

h1 { margin: 0 0 0.5rem 0; font-size: 1.5rem; }
p { color: var(--text-muted); font-size: 0.875rem; margin-bottom: 2rem; }

.input-group { margin-bottom: 1.5rem; }
label { display: block; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 0.5rem; letter-spacing: 0.05em; }

textarea {
  width: 100%;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 0.75rem;
  padding: 0.75rem;
  color: white;
  font-size: 0.875rem;
  resize: none;
  height: 80px;
  outline: none;
  box-sizing: border-box;
}

textarea:focus { border-color: var(--primary); }

button {
  width: 100%;
  background: var(--primary);
  color: white;
  border: none;
  padding: 0.75rem;
  border-radius: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

button:hover { background: var(--primary-hover); }
button:disabled { opacity: 0.5; cursor: not-allowed; }

.output {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border);
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.feature-tag {
  display: inline-block;
  background: var(--primary);
  color: white;
  padding: 0.25rem 0.6rem;
  border-radius: 100px;
  font-size: 0.7rem;
  font-weight: 700;
  margin-right: 0.5rem;
  margin-bottom: 0.5rem;
}

.deploy-section {
  margin-top: 2rem;
  background: #000;
  padding: 1rem;
  border-radius: 0.75rem;
  border: 1px dashed var(--border);
}

.status { font-size: 0.75rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.5rem; }
.status-indicator { width: 6px; height: 6px; border-radius: 50%; background: #71717a; }`,
                language: "css",
                parentId: null
            },
            {
                name: "main.js",
                path: "main.js",
                content: `const state = {
    generations: 0,
    maxGenerations: 5,
    isGenerating: false,
    appData: null
};

function render() {
    const root = document.getElementById('root');
    root.innerHTML = \`
        <div class="container">
            <h1>MiniBuilder</h1>
            <p>Generate small app ideas in seconds.</p>

            <div class="input-group">
                <label>What's your idea?</label>
                <textarea id="ideaInput" placeholder="e.g. A crypto dashboard for coffee lovers..." \${state.generations >= state.maxGenerations ? 'disabled' : ''}></textarea>
            </div>

            <button id="genBtn" \${state.generations >= state.maxGenerations || state.isGenerating ? 'disabled' : ''}>
                \${state.isGenerating ? 'Generating...' : 'Generate App Concept'}
            </button>

            \${state.generations >= state.maxGenerations ? \`
                <div style="margin-top: 1rem; color: #fbbf24; font-size: 0.75rem; text-align: center; border: 1px solid #fbbf24; padding: 0.5rem; border-radius: 0.5rem;">
                    Free limit reached (5/5). Upgrade to Sentinel Pro for unlimited ideas.
                </div>
            \` : ''}

            \${state.appData ? \`
                <div class="output">
                    <h3 style="margin: 0 0 0.5rem 0">\${state.appData.name}</h3>
                    <p style="margin-bottom: 1rem">\${state.appData.desc}</p>
                    <div>
                        \${state.appData.features.map(f => \`<span class="feature-tag">\${f}</span>\`).join('')}
                    </div>

                    <div class="deploy-section">
                        <div class="status">
                            <span class="status-indicator"></span> Deploy not connected
                        </div>
                        <button style="margin-top: 0.75rem; background: transparent; border: 1px solid var(--border); font-size: 0.75rem;">Connect Deploy</button>
                    </div>
                </div>
            \` : ''}
        </div>
    \`;

    document.getElementById('genBtn')?.addEventListener('click', handleGenerate);
}

function handleGenerate() {
    const input = document.getElementById('ideaInput').value.trim();
    if (!input) return;

    state.isGenerating = true;
    render();

    // 1 second loading state as per spec
    setTimeout(() => {
        state.generations++;
        state.isGenerating = false;
        state.appData = {
            name: input.split(' ')[0] + "App",
            desc: "This is a concept for: " + input,
            features: ["Custom Dashboard", "Real-time Stats", "Expert Mode"]
        };
        render();
    }, 1000);
}

render();`,
                language: "javascript",
                parentId: null
            }
        ]
    },
    "saas-landing": {
        id: "saas-landing",
        name: "SaaS Landing Page",
        description: "A modern marketing landing page with pricing plans. Perfect for SaaS apps.",
        runtimeTarget: "plain-preview",
        tags: ["marketing", "landing", "pricing"],
        files: [
             { name: "index.html", path: "index.html", content: `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>SaaS Product</title>\n<link rel="stylesheet" href="styles.css">\n</head>\n<body>\n    <div class="hero">\n        <h1>Build faster.</h1>\n        <p>The ultimate tool for developers.</p>\n    </div>\n    <div class="pricing">\n        <h2>Pricing</h2>\n        <div class="cards">\n            <div class="card">Basic - $9/mo</div>\n            <div class="card">Pro Plan - $29/mo</div>\n        </div>\n    </div>\n    <script src="main.js"></script>\n</body>\n</html>`, language: "html", parentId: null },
             { name: "styles.css", path: "styles.css", content: `body { font-family: system-ui; margin: 0; background: #fafafa; color: #111; }\n.hero { text-align: center; padding: 4rem 1rem; }\n.pricing { padding: 2rem; max-width: 800px; margin: 0 auto; text-align: center; }\n.cards { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }\n.card { padding: 2rem; border: 1px solid #ddd; background: white; border-radius: 8px; flex: 1; min-width: 200px; }`, language: "css", parentId: null },
             { name: "main.js", path: "main.js", content: `console.log("Landing page loaded.");`, language: "javascript", parentId: null }
        ]
    },
    "portfolio": {
        id: "portfolio",
        name: "Developer Portfolio",
        description: "A clean, responsive grid layout for showcasing your work.",
        runtimeTarget: "plain-preview",
        tags: ["portfolio", "resume", "personal"],
        files: [
             { name: "index.html", path: "index.html", content: `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>My Portfolio</title>\n<link rel="stylesheet" href="styles.css">\n</head>\n<body>\n    <header><h1>John Doe</h1><p>Frontend Developer</p></header>\n    <main class="grid">\n        <article class="project"><h3>Project 1</h3></article>\n        <article class="project"><h3>Project 2</h3></article>\n        <article class="project"><h3>Project 3</h3></article>\n    </main>\n    <script src="main.js"></script>\n</body>\n</html>`, language: "html", parentId: null },
             { name: "styles.css", path: "styles.css", content: `body { font-family: system-ui; margin: 0; background: #111; color: #eee; }\nheader { padding: 2rem; text-align: center; border-bottom: 1px solid #333; }\n.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1rem; padding: 2rem; }\n.project { background: #222; padding: 2rem; border-radius: 8px; text-align: center; }`, language: "css", parentId: null },
             { name: "main.js", path: "main.js", content: `console.log("Portfolio loaded.");`, language: "javascript", parentId: null }
        ]
    },
    "micro-crm": {
        id: "micro-crm",
        name: "Micro CRM",
        description: "A vanilla JS lead management tool with interactive add/list state.",
        runtimeTarget: "plain-preview",
        tags: ["app", "crm", "interactive"],
        files: [
             { name: "index.html", path: "index.html", content: `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>Micro CRM</title>\n<link rel="stylesheet" href="styles.css">\n</head>\n<body>\n    <div class="app">\n        <h1>Micro CRM</h1>\n        <form id="leadForm">\n            <input type="text" id="leadName" placeholder="Lead Name" required>\n            <button type="submit">Add Lead</button>\n        </form>\n        <ul id="leadList"></ul>\n    </div>\n    <script src="main.js"></script>\n</body>\n</html>`, language: "html", parentId: null },
             { name: "styles.css", path: "styles.css", content: `body { font-family: system-ui; margin: 0; padding: 2rem; background: #f4f4f5; }\n.app { max-width: 400px; margin: 0 auto; background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); }\ninput { width: 100%; padding: 0.5rem; margin-bottom: 1rem; box-sizing: border-box; }\nbutton { width: 100%; padding: 0.5rem; background: #6366f1; color: white; border: none; border-radius: 4px; cursor: pointer; }\nbutton:hover { background: #4f46e5; }\nul { list-style: none; padding: 0; margin-top: 2rem; }\nli { padding: 0.75rem; border-bottom: 1px solid #eee; }`, language: "css", parentId: null },
             { name: "main.js", path: "main.js", content: `const leads = [];\nconst form = document.getElementById('leadForm');\nconst list = document.getElementById('leadList');\nform.addEventListener('submit', (e) => {\n    e.preventDefault();\n    const name = document.getElementById('leadName').value;\n    leads.push(name);\n    document.getElementById('leadName').value = '';\n    render();\n});\nfunction render() {\n    list.innerHTML = leads.map(l => \`<li>\${l}</li>\`).join('');\n}`, language: "javascript", parentId: null }
        ]
    },
    "booking-lite": {
        id: "booking-lite",
        name: "Booking Lite",
        description: "A lightweight scheduling form interface.",
        runtimeTarget: "plain-preview",
        tags: ["booking", "scheduling", "interactive"],
        files: [
             { name: "index.html", path: "index.html", content: `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>Booking Lite</title>\n<link rel="stylesheet" href="styles.css">\n</head>\n<body>\n    <div class="calendar">\n        <h2>Select a time slot</h2>\n        <div class="slots" id="slots"></div>\n        <p id="status"></p>\n    </div>\n    <script src="main.js"></script>\n</body>\n</html>`, language: "html", parentId: null },
             { name: "styles.css", path: "styles.css", content: `body { font-family: system-ui; background: #09090b; color: white; display: flex; justify-content: center; padding-top: 4rem; margin: 0; }\n.calendar { background: #18181b; padding: 2rem; border-radius: 12px; border: 1px solid #27272a; width: 300px; text-align: center; }\n.slots { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-bottom: 1.5rem; }\n.slot { padding: 0.5rem; background: #27272a; border-radius: 6px; cursor: pointer; transition: 0.2s; }\n.slot:hover { background: #3f3f46; }\n.slot.selected { background: #6366f1; color: white; }`, language: "css", parentId: null },
             { name: "main.js", path: "main.js", content: `const slots = ['09:00 AM', '10:00 AM', '01:00 PM', '03:00 PM'];\nconst container = document.getElementById('slots');\nconst status = document.getElementById('status');\nlet selected = null;\n\nfunction render() {\n    container.innerHTML = slots.map(time => \n        \`<div class="slot \${selected === time ? 'selected' : ''}" onclick="select('\${time}')">\${time}</div>\`\n    ).join('');\n    status.textContent = selected ? \`Meeting requested for \${selected}\` : '';\n}\n\nwindow.select = (time) => {\n    selected = time;\n    render();\n};\n\nrender();`, language: "javascript", parentId: null }
        ]
    }
};
