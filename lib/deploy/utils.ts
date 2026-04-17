import { Project } from "@/lib/domain/types";

/**
 * Ensures that a live URL is only shown when the application
 * is genuinely deployed to a real provider and the status is officially 'live'.
 */
export function canShowLiveUrl(project: Project): boolean {
    return (
        project.deployProvider !== 'none' &&
        project.deployStatus === 'live' &&
        Boolean(project.deploymentUrl) &&
        project.deploymentUrl!.length > 0
    );
}
