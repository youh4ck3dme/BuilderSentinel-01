import { describe, it, expect, beforeEach } from 'vitest';
import { POST as deployPost } from '../../app/api/deploy/route';
import { GET as statusGet } from '../../app/api/deploy/status/route';
import { NextRequest } from 'next/server';
import { clearPersistenceStore } from '../../lib/deploy/persistence';

describe('Deploy API Integration', () => {
    beforeEach(() => {
        clearPersistenceStore();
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
        const req = new NextRequest('http://localhost/api/deploy/status?deploymentId=unknown');
        const res = await statusGet(req);
        expect(res.status).toBe(404);
    });
});
