import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import ScheduleCalendar from '@/components/ScheduleCalendar';

export const dynamic = 'force-dynamic';

// A helper to get a date from the URL or default to today
const getDateFromParams = (searchParams: { year?: string; month?: string; day?: string }) => {
  const year = searchParams.year ? parseInt(searchParams.year) : new Date().getFullYear();
  const month = searchParams.month ? parseInt(searchParams.month) - 1 : new Date().getMonth();
  const day = searchParams.day ? parseInt(searchParams.day) : new Date().getDate();
  return new Date(year, month, day);
};

export default async function SchedulePage({ 
  searchParams 
}: { 
  searchParams: { view?: 'month' | 'week'; year?: string; month?: string; day?: string } 
}) {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase.from('tbl_personal').select('id, role').eq('auth_user_id', user.id).single();
  if (!profile) {
    return <div className="p-8">Error: Perfil de usuario no encontrado.</div>;
  }
  
  const currentDate = getDateFromParams(searchParams);
  const viewMode = searchParams.view || 'month';

  // --- Date Range Logic ---
  let startDate, endDate;
  if (viewMode === 'week') {
    const dayOfWeek = currentDate.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    startDate = new Date(currentDate);
    startDate.setDate(currentDate.getDate() + diffToMonday);
    endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
  } else { // Month view
    startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  }

  let query = supabase.from('vista_horario_detallado').select('*')
    .gte('fecha', startDate.toISOString())
    .lte('fecha', endDate.toISOString())
    .order('fecha', { ascending: true });

  if (profile.role === 'empleado') {
    query = query.eq('personal_id', profile.id);
  } else if (profile.role === 'coordinador') {
    const { data: teamMembers } = await supabase.from('tbl_personal').select('id').eq('coordinator_id', profile.id);
    const teamMemberIds = teamMembers?.map(m => m.id) || [];
    teamMemberIds.push(profile.id);
    query = query.in('personal_id', teamMemberIds);
  }

  const { data: shifts } = await query;
  
  return (
    <div className="p-4 md:p-8">
      <ScheduleCalendar 
        initialShifts={shifts || []} 
        initialDate={currentDate}
        initialView={viewMode}
      />
    </div>
  );
}