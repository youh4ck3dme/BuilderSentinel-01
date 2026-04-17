import { NextRequest, NextResponse } from 'next/server';
import { getDeploymentStatus } from '@/lib/deploy/service';
import { requireApiUser } from '@/lib/server/require-api-user';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
    try {
        const user = await requireApiUser(req);
        const { searchParams } = new URL(req.url);
        const projectId = searchParams.get('projectId');
        const deploymentId = searchParams.get('deploymentId');

        if (!projectId || !deploymentId) {
            return NextResponse.json({ error: 'projectId and deploymentId parameters are required' }, { status: 400 });
        }

        const record = await getDeploymentStatus(user.uid, projectId, deploymentId);

        if (!record) {
             return NextResponse.json({ error: 'Deployment not found' }, { status: 404 });
        }

        return NextResponse.json(record, { status: 200 });

    } catch (e: unknown) {
        return NextResponse.json({ error: e instanceof Error ? e.message : 'Internal server error' }, { status: 500 });
    }
}
