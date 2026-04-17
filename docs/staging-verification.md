# Sentinel AI: Staging Smoke Verification v1

This document outlines the official procedure to verify the "Truth Flow" in a staging environment. Sentinel AI ensures 100% honest deployments—no fake success states, no hidden local failures.

## 1. Environment Preparation

Before running the smoke verification, ensure the following `.env.local` variables are populated in your staging server layout:

```env
# AI Orchestration (Real)
GEMINI_API_KEY="AIzaSy..."

# Firebase Persistence (Real - Required for Truthful History)
FIREBASE_ADMIN_PROJECT_ID="your-gcp-project"
FIREBASE_ADMIN_CLIENT_EMAIL="firebase-adminsdk@your-gcp-project.iam.gserviceaccount.com"
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."

# Vercel Deployment (Real - Must be active)
VERCEL_API_TOKEN="vercel_token_..."
VERCEL_TEAM_ID="team_id_..." # Optional if scoped to team
```

### Real vs. Stubbed State
- **AI Orchestrator**: **REAL**. Hits the actual Gemini endpoint.
- **Sentinel Guard**: **REAL**. Analyzes payloads actively based on internal heuristics.
- **Provider Adapters / Vercel**: **REAL**. Uses actual authenticated `fetch` commands strictly hitting `api.vercel.com/v13/deployments`.
- **Persistence Layer**: **REAL**. Deployment history paths resolve directly to Cloud Firestore `users/{uid}/projects/{projectId}/deployments/{deploymentId}` using `firebase-admin`.

---

## 2. The Verification Flow

To confirm staging readiness, manual testers must execute this exact checklist:

### Phase A: Core Initialization
- [ ] 1. **Authentication**: Sign in. Ensure your user ID is tracked securely in the Firebase Auth session.
- [ ] 2. **Template Creation**: Start a new project from a built-in Template (e.g. *SaaS Landing*). Wait for hydration in the IDE view.

### Phase B: AI Orchestration & The Guard
- [ ] 3. **Prompt Execution**: Write a natural language request (e.g. "Create a pricing section"). Wait for the AI payload event stream to complete.
- [ ] 4. **Sentinel Guard**: Review the "AI Suggested Changes" overlay. Note any guard warnings (e.g. invalid imports or malicious path modifications).
- [ ] 5. **Preview Apply**: Accept the change. Verify that the iframe updates seamlessly showcasing the pricing section without breaking the application logic.

### Phase C: Honest Deployment Flow
- [ ] 6. **Initiate Deploy**: Click the Deploy button in the terminal/deploy footer. Notice it instantly switches to **Building**.
- [ ] 7. **Reject Duplicates**: Rapidly click Deploy again while building. The system *must* reject this operation stating "A deployment is already in progress".
- [ ] 8. **Automated Polling**: Do not click anything. Observe the background status poller running every ~5 seconds.
- [ ] 9. **Verify Truth**: Wait for the deployment to finish on Vercel. Sentinel AI should autonomously transition to **Live** and a clickable URL will appear. (If Vercel fails the build, it must truthfully show a red **Failed** state with the summarized Vercel build log).

### Phase D: Persistence Smoke Test
- [ ] 10. **State Survival**: Hard refresh the webpage (`Ctrl/Cmd + R`).
- [ ] 11. **History Binding**: Navigate to the deployment history overview in the panel. Verify that the previous deployment record exists dynamically with the correct timestamp, URL, and `uid`-scoped context.

---

## 3. Simulating Failures

It is critical the system reacts truthfully to failure states:
1. **Remove Vercel Token**: Temporarily remove `VERCEL_API_TOKEN` and restart the server.
2. **Attempt Deploy**: It should gracefully and cleanly fail with "Vercel provider not configured", immediately terminating the pending status. It must NOT crash the user session. 
3. **Check History**: Even failures must exist in the persistence ledger as failed deployment logs.

*Passes that satisfy these checks guarantee the Sentinel AI orchestration layer is formally production ready for broader release.*
