import { DeploymentRecord } from "@/lib/domain/types";

const memoryStore = new Map<string, DeploymentRecord>();

export async function saveDeploymentRecord(record: DeploymentRecord): Promise<void> {
    memoryStore.set(record.id, record);
}

export async function getDeploymentRecord(id: string): Promise<DeploymentRecord | null> {
    return memoryStore.get(id) || null;
}

export async function getDeploymentRecordsByProjectId(projectId: string): Promise<DeploymentRecord[]> {
    return Array.from(memoryStore.values())
        .filter(r => r.projectId === projectId)
        .sort((a, b) => b.createdAt - a.createdAt);
}

// Added for easy testing clearance
export function clearPersistenceStore() {
    memoryStore.clear();
}
