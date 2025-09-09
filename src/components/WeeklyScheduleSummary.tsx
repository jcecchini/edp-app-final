import { SupabaseClient } from '@supabase/supabase-js';
import { Calendar } from 'lucide-react';

// Helper to get the start (Monday) and end (Sunday) of the current week
const getWeekRange = () => {
  const today = new Date();
  const dayOfWeek = today.getDay(); // Sunday = 0, Monday = 1, ...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() + diffToMonday);
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  return { start: startOfWeek.toISOString(), end: endOfWeek.toISOString() };
};

export default async function WeeklyScheduleSummary({ supabase }: { supabase: SupabaseClient }) {
  const { start, end } = getWeekRange();

  // Fetch all shifts that fall within the current week
  const { data: shifts, error } = await supabase
    .from('tbl_horas')
    .select('fecha')
    .gte('fecha', start)
    .lte('fecha', end);

  if (error) {
    console.error('Error fetching weekly shifts:', error);
    return <div>Error loading schedule summary.</div>;
  }

  // Initialize a counter for each day of the week (1=Mon, 2=Tue,..., 0=Sun)
  const shiftsByDay = new Map<number, number>([
    [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [0, 0]
  ]);

  // Count the shifts for each day
  shifts.forEach(shift => {
    if (shift.fecha) {
        const shiftDate = new Date(shift.fecha);
        const day = shiftDate.getDay();
        shiftsByDay.set(day, (shiftsByDay.get(day) || 0) + 1);
    }
  });
  
  const weekDays = [
    { name: 'Lun', dayIndex: 1 }, { name: 'Mar', dayIndex: 2 },
    { name: 'Mié', dayIndex: 3 }, { name: 'Jue', dayIndex: 4 },
    { name: 'Vie', dayIndex: 5 }, { name: 'Sáb', dayIndex: 6 },
    { name: 'Dom', dayIndex: 0 }
  ];

  return (
    <div className="p-5 bg-white rounded-xl shadow-sm">
      <div className="flex items-center mb-4">
        <Calendar className="w-5 h-5 text-gray-500" />
        <h2 className="ml-2 text-lg font-bold text-gray-800">Resumen del Horario Semanal</h2>
      </div>
      <div className="grid grid-cols-7 gap-2 md:gap-4 text-center">
        {weekDays.map(({name, dayIndex}) => (
          <div key={name} className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm font-semibold text-gray-600">{name}</p>
            <p className="mt-2 text-xl font-bold text-gray-900">{shiftsByDay.get(dayIndex)}</p>
            <p className="text-xs text-gray-500">turnos</p>
          </div>
        ))}
      </div>
    </div>
  );
}