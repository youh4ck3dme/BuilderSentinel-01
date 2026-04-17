import { Project, DeployJobStatus } from "@/lib/domain/types";

export interface DeployInput {
    project: Project;
    envVars?: Record<string, string>;
}

export interface DeployResult {
    success: boolean;
    provider: 'vercel';
    status: DeployJobStatus;
    externalId?: string;
    url?: string;
    errorMessage?: string;
    logsSummary?: string;
}

export interface DeployStatusResult {
    status: DeployJobStatus;
    url?: string;
    errorMessage?: string;
    logsSummary?: string;
}

export interface DeployProviderAdapter {
    id: 'vercel';
    createDeployment(input: DeployInput): Promise<DeployResult>;
    getDeploymentStatus?(externalId: string): Promise<DeployStatusResult>;
}
