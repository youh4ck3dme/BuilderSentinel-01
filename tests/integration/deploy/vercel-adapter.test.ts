import { describe, it, expect, vi, beforeEach } from 'vitest';
import { vercelAdapter } from '../../../lib/deploy/providers/vercel';
import { config } from '../../../lib/config/schema';
import { Project } from '../../../lib/domain/types';

const mockProject: Project = {
    id: 'proj-123',
    name: 'Test Project',
    runtimeTarget: 'plain-preview',
    deployProvider: 'none',
    deployStatus: 'not_connected',
    files: [],
    folders: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
};

describe('Vercel Adapter', () => {
    beforeEach(() => {
        vi.resetModules();
    });

    it('should return failed status if VERCEL_API_TOKEN is missing', async () => {
        config.VERCEL_API_TOKEN = undefined;
        
        const result = await vercelAdapter.createDeployment({ project: mockProject });
        
        expect(result.success).toBe(false);
        expect(result.status).toBe('failed');
        expect(result.errorMessage).toContain('not configured');
    });

    it('should return building status if VERCEL_API_TOKEN is present', async () => {
        config.VERCEL_API_TOKEN = 'test-token';
        
        const result = await vercelAdapter.createDeployment({ project: mockProject });
        
        expect(result.success).toBe(true);
        expect(result.status).toBe('building');
        expect(result.externalId).toBeDefined();
    });

    it('should return live status for status check if token is present', async () => {
        config.VERCEL_API_TOKEN = 'test-token';
        
        const result = await vercelAdapter.getDeploymentStatus!('some-id');
        
        expect(result.status).toBe('live');
        expect(result.url).toBeDefined();
    });
});
