import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createClient } from '../../../utils/supabase/server';
import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = await createClient(request);
    const { searchParams } = new URL(request.url);
    const checklistId = searchParams.get('checklist');

    if (!checklistId) {
      return NextResponse.json({ error: 'Checklist ID is required' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('checks')
      .select('id, position, instruction, completed')
      .eq('checklist', checklistId)
      .order('position', { ascending: true });

    if (error) {
      console.error('Supabase checks fetch error:', error);
      return NextResponse.json({ error: `Failed to fetch checks: ${error.message}`, details: error }, { status: 500 });
    }

    return NextResponse.json({ data: data || [] }, { status: 200 });
  } catch (error: any) {
    console.error('GET checks error:', error);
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
    const { checklist, instruction } = body;

    if (!checklist || !instruction) {
      return NextResponse.json({ error: 'Checklist ID and instruction are required' }, { status: 400 });
    }

    const supabase = await createClient(request);
    const { data: maxData } = await supabase
      .from('checks')
      .select('position')
      .eq('checklist', checklist)
      .order('position', { ascending: false })
      .limit(1);

    const position = (maxData?.[0]?.position || 0) + 1;

    const { data, error } = await supabase
      .from('checks')
      .insert({ checklist, instruction, position, completed: false })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 201 });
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
    const { id, instruction, completed, position } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const updateObj: any = {};
    if (instruction !== undefined) updateObj.instruction = instruction;
    if (completed !== undefined) updateObj.completed = completed;
    if (position !== undefined) updateObj.position = position;

    if (Object.keys(updateObj).length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }

    const supabase = await createClient(request);
    const { data, error } = await supabase
      .from('checks')
      .update(updateObj)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 200 });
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
      .from('checks')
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