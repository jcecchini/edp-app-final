import { SupabaseClient } from '@supabase/supabase-js';

// This helper function makes the dates look friendly (e.g., "Hoy", "Ayer")
const formatRelativeDate = (
  dateStr: string | null, 
  startTime: string | null, 
  endTime: string | null
) => {
  if (!dateStr || !startTime || !endTime) return '';
  
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  
  const date = new Date(dateStr);
  
  let dayString = '';
  if (date.toDateString() === today.toDateString()) {
    dayString = 'Hoy';
  } else if (date.toDateString() === yesterday.toDateString()) {
    dayString = 'Ayer';
  } else {
    // Format for other dates e.g. "28 ago"
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  }

  const formatTime = (timeStr: string) => 
    new Date(`1970-01-01T${timeStr}`).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  return `${dayString} ${formatTime(startTime)}-${formatTime(endTime)}`;
};


export default async function RecentActivity({ supabase }: { supabase: SupabaseClient }) {
  // Fetch the 5 most recent shifts from our view
  const { data: recentShifts, error } = await supabase
    .from('vista_horario_detallado')
    .select('*')
    .order('fecha', { ascending: false })
    .order('hora_inicio', { ascending: false })
    .limit(5);

  if (error) {
    console.error("Error fetching recent activity:", error);
    return <div>Error loading activity.</div>
  }
  
  return (
    <div className="p-5 bg-white rounded-xl shadow-sm">
      <h2 className="text-lg font-bold text-gray-800 mb-4">Actividad Reciente del Personal</h2>
      <div className="space-y-4">
        {recentShifts?.map((shift) => (
          <div key={shift.id_hora} className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-600">
                {shift.nombre_empleado?.substring(0, 2).toUpperCase()}
              </div>
              <div className="ml-3">
                <p className="font-semibold text-gray-900">{shift.nombre_empleado}</p>
                <p className="text-sm text-gray-500">{shift.nombre_puesto} • {shift.nombre_instalacion}</p>
              </div>
            </div>
            <div className="text-right">
                <p className="text-sm font-medium text-gray-800">
                    {formatRelativeDate(shift.fecha, shift.hora_inicio, shift.hora_fin)}
                </p>
                <span className="text-xs mt-1 inline-block px-2 py-1 bg-green-100 text-green-800 rounded-full font-semibold">Activo</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}