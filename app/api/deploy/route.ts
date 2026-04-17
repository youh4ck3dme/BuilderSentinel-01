import { NextRequest, NextResponse } from 'next/server';
import { createDeploy } from '@/lib/deploy/service';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        
        if (!body.project) {
            return NextResponse.json({ error: 'Missing project payload' }, { status: 400 });
        }

        const result = await createDeploy({ project: body.project });
        
        return NextResponse.json({
            deploymentId: result.deploymentId,
            status: result.status,
            error: null
        }, { status: 202 });

    } catch (e: unknown) {
        return NextResponse.json({ error: e instanceof Error ? e.message : 'Internal server error' }, { status: 500 });
    }
}
