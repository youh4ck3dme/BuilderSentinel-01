import { describe, it, expect, beforeEach, vi } from 'vitest';
import { POST as deployPost } from '../../app/api/deploy/route';
import { GET as statusGet } from '../../app/api/deploy/status/route';
import { NextRequest } from 'next/server';
import { DeploymentRecord } from '@/lib/domain/types';

vi.mock('@/lib/server/require-api-user', () => ({
    requireApiUser: vi.fn(async () => {
        return { uid: 'mock-user', email: 'mock@test.com' };
    })
}));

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
        }),
        _clearMem: () => memoryStore.clear()
    };
});

describe('Deploy API Integration', () => {
    beforeEach(async () => {
        vi.clearAllMocks();
        const persistenceModule = await import('../../lib/deploy/persistence');
        (persistenceModule as { _clearMem?: () => void })._clearMem?.();
    });

    it('POST /api/deploy should return 202 on successful start', async () => {
        const req = new NextRequest('http://localhost/api/deploy', {
            method: 'POST',
            body: JSON.stringify({
                project: {
                    id: 'test-id',
                    name: 'Test',
                    runtimeTarget: 'plain-preview',
                    deployStatus: 'not_connected',
                    files: [],
                    folders: []
                }
            })
        });

        const res = await deployPost(req);
        expect(res.status).toBe(202);
        
        const body = await res.json();
        expect(body.deploymentId).toBeDefined();
        expect(body.status).toBeDefined();
    });

    it('POST /api/deploy should return 400 on missing project', async () => {
        const req = new NextRequest('http://localhost/api/deploy', {
            method: 'POST',
            body: JSON.stringify({})
        });

        const res = await deployPost(req);
        expect(res.status).toBe(400);
    });

    it('GET /api/deploy/status should return 400 on missing id', async () => {
        const req = new NextRequest('http://localhost/api/deploy/status');
        const res = await statusGet(req);
        expect(res.status).toBe(400);
    });

    it('GET /api/deploy/status should return 404 on unknown id', async () => {
        const req = new NextRequest('http://localhost/api/deploy/status?projectId=test-id&deploymentId=unknown');
        const res = await statusGet(req);
        expect(res.status).toBe(404);
    });
});
