import { NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { createClient } from '../../../../utils/supabase/server';
import type { NextRequest } from 'next/server';
import { z } from 'zod';

// Zod schema for PATCH validation (partial updates)
const updateRiskSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  description: z.string().nullable().optional(),
  severity: z.enum(['Low', 'Medium', 'High']).optional(),
  likelihood: z.enum(['Low', 'Medium', 'High']).optional(),
  status: z.enum(['identified', 'mitigated', 'resolved']).optional(),
  launch: z.number().int().positive().nullable().optional(),
  justification: z.string().nullable().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const { id } = await params; // Await the params to get the id
  try {
    const { userId } = getAuth(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const riskId = parseInt(id);
    if (isNaN(riskId)) {
      return NextResponse.json({ error: 'Invalid risk ID' }, { status: 400 });
    }

    const supabase = await createClient(request);
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      console.error('Auth error:', authError?.message);
      return NextResponse.json({ error: 'Failed to verify user session' }, { status: 401 });
    }
    console.log('auth.uid():', authData.user.id, 'Clerk userId:', userId);

    const { data, error } = await supabase
      .from('risks')
      .select('id, created_at, title, description, severity, likelihood, status, launch, justification')
      .eq('id', riskId)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: 'Risk not found or unauthorized' }, { status: 404 });
    }

    return NextResponse.json({ data }, { status: 200 });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const { id } = await params; // Await the params to get the id
  try {
    const { userId } = getAuth(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const riskId = parseInt(id);
    if (isNaN(riskId)) {
      return NextResponse.json({ error: 'Invalid risk ID' }, { status: 400 });
    }

    const body = await request.json();
    const parsed = updateRiskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const supabase = await createClient(request);
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      console.error('Auth error:', authError?.message);
      return NextResponse.json({ error: 'Failed to verify user session' }, { status: 401 });
    }
    console.log('auth.uid():', authData.user.id, 'Clerk userId:', userId);

    const { data, error } = await supabase
      .from('risks')
      .update(parsed.data)
      .eq('id', riskId)
      .select()
      .single();

    if (error || !data) {
      return NextResponse.json({ error: 'Risk not found or unauthorized' }, { status: 404 });
    }

    return NextResponse.json({ data }, { status: 200 });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';