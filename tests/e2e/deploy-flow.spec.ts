import { test, expect, Page, Route } from '@playwright/test';

test.describe('Deploy Truth Flow UI', () => {
    
    test.beforeEach(async ({ page }: { page: Page }) => {
        // Prepare environment with dummy auth cookie/state if needed
        await page.goto('/', { waitUntil: 'load' });
        
        // Fast UI transitions for reliable parsing
        await page.addStyleTag({
            content: `*, *::before, *::after { transition: none !important; animation: none !important; }`
        });
        
        // Open a project to trigger deploy UI (History -> Template)
        await page.getByTestId('tab-history').click();
        await page.locator('button').filter({ hasText: /FolderPlus/i }).click(); 
        await page.getByRole('button', { name: /SaaS Landing/i }).click();
    });

    test('Honest Deploy Happy Path Rendering', async ({ page }: { page: Page }) => {
        // Intercept API routes
        let polledCount = 0;
        
        await page.route('/api/deploy', async (route: Route) => {
            await route.fulfill({
                status: 202,
                contentType: 'application/json',
                body: JSON.stringify({ deploymentId: 'dep-123', status: 'building' })
            });
        });

        await page.route(/\/api\/deploy\/status/, async (route: Route) => {
            polledCount++;
            if (polledCount < 2) {
                // First poll simulates building
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({ id: 'dep-123', status: 'building', jobStatus: 'building' })
                });
            } else {
                // Second polling concludes success
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({ 
                        id: 'dep-123', 
                        status: 'live', 
                        jobStatus: 'live', 
                        url: 'sentinel-test.vercel.app',
                        createdAt: Date.now() 
                    })
                });
            }
        });

        // Click Deploy trigger
        const deployBtn = page.getByTestId('deploy-btn');
        await expect(deployBtn).toBeVisible();
        await deployBtn.click();

        // 1. Validates 'Building' truth transition
        await expect(deployBtn).toContainText(/Deploying...|Building/i);
        
        // Wait till polling is intercepted and returns Live state
        await expect(page.getByText('sentinel-test.vercel.app')).toBeVisible({ timeout: 15000 });
        await expect(deployBtn).toContainText(/Live/i);
    });

    test('Honest Missing Token Flow', async ({ page }: { page: Page }) => {
        await page.route('/api/deploy', async (route: Route) => {
            // Mock server internal crash due to missing config
            await route.fulfill({
                status: 500,
                contentType: 'application/json',
                body: JSON.stringify({ error: 'Vercel provider not configured' })
            });
        });

        const deployBtn = page.getByTestId('deploy-btn');
        await deployBtn.click();

        // UI instantly transitions to Failed without hanging
        await expect(deployBtn.or(page.getByTestId('deploy-status-label'))).toContainText(/Failed/i);
        
        // Ensure error msg is surfaced elegantly without exposing stack trace
        await expect(page.getByText(/Vercel provider not configured/i)).toBeVisible();
    });

    test('Duplicate Reject Guard', async ({ page }: { page: Page }) => {
        let isBuilding = false;

        await page.route('/api/deploy', async (route: Route) => {
            if (isBuilding) {
                await route.fulfill({
                    status: 409,
                    contentType: 'application/json',
                    body: JSON.stringify({ error: 'A deployment is already in progress' })
                });
            } else {
                isBuilding = true;
                await route.fulfill({
                    status: 202,
                    contentType: 'application/json',
                    body: JSON.stringify({ deploymentId: 'dep-dup', status: 'building' })
                });
            }
        });

        const deployBtn = page.getByTestId('deploy-btn');
        
        // First click
        await deployBtn.click();
        await expect(deployBtn).toContainText(/Building/i);

        // Second duplicate click rapidly
        await deployBtn.click();

        // Error toast or status notice must appear confirming rejection
        await expect(page.getByText('A deployment is already in progress')).toBeVisible({ timeout: 5000 });
    });
});
