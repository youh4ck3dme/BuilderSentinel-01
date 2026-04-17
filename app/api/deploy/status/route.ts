import { NextRequest, NextResponse } from 'next/server';
import { getDeploymentStatus } from '@/lib/deploy/service';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const deploymentId = searchParams.get('deploymentId');

        if (!deploymentId) {
            return NextResponse.json({ error: 'deploymentId parameter is required' }, { status: 400 });
        }

        const record = await getDeploymentStatus(deploymentId);

        if (!record) {
             return NextResponse.json({ error: 'Deployment not found' }, { status: 404 });
        }

        return NextResponse.json(record, { status: 200 });

    } catch (e: unknown) {
        return NextResponse.json({ error: e instanceof Error ? e.message : 'Internal server error' }, { status: 500 });
    }
}
