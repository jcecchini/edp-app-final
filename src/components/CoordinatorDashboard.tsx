import { SupabaseClient } from '@supabase/supabase-js';
import KpiCard from './KpiCard';
import CoordinatorSchedule from './CoordinatorSchedule';
import TeamMembersWidget from './TeamMembersWidget'; // <-- Import new component
import ShiftPoolWidget from './ShiftPoolWidget'; // <-- Import new component
import { Users, CalendarX, Clock, UserX } from 'lucide-react';

export default async function CoordinatorDashboard({ supabase }: { supabase: SupabaseClient }) {
  const { data: { user } } = await supabase.auth.getUser();
  const { data: coordinatorProfile } = await supabase.from('tbl_personal').select('id').eq('auth_user_id', user?.id).single();
  const coordinatorId = coordinatorProfile?.id;

  if (!coordinatorId) { return <div className="p-8">Could not find coordinator profile.</div>; }

  const { data: teamMembers } = await supabase.from('tbl_personal').select('id').eq('coordinator_id', coordinatorId);
  const teamMemberIds = teamMembers?.map(member => member.id) || [];
  
  // (We can remove the other data fetching for now, as the widgets will handle it)

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-900">Portal del Coordinador</h1>
      
      {/* We'll pass the teamMemberIds to the KPI cards in a future step */}
      <div className="grid grid-cols-1 gap-6 mt-8 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard title="Miembros del Equipo" value={teamMemberIds.length} description="Empleados activos" icon={<Users className="w-6 h-6 text-blue-500" />} />
          <KpiCard title="Turnos sin Asignar" value={"4 turnos"} description="Esta semana" icon={<CalendarX className="w-6 h-6 text-red-500" />} />
          <KpiCard title="Horas Programadas" value={"162 horas"} description="Total para el equipo" icon={<Clock className="w-6 h-6 text-green-500" />} />
          <KpiCard title="Ausencias Hoy" value={0} description="Miembros del equipo" icon={<UserX className="w-6 h-6 text-orange-500" />} />
      </div>

      {/* Main content area with two columns */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (Schedule) */}
        <div className="lg:col-span-2">
            <CoordinatorSchedule supabase={supabase} teamMemberIds={teamMemberIds} />
        </div>

        {/* Right Column (Widgets) */}
        <div className="space-y-6">
            <TeamMembersWidget supabase={supabase} teamMemberIds={teamMemberIds} />
            <ShiftPoolWidget supabase={supabase} />
        </div>

      </div>
    </div>
  );
}