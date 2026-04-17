import { vercelAdapter } from './vercel';
import { DeployProviderAdapter } from '../types';

export const deployProviders: Record<string, DeployProviderAdapter> = {
    'vercel': vercelAdapter,
};

export function getProvider(id: string): DeployProviderAdapter {
    const provider = deployProviders[id];
    if (!provider) throw new Error(`Deploy provider ${id} not found.`);
    return provider;
}
