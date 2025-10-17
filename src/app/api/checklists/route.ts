import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createClient } from '../../../utils/supabase/server';
import { clerkClient } from '@clerk/nextjs/server';
import type { NextRequest } from 'next/server';



async function getUserEmail(userId: string | null): Promise<string> {
  if (!userId) return 'Unknown';
  try {
    const client = await clerkClient(); // Await the clerkClient function
    const user = await client.users.getUser(userId);
    return user.primaryEmailAddress?.emailAddress || user.username || 'Unknown';
  } catch {
    return 'Unknown';
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = await createClient(request);
    const { data, error } = await supabase
      .from('checklists')
      .select(`
        id,
        created_at,
        created_by,
        title,
        description,
        completed_at,
        completed_by,
        launch,
        risks,
        checks:checks (id, position, instruction, completed)
      `)
      .order('id', { ascending: true });

    if (error) {
      console.error('Supabase checklist fetch error:', error);
      return NextResponse.json({ error: `Failed to fetch checklists: ${error.message}`, details: error }, { status: 500 });
    }

    const riskIds = [...new Set((data || []).flatMap(cl => cl.risks || []))];
    let risksMap = new Map<number, string>();
    if (riskIds.length > 0) {
      const { data: risksData, error: risksError } = await supabase
        .from('risks')
        .select('id, title')
        .in('id', riskIds);

      if (risksError) {
        console.error('Supabase risks fetch error:', risksError);
        // Continue with empty risks to avoid blocking
      } else {
        risksMap = new Map((risksData || []).map(r => [r.id, r.title]));
      }
    }

    const mappedData = await Promise.all(
      (data || []).map(async (cl) => ({
        ...cl,
        completed: cl.checks && cl.checks.length > 0 && cl.checks.every((c: any) => c.completed) || false,
        created_by: await getUserEmail(cl.created_by),
        completed_by: await getUserEmail(cl.completed_by),
        risks: cl.risks ? cl.risks.map((id: number) => risksMap.get(id) || `Risk ${id} (missing)`).filter(Boolean) : [],
      }))
    );

    return NextResponse.json({ data: mappedData }, { status: 200 });
  } catch (error: any) {
    console.error('GET checklists error:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, description } = body;

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 });
    }

    const supabase = await createClient(request);
    const { data, error } = await supabase
      .from('checklists')
      .insert({ title, description, created_by: userId })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const mappedData = {
      ...data,
      completed: data.checks && data.checks.length > 0 && data.checks.every((c: any) => c.completed) || false,
      created_by: await getUserEmail(data.created_by),
      completed_by: await getUserEmail(data.completed_by),
    };

    return NextResponse.json({ data: mappedData }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, title, description, completed_at, completed_by } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const updateObj: any = {};
    if (title !== undefined) updateObj.title = title;
    if (description !== undefined) updateObj.description = description;
    if (completed_at !== undefined) updateObj.completed_at = completed_at;
    if (completed_by !== undefined) updateObj.completed_by = completed_by;

    if (Object.keys(updateObj).length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }

    const supabase = await createClient(request);
    const { data, error } = await supabase
      .from('checklists')
      .update(updateObj)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const mappedData = {
      ...data,
      completed: data.checks && data.checks.length > 0 && data.checks.every((c: any) => c.completed) || false,
      created_by: await getUserEmail(data.created_by),
      completed_by: await getUserEmail(data.completed_by),
    };

    return NextResponse.json({ data: mappedData }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const supabase = await createClient(request);
    const { error } = await supabase
      .from('checklists')
      .delete()
      .eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';