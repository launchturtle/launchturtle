import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createClient } from '../../../utils/supabase/server';
import { clerkClient } from '@clerk/nextjs/server';
import type { NextRequest } from 'next/server';

async function getUserEmail(userId: string | null): Promise<string> {
  if (!userId) return 'Unknown';
  try {
    const client = await clerkClient();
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
    
    // First, get all launches
    const { data: launchesData, error: launchesError } = await supabase
      .from('launches')
      .select('id, created_at, created_by, title, date, description, location')
      .order('id', { ascending: true });

    if (launchesError) {
      console.error('Launches fetch error:', launchesError);
      return NextResponse.json({ error: launchesError.message }, { status: 500 });
    }

    if (!launchesData || launchesData.length === 0) {
      return NextResponse.json({ data: [] }, { status: 200 });
    }

    // Get all launch IDs for filtering related data
    const launchIds = launchesData.map(l => l.id);

    // Get risks for all launches
    const { data: risksData, error: risksError } = await supabase
      .from('risks')
      .select('id, title, description, severity, launch')
      .in('launch', launchIds);

    if (risksError) {
      console.error('Risks fetch error:', risksError);
      // Continue without risks rather than failing entirely
    }

    // Get checklists for all launches  
    const { data: checklistsData, error: checklistsError } = await supabase
      .from('checklists')
      .select('id, title, description, launch')
      .in('launch', launchIds);

    if (checklistsError) {
      console.error('Checklists fetch error:', checklistsError);
      // Continue without checklists rather than failing entirely
    }

    // Get checks for all checklists to compute completion
    const checklistIds = checklistsData ? checklistsData.map(cl => cl.id) : [];
    let checksByChecklist = new Map<number, boolean[]>();
    if (checklistIds.length > 0) {
      const { data: checksData, error: checksError } = await supabase
        .from('checks')
        .select('checklist, completed')
        .in('checklist', checklistIds);

      if (checksError) {
        console.error('Checks fetch error:', checksError);
      } else if (checksData) {
        checksData.forEach(ch => {
          if (!checksByChecklist.has(ch.checklist)) {
            checksByChecklist.set(ch.checklist, []);
          }
          checksByChecklist.get(ch.checklist)!.push(ch.completed);
        });
      }
    }

    // Group risks and checklists by launch ID
    const risksByLaunch = new Map<number, any[]>();
    const checklistsByLaunch = new Map<number, any[]>();

    // Process risks
    if (risksData) {
      risksData.forEach(risk => {
        if (risk.launch) {
          if (!risksByLaunch.has(risk.launch)) {
            risksByLaunch.set(risk.launch, []);
          }
          risksByLaunch.get(risk.launch)!.push({
            id: risk.id.toString(),
            title: risk.title || 'Untitled Risk',
            description: risk.description || '',
            severity: risk.severity || 'medium',
            launch_id: risk.launch.toString()
          });
        }
      });
    }

    // Process checklists
    if (checklistsData) {
      checklistsData.forEach(checklist => {
        if (checklist.launch) {
          if (!checklistsByLaunch.has(checklist.launch)) {
            checklistsByLaunch.set(checklist.launch, []);
          }
          const comps = checksByChecklist.get(checklist.id) || [];
          const completed = comps.length > 0 ? comps.every(b => b) : false;
          checklistsByLaunch.get(checklist.launch)!.push({
            id: checklist.id.toString(),
            title: checklist.title || 'Untitled Checklist',
            description: checklist.description || '',
            completed,
            launch_id: checklist.launch.toString()
          });
        }
      });
    }

    // Map the final data structure
    const mappedData = await Promise.all(
      launchesData.map(async (launch) => ({
        id: launch.id.toString(),
        title: launch.title || 'Untitled Launch',
        date: launch.date,
        description: launch.description || '',
        location: launch.location || '',
        created_at: launch.created_at,
        created_by: await getUserEmail(launch.created_by),
        risks: risksByLaunch.get(launch.id) || [],
        checklists: checklistsByLaunch.get(launch.id) || [],
      }))
    );

    return NextResponse.json({ data: mappedData }, { status: 200 });
  } catch (error) {
    console.error('GET launches error:', error);
    return NextResponse.json({ 
      error: 'Internal Server Error', 
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, date, description, location, risks, checklists } = body;

    if (!title || !date) {
      return NextResponse.json({ error: 'Title and date are required' }, { status: 400 });
    }

    const supabase = await createClient(request);

    // Insert launch
    const { data: launchData, error: launchError } = await supabase
      .from('launches')
      .insert({
        title,
        date,
        description: description || null,
        location: location || null,
        created_by: userId,
      })
      .select()
      .single();

    if (launchError) {
      console.error('Launch insert error:', launchError);
      return NextResponse.json({ error: launchError.message }, { status: 500 });
    }

    const launchId = launchData.id;

    // Update risks to associate with the new launch
    let risksData: any[] = [];
    if (risks && Array.isArray(risks)) {
      const riskIds = risks.map((r: string) => Number(r));
      if (riskIds.length) {
        const { error: riskError } = await supabase
          .from('risks')
          .update({ launch: launchId })
          .in('id', riskIds);
        if (riskError) console.error('Risk update error:', riskError);
      }
    }

    // Update checklists to associate with the new launch
    let checklistsData: any[] = [];
    if (checklists && Array.isArray(checklists)) {
      const checklistIds = checklists.map((c: string) => Number(c));
      if (checklistIds.length) {
        const { error: checklistError } = await supabase
          .from('checklists')
          .update({ launch: launchId })
          .in('id', checklistIds);
        if (checklistError) console.error('Checklist update error:', checklistError);
      }
    }

    // Fetch associated risks and checklists
    const { data: fetchedRisks } = await supabase
      .from('risks')
      .select('id, title, description, severity')
      .eq('launch', launchId);

    risksData = (fetchedRisks || []).map(r => ({
      id: r.id.toString(),
      title: r.title || 'Untitled Risk',
      description: r.description || '',
      severity: r.severity || 'Low',
      launch_id: launchId.toString(),
    }));

    const { data: fetchedChecklists } = await supabase
      .from('checklists')
      .select('id, title, description')
      .eq('launch', launchId);

    // Fetch checks for fetched checklists to compute completed
    const fetchedChecklistIds = fetchedChecklists ? fetchedChecklists.map(cl => cl.id) : [];
    let fetchedChecksByChecklist = new Map<number, boolean[]>();
    if (fetchedChecklistIds.length > 0) {
      const { data: fetchedChecksData } = await supabase
        .from('checks')
        .select('checklist, completed')
        .in('checklist', fetchedChecklistIds);

      if (fetchedChecksData) {
        fetchedChecksData.forEach(ch => {
          if (!fetchedChecksByChecklist.has(ch.checklist)) {
            fetchedChecksByChecklist.set(ch.checklist, []);
          }
          fetchedChecksByChecklist.get(ch.checklist)!.push(ch.completed);
        });
      }
    }

    checklistsData = (fetchedChecklists || []).map(c => {
      const comps = fetchedChecksByChecklist.get(c.id) || [];
      const completed = comps.length > 0 ? comps.every(b => b) : false;
      return {
        id: c.id.toString(),
        title: c.title || 'Untitled Checklist',
        description: c.description || '',
        completed,
        launch_id: launchId.toString(),
      };
    });

    const mappedData = {
      id: launchData.id.toString(),
      title: launchData.title,
      date: launchData.date,
      description: launchData.description || '',
      location: launchData.location || '',
      created_at: launchData.created_at,
      created_by: await getUserEmail(launchData.created_by),
      risks: risksData,
      checklists: checklistsData,
    };

    return NextResponse.json({ data: mappedData }, { status: 200 });
  } catch (error) {
    console.error('POST launches error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, title, date, description, location, risks, checklists } = body;

    if (!id || !title || !date) {
      return NextResponse.json({ error: 'ID, title, and date are required' }, { status: 400 });
    }

    const supabase = await createClient(request);

    // Update launch
    const { data: launchData, error: launchError } = await supabase
      .from('launches')
      .update({
        title,
        date,
        description: description || null,
        location: location || null,
      })
      .eq('id', id)
      .select()
      .single();

    if (launchError) {
      console.error('Launch update error:', launchError);
      return NextResponse.json({ error: launchError.message }, { status: 500 });
    }

    // Handle risks update
    let risksData: any[] = [];
    if (risks !== undefined) {
      // Get current risks
      const { data: currentRisks } = await supabase
        .from('risks')
        .select('id')
        .eq('launch', id);
      const currentIds = currentRisks?.map(r => r.id) || [];

      const newIds = risks.map((r: string) => Number(r));

      // Set null for removed risks
      const removedIds = currentIds.filter(cid => !newIds.includes(cid));
      if (removedIds.length) {
        const { error } = await supabase
          .from('risks')
          .update({ launch: null })
          .in('id', removedIds);
        if (error) console.error('Risks remove error:', error);
      }

      // Set launch for new/kept risks
      if (newIds.length) {
        const { error } = await supabase
          .from('risks')
          .update({ launch: id })
          .in('id', newIds);
        if (error) console.error('Risks update error:', error);
      }
    }

    // Handle checklists update
    let checklistsData: any[] = [];
    if (checklists !== undefined) {
      // Get current checklists
      const { data: currentChecklists } = await supabase
        .from('checklists')
        .select('id')
        .eq('launch', id);
      const currentIds = currentChecklists?.map(c => c.id) || [];

      const newIds = checklists.map((c: string) => Number(c));

      // Set null for removed checklists
      const removedIds = currentIds.filter(cid => !newIds.includes(cid));
      if (removedIds.length) {
        const { error } = await supabase
          .from('checklists')
          .update({ launch: null })
          .in('id', removedIds);
        if (error) console.error('Checklists remove error:', error);
      }

      // Set launch for new/kept checklists
      if (newIds.length) {
        const { error } = await supabase
          .from('checklists')
          .update({ launch: id })
          .in('id', newIds);
        if (error) console.error('Checklists update error:', error);
      }
    }

    // Fetch associated risks and checklists
    const { data: fetchedRisks } = await supabase
      .from('risks')
      .select('id, title, description, severity')
      .eq('launch', id);

    risksData = (fetchedRisks || []).map(r => ({
      id: r.id.toString(),
      title: r.title || 'Untitled Risk',
      description: r.description || '',
      severity: r.severity || 'Low',
      launch_id: id.toString(),
    }));

    const { data: fetchedChecklists } = await supabase
      .from('checklists')
      .select('id, title, description')
      .eq('launch', id);

    // Fetch checks for fetched checklists to compute completed
    const fetchedChecklistIds = fetchedChecklists ? fetchedChecklists.map(cl => cl.id) : [];
    let fetchedChecksByChecklist = new Map<number, boolean[]>();
    if (fetchedChecklistIds.length > 0) {
      const { data: fetchedChecksData } = await supabase
        .from('checks')
        .select('checklist, completed')
        .in('checklist', fetchedChecklistIds);

      if (fetchedChecksData) {
        fetchedChecksData.forEach(ch => {
          if (!fetchedChecksByChecklist.has(ch.checklist)) {
            fetchedChecksByChecklist.set(ch.checklist, []);
          }
          fetchedChecksByChecklist.get(ch.checklist)!.push(ch.completed);
        });
      }
    }

    checklistsData = (fetchedChecklists || []).map(c => {
      const comps = fetchedChecksByChecklist.get(c.id) || [];
      const completed = comps.length > 0 ? comps.every(b => b) : false;
      return {
        id: c.id.toString(),
        title: c.title || 'Untitled Checklist',
        description: c.description || '',
        completed,
        launch_id: id.toString(),
      };
    });

    const mappedData = {
      id: launchData.id.toString(),
      title: launchData.title,
      date: launchData.date,
      description: launchData.description || '',
      location: launchData.location || '',
      created_at: launchData.created_at,
      created_by: await getUserEmail(launchData.created_by),
      risks: risksData,
      checklists: checklistsData,
    };

    return NextResponse.json({ data: mappedData }, { status: 200 });
  } catch (error) {
    console.error('PUT launches error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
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

    // Disassociate risks
    const { error: risksUpdateError } = await supabase
      .from('risks')
      .update({ launch: null })
      .eq('launch', id);

    if (risksUpdateError) {
      console.error('Risks update error:', risksUpdateError);
    }

    // Disassociate checklists
    const { error: checklistsUpdateError } = await supabase
      .from('checklists')
      .update({ launch: null })
      .eq('launch', id);

    if (checklistsUpdateError) {
      console.error('Checklists update error:', checklistsUpdateError);
    }

    // Delete the launch
    const { error: launchDeleteError } = await supabase
      .from('launches')
      .delete()
      .eq('id', id);

    if (launchDeleteError) {
      console.error('Launch delete error:', launchDeleteError);
      return NextResponse.json({ error: launchDeleteError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('DELETE launches error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';