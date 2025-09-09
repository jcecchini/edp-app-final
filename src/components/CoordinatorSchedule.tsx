import { SupabaseClient } from '@supabase/supabase-js';

// Helper to get the start (Monday) and end (Sunday) of the current week
const getWeekRange = () => {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() + diffToMonday);
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  return { start: startOfWeek.toISOString(), end: endOfWeek.toISOString() };
};

// A small helper to format time nicely (e.g., 16:00)
const formatTime = (timeStr: string | null) => {
    if (!timeStr) return '';
    return new Date(`1970-01-01T${timeStr}`).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export default async function CoordinatorSchedule({ supabase, teamMemberIds }: { supabase: SupabaseClient, teamMemberIds: (number | bigint)[] }) {
  const { start, end } = getWeekRange();

  // Fetch shifts for the team for the current week from our view
  const { data: teamShifts } = await supabase
    .from('vista_horario_detallado')
    .select('*')
    .in('personal_id', teamMemberIds)
    .gte('fecha', start)
    .lte('fecha', end)
    .order('hora_inicio');

  // Also fetch any unassigned shifts for the week
  const { data: unassignedShifts } = await supabase
    .from('vista_horario_detallado')
    .select('*')
    .is('personal_id', null)
    .gte('fecha', start)
    .lte('fecha', end)
    .order('hora_inicio');

  const allShifts = [...(teamShifts || []), ...(unassignedShifts || [])];
  
  // Group all shifts by their day of the week
  const shiftsByDay: { [key: number]: typeof allShifts } = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  allShifts.forEach(shift => {
    if (shift.fecha) {
        const dayIndex = new Date(shift.fecha).getUTCDay();
        shiftsByDay[dayIndex]?.push(shift);
    }
  });
  
  const weekDays = [
    { name: 'Lunes', dayIndex: 1 }, { name: 'Martes', dayIndex: 2 },
    { name: 'Miércoles', dayIndex: 3 }, { name: 'Jueves', dayIndex: 4 },
    { name: 'Viernes', dayIndex: 5 }, { name: 'Sábado', dayIndex: 6 },
    { name: 'Domingo', dayIndex: 0 }
  ];

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm">
      <h2 className="text-xl font-bold text-gray-800">Centro de Mando del Equipo</h2>
      <p className="text-sm text-gray-500 mb-4">Vista semanal de turnos y asignaciones</p>
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
        {weekDays.map(({name, dayIndex}) => (
          <div key={name} className="bg-gray-50 p-3 rounded-lg min-h-[100px]">
            <p className="font-bold text-center text-sm text-gray-700">{name}</p>
            <div className="mt-2 space-y-2">
              {shiftsByDay[dayIndex]?.map(shift => (
                 <div key={shift.id_hora} className={`p-2 rounded-lg border-l-4 text-xs ${shift.nombre_empleado ? 'bg-blue-50 border-blue-500' : 'bg-red-50 border-red-500'}`}>
                   <p className="font-bold">{shift.nombre_empleado || 'Sin asignar'}</p>
                   <p className="text-gray-600">{shift.nombre_instalacion}</p>
                   <p className="text-gray-600 mt-1">{formatTime(shift.hora_inicio)} - {formatTime(shift.hora_fin)}</p>
                 </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}