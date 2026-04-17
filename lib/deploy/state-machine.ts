import { DeployStatus } from "@/lib/domain/types";

export const ALLOWED_TRANSITIONS: Record<DeployStatus, Set<DeployStatus>> = {
    'not_connected': new Set(['ready']),
    'ready': new Set(['building']),
    'building': new Set(['live', 'failed']),
    'failed': new Set(['ready']),
    'live': new Set(['building']),
};

export function canTransition(from: DeployStatus, to: DeployStatus): boolean {
    if (from === to) return true; // Self transition is sometimes necessary or just no-op
    return ALLOWED_TRANSITIONS[from]?.has(to) ?? false;
}

export function validateTransition(from: DeployStatus, to: DeployStatus): void {
    if (!canTransition(from, to)) {
        throw new Error(`Invalid deploy state transition from ${from} to ${to}`);
    }
}
