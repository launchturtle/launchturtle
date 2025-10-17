
import { NextResponse } from 'next/server';
import { currentUser, auth, Token } from '@clerk/nextjs/server';
import { createClient } from '../../../utils/supabase/server';
import {createServerSupabaseClient} from '../../../utils/supabase/client';
import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = await createClient(request);
    const { data, error } = await supabase
      .from('risks')
      .select('id, created_at, created_by, title, description, severity, likelihood, status, launch, justification')
      .order('id', { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data: data || [] }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, severity, likelihood, status, launch, justification } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const supabase = createServerSupabaseClient();
    const user = await currentUser();
    const { data, error } = await supabase
      .from('risks')
      .insert({
        title,
        description: description || null,
        severity: severity || 'Low', // Default per schema
        likelihood: likelihood || 'Low', // Default per schema
        status: status || 'identified', // Default per schema
        launch: launch || null, // Optional, must reference valid launches.id
        justification: justification || null,
        created_by: user?.emailAddresses[0].emailAddress, // Set created_by to the current user ID
      })
      .select()
      .single();

    if (error) {
      console.error(userId, 'Error inserting risk:', error);
      console.log(user, data)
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
    const { id, title, description, severity, likelihood, status, launch, justification } = body;

    if (!id || !title) {
      return NextResponse.json({ error: 'ID and Title are required' }, { status: 400 });
    }

    const supabase = await createClient(request);
    const { data, error } = await supabase
      .from('risks')
      .update({
        title,
        description: description || null,
        severity: severity || 'Low', // Default per schema
        likelihood: likelihood || 'Low', // Default per schema
        status: status || 'identified', // Default per schema
        launch: launch || null, // Optional, must reference valid launches.id
        justification: justification || null,
      })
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
      .from('risks')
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
