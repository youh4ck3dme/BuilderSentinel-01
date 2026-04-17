import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { vercelAdapter } from '@/lib/deploy/providers/vercel';
import { config } from '@/lib/config/schema';
import { Project, DeployStatus, DeploymentRecord } from '@/lib/domain/types';
import { DeployInput } from '@/lib/deploy/types';

// Utility helper to create a dummy project for testing
const createMockDeployInput = (name: string = 'test-project'): DeployInput => ({
    project: {
        id: 'proj-123',
        name,
        runtimeTarget: 'plain-preview',
        files: [
            { id: 'f1', name: 'index.html', path: 'index.html', content: '<h1>Test</h1>' }
        ],
        folders: [],
        deployProvider: 'none',
        deployStatus: 'not_connected' as DeployStatus,
        createdAt: Date.now(),
        updatedAt: Date.now()
    } as Project
});

vi.mock('@/lib/deploy/persistence', () => {
    const memoryStore = new Map<string, DeploymentRecord>();
    return {
        saveDeploymentRecord: vi.fn(async (uid: string, record: DeploymentRecord) => {
            memoryStore.set(record.id, record);
        }),
        getDeploymentRecord: vi.fn(async (uid: string, projectId: string, id: string) => {
            return memoryStore.get(id) || null;
        }),
        getDeploymentRecordsByProjectId: vi.fn(async (uid: string, projectId: string) => {
            return Array.from(memoryStore.values())
                .filter(r => r.projectId === projectId)
                .sort((a, b) => b.createdAt - a.createdAt);
        })
    };
});

const VERCEL_API = 'https://api.vercel.com';

const server = setupServer(
    // createDeployment path
    http.post(`${VERCEL_API}/v13/deployments`, async ({ request }) => {
        // ensure missing token triggers standard vercel error if needed (but our config check usually catches it first)
        const auth = request.headers.get('Authorization');
        if (!auth || !auth.startsWith('Bearer ')) {
            return HttpResponse.json({ error: { message: 'Unauthorized', code: 'forbidden' } }, { status: 403 });
        }

        const payload = (await request.json()) as Record<string, unknown>;
        if (payload.name === 'force-error') {
            return HttpResponse.json({ error: { message: 'Simulated API failure', code: 'simulated_error' } }, { status: 400 });
        }

        return HttpResponse.json({
            id: 'dpl_success_mock',
            url: 'test-deploy.vercel.app',
            readyState: 'READY'
        }, { status: 200 });
    }),

    // getDeploymentStatus path
    http.get(`${VERCEL_API}/v13/deployments/:id`, ({ request, params }) => {
        const auth = request.headers.get('Authorization');
        if (!auth || !auth.startsWith('Bearer ')) {
            return HttpResponse.json({ error: { message: 'Unauthorized', code: 'forbidden' } }, { status: 403 });
        }
        
        if (params.id === 'dpl_error_mock') {
            return HttpResponse.json({
                readyState: 'ERROR',
                aliasError: { message: 'Build failed' }
            }, { status: 200 });
        }
        
        if (params.id === 'dpl_building_mock') {
            return HttpResponse.json({
                readyState: 'BUILDING'
            }, { status: 200 });
        }

        return HttpResponse.json({
            readyState: 'READY',
            url: 'test-deploy.vercel.app'
        }, { status: 200 });
    })
);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
    server.resetHandlers();
    config.VERCEL_API_TOKEN = undefined;
    config.VERCEL_TEAM_ID = undefined;
});
afterAll(() => server.close());

describe('Vercel Provider Integration', () => {

    it('should normalize failure when Vercel token is missing during create', async () => {
        config.VERCEL_API_TOKEN = undefined;
        const input = createMockDeployInput();
        const result = await vercelAdapter.createDeployment(input);
        
        expect(result.success).toBe(false);
        expect(result.status).toBe('failed');
        expect(result.logsSummary).toContain('Missing VERCEL_API_TOKEN');
        expect(result.errorMessage).toBe('Vercel provider not configured');
    });
    
    it('should normalize failure when Vercel token is missing during fetch', async () => {
        config.VERCEL_API_TOKEN = undefined;
        const result = await vercelAdapter.getDeploymentStatus!('some-id');
        
        expect(result.status).toBe('failed');
        expect(result.errorMessage).toBe('Vercel provider not configured');
    });

    it('should successfully create a deployment and normalize the response', async () => {
        config.VERCEL_API_TOKEN = 'mock-token';
        const input = createMockDeployInput('happy-path');
        const result = await vercelAdapter.createDeployment(input);

        expect(result.success).toBe(true);
        expect(result.status).toBe('live'); // READY -> live
        expect(result.url).toBe('https://test-deploy.vercel.app');
        expect(result.externalId).toBe('dpl_success_mock');
    });

    it('should handle Vercel API error structures gracefully', async () => {
        config.VERCEL_API_TOKEN = 'mock-token';
        const input = createMockDeployInput('force-error');
        const result = await vercelAdapter.createDeployment(input);

        expect(result.success).toBe(false);
        expect(result.status).toBe('failed');
        expect(result.errorMessage).toBe('Simulated API failure');
        expect(result.logsSummary).toBe('simulated_error');
    });

    it('should normalize getDeploymentStatus when status is ERROR', async () => {
        config.VERCEL_API_TOKEN = 'mock-token';
        const result = await vercelAdapter.getDeploymentStatus!('dpl_error_mock');
        
        expect(result.status).toBe('failed');
        expect(result.errorMessage).toBe('Build failed'); // bubbled aliasError
        expect(result.logsSummary).toBe('ERROR');
    });

    it('should normalize getDeploymentStatus when status is BUILDING', async () => {
        config.VERCEL_API_TOKEN = 'mock-token';
        const result = await vercelAdapter.getDeploymentStatus!('dpl_building_mock');
        
        expect(result.status).toBe('building');
        expect(result.logsSummary).toBe('BUILDING');
    });

    it('should append teamId correctly to url when configured', async () => {
        config.VERCEL_API_TOKEN = 'mock-token';
        config.VERCEL_TEAM_ID = 'team-123';
        
        let interceptedUrl: URL | undefined;
        server.use(
            http.post(`${VERCEL_API}/v13/deployments`, async ({ request }) => {
                interceptedUrl = new URL(request.url);
                return HttpResponse.json({ id: 'dummy', readyState: 'BUILDING' });
            })
        );

        const input = createMockDeployInput();
        await vercelAdapter.createDeployment(input);
        
        expect(interceptedUrl?.searchParams.get('teamId')).toBe('team-123');
    });
});
