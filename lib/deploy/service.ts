import { DeployInput } from './types';
import { getProvider } from './providers';
import { saveDeploymentRecord, getDeploymentRecordsByProjectId, getDeploymentRecord } from './persistence';
import { DeploymentRecord } from '@/lib/domain/types';
import { validateTransition } from './state-machine';

export async function createDeploy(input: DeployInput, uid: string) {
    // Check idempotency with existing.jobStatus === 'building'
    const existingRecords = await getDeploymentRecordsByProjectId(uid, input.project.id);
    const inProgress = existingRecords.find(r => r.jobStatus === 'building');
    
    if (inProgress) {
        throw new Error('A deployment is already in progress');
    }

    // validate transitions natively mapping rules (assuming currently valid state passed here is safe to mutate)
    const currentDeployStatus = input.project.deployStatus;
    if (currentDeployStatus !== 'not_connected') {
         validateTransition(currentDeployStatus, 'building');
    }

    const providerId = 'vercel'; // Always map to vercel explicitly for this phase

    const deploymentId = `dep-${Date.now()}`;
    const initialRecord: DeploymentRecord = {
        id: deploymentId,
        projectId: input.project.id,
        requestedBy: uid,
        provider: providerId,
        status: 'building', 
        jobStatus: 'building',
        createdAt: Date.now(),
        updatedAt: Date.now(),
    };

    await saveDeploymentRecord(uid, initialRecord);

    const adapter = getProvider(providerId);

    try {
        const result = await adapter.createDeployment(input);
        
        initialRecord.jobStatus = result.status;
        if (!result.success) {
            initialRecord.errorMessage = result.errorMessage;
            initialRecord.logsSummary = result.logsSummary;
            initialRecord.status = 'failed'; // Sync main state
        } else {
             initialRecord.externalId = result.externalId;
             // Vercel stub might return status instantly
             if (result.status === 'live') {
                  initialRecord.status = 'live';
                  initialRecord.url = result.url;
             }
        }
    } catch (err: unknown) {
        initialRecord.jobStatus = 'failed';
        initialRecord.status = 'failed';
        initialRecord.errorMessage = err instanceof Error ? err.message : 'Unknown provider error';
    }

    initialRecord.updatedAt = Date.now();
    await saveDeploymentRecord(uid, initialRecord);

    return { deploymentId: initialRecord.id, status: initialRecord.jobStatus, record: initialRecord };
}

export async function getDeploymentStatus(uid: string, projectId: string, deploymentId: string) {
    const record = await getDeploymentRecord(uid, projectId, deploymentId);
    if (!record) {
        return null;
    }

    if (record.jobStatus !== 'building') {
        return record; // Return final state naturally
    }

    // Wait, polling against Vercel if needed
    if (record.externalId) {
         try {
             const adapter = getProvider(record.provider);
             if (adapter.getDeploymentStatus) {
                 const statusResult = await adapter.getDeploymentStatus(record.externalId);
                 record.jobStatus = statusResult.status;
                 if (statusResult.status === 'live') {
                     record.status = 'live';
                     record.url = statusResult.url;
                 } else if (statusResult.status === 'failed') {
                     record.status = 'failed';
                     record.errorMessage = statusResult.errorMessage;
                 }
                 record.logsSummary = statusResult.logsSummary || record.logsSummary;
                 record.updatedAt = Date.now();
                 await saveDeploymentRecord(uid, record);
             }
         } catch (e: unknown) {
             console.error('Provider fetch fail', e);
         }
    }

    return record;
}
