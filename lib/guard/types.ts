import { ProjectFile, RuntimeTarget, DeployProvider, DeployStatus, GuardCheckResult } from "@/lib/domain/types";

export interface GuardContext {
    files: ProjectFile[];
    runtimeTarget: RuntimeTarget;
    deployProvider: DeployProvider;
    deployStatus: DeployStatus;
    deploymentUrl?: string;
}

export interface GuardCheck {
    id: string;
    run: (context: GuardContext) => GuardCheckResult[];
}
