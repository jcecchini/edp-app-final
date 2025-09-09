import { SupabaseClient } from '@supabase/supabase-js';
import { Calendar, User, MapPin } from 'lucide-react';

const formatTime = (timeStr: string | null) => {
    if (!timeStr) return '';
    return new Date(`1970-01-01T${timeStr}`).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export default async function NextShiftWidget({ supabase, personalId }: { supabase: SupabaseClient, personalId: number | bigint }) {
  const { data: nextShift } = await supabase
    .from('vista_horario_detallado')
    .select('*')
    .eq('personal_id', personalId)
    .gte('fecha', new Date().toISOString().split('T')[0])
    .order('fecha', { ascending: true })
    .order('hora_inicio', { ascending: true })
    .limit(1)
    .single();

  if (!nextShift) {
    return (
      <div className="p-6 bg-white rounded-xl shadow-sm">
        <h2 className="font-bold text-lg text-gray-800">Mi Próximo Turno</h2>
        <p className="mt-2 text-gray-500 text-center py-8">No tienes turnos programados.</p>
      </div>
    );
  }
  
  const shiftDate = new Date(nextShift.fecha).toLocaleDateString('es-ES', { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long' 
  });
  console.log('Data for Next Shift Widget:', nextShift); // <-- ADD THIS LINE
  return (
    <div className="bg-blue-600 text-white rounded-xl shadow-lg p-6">
      <h2 className="text-sm font-medium text-blue-200">Mi Próximo Turno</h2>
      <p className="text-3xl font-bold capitalize mt-2">
        {shiftDate}
      </p>
      
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-blue-500 pt-4">
        <div>
          <p className="text-xs text-blue-200">Cuándo</p>
          <div className="flex items-center mt-1">
            <Calendar className="w-4 h-4 mr-2" />
            <p className="font-semibold text-sm">{formatTime(nextShift.hora_inicio)} - {formatTime(nextShift.hora_fin)}</p>
          </div>
        </div>
        <div>
          <p className="text-xs text-blue-200">Qué</p>
          <div className="flex items-center mt-1">
            <User className="w-4 h-4 mr-2" />
            <p className="font-semibold text-sm">{nextShift.nombre_puesto}</p>
          </div>
        </div>
        <div>
          <p className="text-xs text-blue-200">Dónde</p>
          <div className="flex items-center mt-1">
            <MapPin className="w-4 h-4 mr-2" />
            <p className="font-semibold text-sm">{nextShift.nombre_instalacion}</p>
          </div>
        </div>
      </div>
    </div>
  );
}