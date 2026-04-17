export type RuntimeTarget =
    | "plain-preview"
    | "react-preview"
    | "nextjs-project";

export type DeployProvider =
    | "none"
    | "sentinel"
    | "vercel"
    | "cloudflare";

export type DeployStatus =
    | "not_connected"
    | "ready"
    | "building"
    | "live"
    | "failed";

export type GuardSeverity = "pass" | "warning" | "critical";

export type ProjectFile = {
    id: string; // Internal ID
    name: string; // Display name / Path (v1.0 uses 'path', we align to our store but can use path as alias)
    path: string; 
    content: string;
    language?: string;
    parentId?: string | null;
    updatedAt?: number;
};

export type ProjectFolder = {
    id: string;
    name: string;
    parentId: string | null;
};

export type GuardCheckResult = {
    id: string;
    title: string;
    severity: GuardSeverity;
    scoreImpact: number;
    summary: string;
    recommendation?: string;
    files?: string[];
    confidence?: number;
};

export type GuardReport = {
    score: number;
    criticalCount: number;
    warningCount: number;
    passCount: number;
    findings: GuardCheckResult[];
    topBlockers: GuardCheckResult[];
    updatedAt: number;
};

export type ProjectUsage = {
    aiActionsUsed: number;
    aiActionsLimit?: number;
};

export type DeployJobStatus = 'building' | 'live' | 'failed';

export type DeploymentRecord = {
    id: string;
    projectId: string;
    requestedBy?: string;
    provider: 'vercel';
    status: DeployStatus;
    jobStatus: DeployJobStatus;
    url?: string;
    externalId?: string;
    createdAt: number;
    updatedAt: number;
    errorMessage?: string;
    logsSummary?: string;
};

export type Project = {
    id: string;
    name: string;
    runtimeTarget: RuntimeTarget;
    files: ProjectFile[];
    folders: ProjectFolder[];
    templateId?: string;

    guardReport?: GuardReport;

    deployProvider: DeployProvider;
    deployStatus: DeployStatus;
    deploymentUrl?: string;
    deploymentHistory?: DeploymentRecord[];

    usage?: ProjectUsage;

    createdAt: number;
    updatedAt: number;
};

export type PreviewCapabilities = {
    supportsPlainPreview: boolean;
    supportsReactBundling: boolean;
    supportsNextRuntime: boolean;
};
