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

export default async function ShiftPoolWidget({ supabase }: { supabase: SupabaseClient }) {
  const { start, end } = getWeekRange();
  // Fetch open shifts for the week from our view
  const { data: openShifts } = await supabase
    .from('vista_horario_detallado')
    .select('*')
    .is('nombre_empleado', null)
    .gte('fecha', start)
    .lte('fecha', end)
    .limit(3);

  return (
    <div className="p-5 bg-white rounded-xl shadow-sm">
      <h3 className="font-bold text-gray-800">Bolsa de Turnos</h3>
      <p className="text-sm text-gray-500 mb-4">Turnos disponibles para asignar</p>
      <div className="space-y-3">
        {openShifts?.map(shift => (
          <div key={shift.id_hora} className="p-3 bg-gray-50 rounded-lg">
              <p className="font-semibold text-sm text-gray-900">{shift.nombre_puesto}</p>
              <p className="text-xs text-gray-500">{shift.nombre_instalacion}</p>
              <div className="flex justify-between items-center mt-2">
                <p className="text-xs text-gray-600">{new Date(shift.fecha).toLocaleDateString('es-ES', { weekday: 'long' })}</p>
                <button className="px-3 py-1 text-xs font-bold text-white bg-blue-600 rounded-full hover:bg-blue-700">+ Asignar</button>
              </div>
          </div>
        ))}
        {openShifts?.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No hay turnos sin asignar.</p>}
      </div>
    </div>
  );
}