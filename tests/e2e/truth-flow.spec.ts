import { test, expect, Page, Route } from '@playwright/test';

/**
 * Truth Flow E2E Test
 * 
 * Verifies the core Sentinel AI "Commander" flow:
 * Template Selection -> AI Prompt -> Guard Audit -> Honest Apply -> Truth Verification.
 */

test.describe('Sentinel AI: The Truth Flow', () => {
    
    test.beforeEach(async ({ page }: { page: Page }) => {
        // Intercept login/auth if necessary or go straight to home
        // For this project, the home page hydrates the default workspace
        await page.goto('/', { waitUntil: 'load' });
        
        // Disable animations for stability
        await page.addStyleTag({
            content: `*, *::before, *::after { transition: none !important; animation: none !important; }`
        });
    });

    test('Demo Scenario: Template to Applied Truth', async ({ page }: { page: Page }) => {
        // 1. Select Template
        // Open History tab to trigger template picker if not open
        await page.getByTestId('tab-history').click();
        await page.locator('button').filter({ hasText: /FolderPlus/i }).click(); // History template launcher
        
        const templateCard = page.getByRole('button', { name: /SaaS Landing/i });
        await expect(templateCard).toBeVisible();
        await templateCard.click();

        // 2. Verify Onboarding Focus
        // Template initialization should focus index.html
        const activeTab = page.locator('header').getByText('index.html');
        await expect(activeTab).toBeVisible({ timeout: 10000 });
        await expect(activeTab).toHaveClass(/text-indigo-400/);

        // 3. AI Orchestration Flow
        await page.getByTestId('tab-chat').click();
        const chatInput = page.getByTestId('chat-input');
        
        // Mock AI Response for "Add contact section"
        await page.route(/\/api\/chat/, async (route: Route) => {
            await route.fulfill({
                status: 200,
                contentType: 'text/event-stream',
                body: 'data: {"text":"FILE: index.html\\nCONTENT:\\n<html><body><h1>SaaS Landing</h1><section id=\\"contact\\">Contact us</section></body></html>"}\n\ndata: [DONE]\n\n'
            });
        });

        await chatInput.fill('Add a contact section to the landing page');
        await chatInput.press('Enter');

        // 4. Verify Review Mode & Guard
        const applyBtn = page.getByTestId('ai-apply-btn');
        await expect(applyBtn).toBeVisible({ timeout: 20000 });
        
        // Verify Guard findings are surfaced (the mock response is too simple to trigger real guard usually, 
        // but we verify the existence of the Review Bar)
        await expect(page.getByText(/AI Suggested Changes/i)).toBeVisible();

        // 5. Apply & Verify Preview Transition
        // First Apply in a project should auto-open Preview
        await applyBtn.click();
        
        // Verify Preview Panel is now active
        // This is controlled by setHasAppliedFirstChange in useAiBuild
        // The page layout switches to 'preview' or shows the preview container
        await expect(page.getByText(/Preview Update/i).or(page.locator('iframe'))).toBeVisible();

        // 6. Verify Truth State (Deploy Badge)
        // Since no provider is connected by default, verify it shows 'Ready' (for export)
        const deployBtn = page.getByTestId('deploy-btn');
        await expect(deployBtn).toBeVisible();
        await expect(deployBtn).toContainText('Ready');
    });

    test('Hardening: Layered Error Rejection', async ({ page }: { page: Page }) => {
        await page.getByTestId('tab-chat').click();
        const chatInput = page.getByTestId('chat-input');

        // Mock a REJECTED response (e.g. invalid file path or React in plain-preview)
        await page.route(/\/api\/chat/, async (route: Route) => {
            await route.fulfill({
                status: 200,
                contentType: 'text/event-stream',
                body: 'data: {"text":"FILE: src/App.tsx\\nCONTENT:\\nimport React from \\"react\\";"}\n\ndata: [DONE]\n\n'
            });
        });

        await chatInput.fill('Create a React component');
        await chatInput.press('Enter');

        // Verify Layered Error UX
        // The system should detect 'src/App.tsx' is not allowed for plain-preview
        await expect(page.getByText(/Generated changes are not compatible/i)).toBeVisible({ timeout: 15000 });
        
        // Verify Technical Details (expandable)
        await page.getByText(/Technical Details/i).click();
        await expect(page.getByText(/Forbidden path/i).or(page.getByText(/src\/App\.tsx/i))).toBeVisible();
    });
});
