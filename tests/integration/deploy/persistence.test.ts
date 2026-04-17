import { describe, it, expect, vi, beforeEach } from 'vitest';
import { saveDeploymentRecord, getDeploymentRecord, getDeploymentRecordsByProjectId } from '@/lib/deploy/persistence';
import { adminDb } from '@/lib/firebase-admin';
import { DeploymentRecord } from '@/lib/domain/types';

// Mock firebase-admin completely to prevent actual network calls during CI
vi.mock('@/lib/firebase-admin', () => {
    const memoryDb = new Map<string, unknown>();

    return {
        adminDb: {
            doc: (path: string) => ({
                set: vi.fn(async (data: unknown, options?: { merge?: boolean }) => {
                    if (options?.merge) {
                        const existing = (memoryDb.get(path) || {}) as Record<string, unknown>;
                        memoryDb.set(path, { ...existing, ...(data as Record<string, unknown>) });
                    } else {
                        memoryDb.set(path, data);
                    }
                }),
                get: vi.fn(async () => {
                    const data = memoryDb.get(path);
                    return {
                        exists: !!data,
                        data: () => data
                    };
                })
            }),
            collection: (path: string) => ({
                get: vi.fn(async () => {
                    // simulate querying all docs inside path
                    const docs = Array.from(memoryDb.entries())
                        .filter(([k]) => k.startsWith(path + '/'))
                        .map(([, v]) => ({ data: () => v }));
                    return { docs };
                })
            }),
            _clearStore: () => memoryDb.clear(),
        }
    };
});

const mockRecord: DeploymentRecord = {
    id: 'dep-123',
    projectId: 'proj-1',
    provider: 'vercel',
    status: 'building',
    jobStatus: 'building',
    createdAt: 1000,
    updatedAt: 1000
};

describe('Durable Deploy Persistence', () => {
    beforeEach(() => {
        (adminDb as { _clearStore?: () => void })._clearStore?.();
        vi.clearAllMocks();
    });

    it('should save and correctly structure the path', async () => {
        await saveDeploymentRecord('mock-user-123', mockRecord);

        // Fetch it exactly with explicit params
        const retrieved = await getDeploymentRecord('mock-user-123', 'proj-1', 'dep-123');
        expect(retrieved).not.toBeNull();
        expect(retrieved?.id).toBe('dep-123');
        expect(retrieved?.status).toBe('building');
    });

    it('should not retrieve records securely from other users or projects', async () => {
        await saveDeploymentRecord('mock-user-xyz', mockRecord);

        const try1 = await getDeploymentRecord('different-user', 'proj-1', 'dep-123');
        expect(try1).toBeNull();

         const try2 = await getDeploymentRecord('mock-user-xyz', 'different-proj', 'dep-123');
         expect(try2).toBeNull();
    });

    it('should list records scoped correctly by project', async () => {
        await saveDeploymentRecord('test-uid', mockRecord);
        await saveDeploymentRecord('test-uid', { ...mockRecord, id: 'dep-456', createdAt: 2000 });
        
        // This is another user's project
        await saveDeploymentRecord('other-uid', { ...mockRecord, id: 'dep-789' });

        const records = await getDeploymentRecordsByProjectId('test-uid', 'proj-1');
        expect(records).toHaveLength(2);
        
        // Check sorting (descending by createdAt)
        expect(records[0].id).toBe('dep-456');
        expect(records[1].id).toBe('dep-123');
    });
});
