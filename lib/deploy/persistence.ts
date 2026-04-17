import { DeploymentRecord } from "@/lib/domain/types";
import { adminDb } from "@/lib/firebase-admin";

export async function saveDeploymentRecord(uid: string, record: DeploymentRecord): Promise<void> {
    const deployRef = adminDb.doc(`users/${uid}/projects/${record.projectId}/deployments/${record.id}`);
    await deployRef.set(record, { merge: true });
}

export async function getDeploymentRecord(uid: string, projectId: string, id: string): Promise<DeploymentRecord | null> {
    const deployRef = adminDb.doc(`users/${uid}/projects/${projectId}/deployments/${id}`);
    const snap = await deployRef.get();
    return snap.exists ? (snap.data() as DeploymentRecord) : null;
}

export async function getDeploymentRecordsByProjectId(uid: string, projectId: string): Promise<DeploymentRecord[]> {
    const snap = await adminDb.collection(`users/${uid}/projects/${projectId}/deployments`).get();
    const records = snap.docs.map(d => d.data() as DeploymentRecord);
    return records.sort((a, b) => b.createdAt - a.createdAt);
}
