import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createDeploy } from '../../../lib/deploy/service';
import { clearPersistenceStore, getDeploymentRecordsByProjectId } from '../../../lib/deploy/persistence';
import { vercelAdapter } from '../../../lib/deploy/providers/vercel';
import { Project } from '../../../lib/domain/types';
import { config } from '../../../lib/config/schema';

// Setup Mock Project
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

describe('Deploy Runner', () => {
    beforeEach(() => {
        clearPersistenceStore();
    });

    it('should transition to failed if VERCEL_API_TOKEN is missing', async () => {
        // Enforce token absence
        config.VERCEL_API_TOKEN = undefined;

        const res = await createDeploy({ project: mockProject });
        
        expect(res.status).toBe('failed');
        
        const records = await getDeploymentRecordsByProjectId('proj-123');
        expect(records.length).toBe(1);
        expect(records[0].jobStatus).toBe('failed');
        expect(records[0].errorMessage).toBe('Vercel provider not configured');
    });

    it('should safely reject duplicate simultaneous deploy jobs', async () => {
         config.VERCEL_API_TOKEN = 'mock-token'; // enable happy path mock

        const spy = vi.spyOn(vercelAdapter, 'createDeployment').mockImplementation(async () => {
              await new Promise(r => setTimeout(r, 100));
              return { success: true, provider: 'vercel', status: 'building', externalId: 'ext-1' };
        });

         // We will test concurrency in a real runtime environment, but since the `getProvider` is static, 
         // we might need to actually invoke it. Let's run createDeploy sequentially to simulate a slow runner.
         // Wait, the test uses the async execution. Let's just create a mock record directly for this.
         import('../../../lib/deploy/persistence').then(async (m) => {
             await m.saveDeploymentRecord({
                 id: 'dep-mock-active',
                 projectId: 'proj-123',
                 provider: 'vercel',
                 status: 'building',
                 jobStatus: 'building',
                 createdAt: Date.now(),
                 updatedAt: Date.now()
             });

             await expect(createDeploy({ project: mockProject })).rejects.toThrow('A deployment is already in progress');
             expect(spy).not.toHaveBeenCalled();
         });
    });
});
