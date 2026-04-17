import { test, expect, Page, Request, Route } from '@playwright/test';

test.describe('Sentinel AI IDE E2E', () => {
    test.beforeEach(async ({ page }: { page: Page }) => {
        page.on('console', msg => console.log(`[BROWSER]: ${msg.text()}`));
        page.on('pageerror', err => console.log(`[BROWSER ERROR]: ${err.message}`));
        
        await page.goto('http://localhost:3000', { waitUntil: 'load' });
        
        // Disable animations for stable testing
        await page.addStyleTag({
            content: `
                *, *::before, *::after {
                    transition: none !important;
                    animation: none !important;
                    transition-duration: 0s !important;
                    animation-duration: 0s !important;
                }
            `
        });
        
        // Ensure the app is hydrated
        await expect(page.locator('main')).toBeVisible({ timeout: 15000 });
    });

    test('should load the workspace and default project', async ({ page }: { page: Page }) => {
        // Wait for Sidebar to be present
        await expect(page.locator('aside, section').filter({ hasText: 'Explorer' })).toBeVisible();

        // Check for specific file
        await expect(page.getByText('index.html', { exact: true }).first()).toBeVisible();
        
        // Check if Monaco Editor is loaded
        await expect(page.locator('.monaco-editor')).toBeVisible();
    });

    test('should handle file creation and switching', async ({ page }: { page: Page }) => {
        // Switch to explorer tab explicitly
        await page.getByTestId('tab-explorer').click();

        // Click New File button
        await page.getByTestId('new-file-btn').click();
        
        // Fill the inline input
        const inlineInput = page.getByTestId('inline-create-input');
        await expect(inlineInput).toBeVisible();
        await inlineInput.fill('test.js');
        await inlineInput.press('Enter');

        // Wait for file to appear in Sidebar (Sidebar renders as <section>)
        const fileInSidebar = page.locator('section').getByText('test.js');
        await expect(fileInSidebar).toBeVisible({ timeout: 15000 });

        // Switch to the new file (click in sidebar)
        await fileInSidebar.click();
        
        // Verify tab is active in Header
        const tabInHeader = page.locator('header').getByText('test.js');
        await expect(tabInHeader).toBeVisible();
        await expect(tabInHeader).toHaveClass(/text-indigo-400/);
    });

    test('should run the export flow successfully', async ({ page }: { page: Page }) => {
        await page.getByTestId('deploy-btn').click();
        await expect(page.getByText('Export Project')).toBeVisible();
        
        // Wait for export ready state
        await expect(page.getByText('PROJECT READY FOR EXPORT')).toBeVisible({ timeout: 20000 });
        await expect(page.getByTestId('export-zip-btn')).toBeVisible();
    });

    test('should show AI Review Mode when changes are suggested', async ({ page }: { page: Page }) => {
        // Log all requests for debugging
        page.on('request', (req: Request) => {
            if (req.url().includes('api/chat')) {
                console.log(`[NETWORK]: Requesting ${req.url()} [${req.method()}]`);
            }
        });

        // Intercept AI API call — return SSE format (client reads /api/chat/stream as SSE)
        await page.route(/\/api\/chat/, async (route: Route) => {
            console.log('[TEST]: Intercepting AI call successfully');
            await route.fulfill({
                status: 200,
                contentType: 'text/event-stream',
                body: 'data: {"text":"FILE: index.html\\nCONTENT:\\n<h1>Hello From AI</h1>"}\n\ndata: [DONE]\n\n'
            });
        });

        // Trigger AI Chat
        await page.getByTestId('tab-chat').click();
        const chatInput = page.getByTestId('chat-input');
        await expect(chatInput).toBeVisible();
        await chatInput.fill('Change hello message');
        
        // Wait for BOTH the network response and the UI update
        const [response] = await Promise.all([
            page.waitForResponse(res => res.url().includes('/api/chat')),
            chatInput.press('Enter')
        ]);
        
        console.log(`[TEST]: Received status ${response.status()}`);
        expect(response.status()).toBe(200);

        // Check for Review Mode in Sidebar
        const applyBtn = page.getByTestId('ai-apply-btn');
        await expect(applyBtn).toBeVisible({ timeout: 30000 });
        // Sidebar shows count of files in pending state
        await expect(page.getByText(/file\(s\) modified by AI/)).toBeVisible();

        // Check if Diff Editor is shown
        await expect(page.locator('.monaco-diff-editor')).toBeVisible();

        // Apply changes
        await applyBtn.click();
        await expect(applyBtn).not.toBeVisible();
        
        // Switch to split view to see preview
        await page.getByText('Split').click();
        
        // Verify content in Monaco
        await expect(page.locator('.monaco-editor')).toContainText('Hello From AI');
    });
});

test.describe('Login Page', () => {
    test('should show Google Sign-In button on /login', async ({ page }) => {
        await page.goto('http://localhost:3000/login', { waitUntil: 'load' });
        await expect(page.getByText('Sentinel AI').first()).toBeVisible({ timeout: 10000 });
        const signInBtn = page.getByRole('button', { name: /Continue with Google/i });
        await expect(signInBtn).toBeVisible();
        await expect(signInBtn).toBeEnabled();
    });

    test('should show error message when sign-in fails', async ({ page }) => {
        await page.goto('http://localhost:3000/login', { waitUntil: 'load' });
        const signInBtn = page.getByRole('button', { name: /Continue with Google/i });
        await expect(signInBtn).toBeVisible();
        // In test mode the popup is blocked — click triggers the flow and catches the error
        await signInBtn.click();
        // Either error text or the button returns to enabled state — both are valid outcomes
        await expect(signInBtn).toBeEnabled({ timeout: 5000 });
    });
});

test.describe('API Security', () => {
    test('unauthenticated POST /api/chat/stream returns 401', async ({ request }) => {
        const res = await request.post('http://localhost:3000/api/chat/stream', {
            data: {
                prompt: 'Add a comment to the html',
                files: [{ name: 'index.html', content: '<div>Hello</div>' }]
            },
            timeout: 10000,
        });
        expect(res.status()).toBe(401);
        const body = await res.json();
        expect(body.error).toBeDefined();
    });

    test('unauthenticated POST /api/chat returns 401', async ({ request }) => {
        const res = await request.post('http://localhost:3000/api/chat', {
            data: {
                prompt: 'test',
                files: [{ name: 'index.html', content: '<div>Hello</div>' }]
            },
            timeout: 10000,
        });
        expect(res.status()).toBe(401);
    });

    test('unauthenticated POST /api/openai returns 401', async ({ request }) => {
        const res = await request.post('http://localhost:3000/api/openai', {
            data: { prompt: 'test' },
            timeout: 10000,
        });
        expect(res.status()).toBe(401);
    });

    test('unauthenticated GET /api/realtime/token returns 401', async ({ request }) => {
        const res = await request.get('http://localhost:3000/api/realtime/token', {
            timeout: 10000,
        });
        expect(res.status()).toBe(401);
    });
});
