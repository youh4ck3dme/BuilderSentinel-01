import { DeployInput, DeployResult, DeployStatusResult, DeployProviderAdapter } from "../types";
import { config } from "@/lib/config/schema";

const VERCEL_API = 'https://api.vercel.com';

function getAuthHeaders() {
    return {
        'Authorization': `Bearer ${config.VERCEL_API_TOKEN}`,
        'Content-Type': 'application/json'
    };
}

function getQueryString() {
    return config.VERCEL_TEAM_ID ? `?teamId=${config.VERCEL_TEAM_ID}` : '';
}

export const vercelAdapter: DeployProviderAdapter = {
    id: 'vercel',
    
    async createDeployment(input: DeployInput): Promise<DeployResult> {
        if (!config.VERCEL_API_TOKEN) {
            return {
                success: false,
                provider: 'vercel',
                status: 'failed',
                errorMessage: 'Vercel provider not configured',
                logsSummary: 'Missing VERCEL_API_TOKEN environment variable.'
            };
        }

        try {
            const files = input.project.files.map(f => ({
                file: f.path || f.name,
                data: f.content
            }));
            
            // Generate a safe project name from project.name (max 52 chars, lowercase alphanumeric, hyphens)
            const safeName = input.project.name.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '').substring(0, 52);
            const projectName = safeName || 'sentinel-project';

            const payload = {
                name: projectName,
                files,
                projectSettings: {
                    framework: null
                }
            };

            const url = `${VERCEL_API}/v13/deployments${getQueryString()}`;
            const res = await fetch(url, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                return {
                    success: false,
                    provider: 'vercel',
                    status: 'failed',
                    errorMessage: errorData.error?.message || `Vercel API error (${res.status})`,
                    logsSummary: errorData.error?.code || 'Failed to create deployment'
                };
            }

            const data = await res.json();
            
            let status: 'building' | 'live' | 'failed' = 'building';
            if (data.readyState === 'READY') status = 'live';
            if (data.readyState === 'ERROR' || data.readyState === 'CANCELED') status = 'failed';

            return {
                success: true,
                provider: 'vercel',
                status,
                externalId: data.id,
                url: data.url ? `https://${data.url}` : undefined
            };
        } catch (error) {
            return {
                success: false,
                provider: 'vercel',
                status: 'failed',
                errorMessage: error instanceof Error ? error.message : 'Unknown error during deployment',
                logsSummary: 'Failed to communicate with Vercel API.'
            };
        }
    },

    async getDeploymentStatus(externalId: string): Promise<DeployStatusResult> {
        if (!config.VERCEL_API_TOKEN) {
            return {
                status: 'failed',
                errorMessage: 'Vercel provider not configured',
            };
        }
        
        try {
            const url = `${VERCEL_API}/v13/deployments/${externalId}${getQueryString()}`;
            const res = await fetch(url, {
                method: 'GET',
                headers: getAuthHeaders()
            });

            if (!res.ok) {
                 const errorData = await res.json().catch(() => ({}));
                 return {
                     status: 'failed',
                     errorMessage: errorData.error?.message || `Vercel API error (${res.status})`,
                     logsSummary: errorData.error?.code || 'Failed to fetch status'
                 };
            }

            const data = await res.json();
            
            let status: 'building' | 'live' | 'failed' = 'building';
            if (data.readyState === 'READY') {
                status = 'live';
            } else if (data.readyState === 'ERROR' || data.readyState === 'CANCELED') {
                status = 'failed';
            }

            return {
                status,
                url: data.url ? `https://${data.url}` : undefined,
                errorMessage: status === 'failed' ? (data.aliasError?.message || 'Deployment failed on Vercel') : undefined,
                logsSummary: data.readyState || 'UNKNOWN'
            };
        } catch (error) {
             return {
                 status: 'failed',
                 errorMessage: error instanceof Error ? error.message : 'Unknown error fetching status',
                 logsSummary: 'Failed to communicate with Vercel API.'
             };
        }
    }
};
