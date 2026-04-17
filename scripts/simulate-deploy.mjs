/**
 * Lightweight Hook Script 
 * Helps staging manual verification by blasting a mocked deployment payload to the backend to ensure connectivity logic exists without frontend clicking.
 */

const ENDPOINT = 'http://localhost:3000/api/deploy';
const STATUS_ENDPOINT = 'http://localhost:3000/api/deploy/status';
// We need an active user context token to talk to the staging backend.
const MOCK_TOKEN = process.env.TEST_AUTH_TOKEN || null;

const MOCK_PROJECT_PAYLOAD = {
    id: "smoke-" + Date.now().toString(),
    name: "Smoke Test Project",
    runtimeTarget: "plain-preview",
    deployProvider: "vercel",
    deployStatus: "not_connected",
    files: [
        { id: "html1", name: "index.html", path: "index.html", content: "<h1>Smoke Verification</h1>" }
    ],
    folders: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
};

async function runStagingSmoke() {
    if (!MOCK_TOKEN) {
        console.warn("⚠️ No TEST_AUTH_TOKEN specified. The API typically requires valid firebase auth (requireApiUser). Set it before running.");
        console.warn("This script is meant to just prove the URL schema exists for purely backend testing.");
    }

    console.log("🚀 Sentinel AI: Staging Verification Smoke Hook");
    console.log(`Sending mockup payload to ${ENDPOINT}\n`);

    try {
        const headers = { 'Content-Type': 'application/json' };
        if (MOCK_TOKEN) headers['Authorization'] = `Bearer ${MOCK_TOKEN}`;

        const req = await fetch(ENDPOINT, {
            method: 'POST',
            headers,
            body: JSON.stringify({ project: MOCK_PROJECT_PAYLOAD })
        });

        if (!req.ok) {
            const err = await req.text();
            throw new Error(`Deployment Rejected: HTTP ${req.status} - ${err}`);
        }

        const data = await req.json();
        console.log(`✅ Success! Honest Deployment ID issued: ${data.deploymentId}`);
        console.log(`Status returned: ${data.status}`);
        
        console.log("\nPolling for truth state...");
        const statusReq = await fetch(`${STATUS_ENDPOINT}?projectId=${MOCK_PROJECT_PAYLOAD.id}&deploymentId=${data.deploymentId}`, {
            headers
        });

        if (statusReq.ok) {
            const statusRecord = await statusReq.json();
            console.log(`✅ Persistence verified:`, statusRecord);
        }

    } catch (e) {
        console.error("❌ Staging Smoke script failed: ", e.message);
    }
}

runStagingSmoke();
