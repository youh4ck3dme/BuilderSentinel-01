import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createDeploy } from '@/lib/deploy/service';
import { vercelAdapter } from '@/lib/deploy/providers/vercel';
import { Project, DeploymentRecord } from '@/lib/domain/types';
import { config } from '@/lib/config/schema';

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

const memoryStore = new Map<string, DeploymentRecord>();

vi.mock('@/lib/deploy/persistence', () => ({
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
}));

describe('Deploy Runner', () => {
    beforeEach(() => {
        memoryStore.clear();
        vi.clearAllMocks();
    });

    it('should transition to failed if VERCEL_API_TOKEN is missing', async () => {
        // Enforce token absence
        config.VERCEL_API_TOKEN = undefined;

        const res = await createDeploy({ project: mockProject }, 'test-user-id');
        
        expect(res.status).toBe('failed');
        
        const records = Array.from(memoryStore.values()).filter(r => r.projectId === 'proj-123');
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

         // Inject existing building state inside mock store
         memoryStore.set('dep-mock-active', {
                 id: 'dep-mock-active',
                 projectId: 'proj-123',
                 provider: 'vercel',
                 status: 'building',
                 jobStatus: 'building',
                 createdAt: Date.now(),
                 updatedAt: Date.now()
         });

         await expect(createDeploy({ project: mockProject }, 'test-user-id')).rejects.toThrow('A deployment is already in progress');
         expect(spy).not.toHaveBeenCalled();
    });
});
