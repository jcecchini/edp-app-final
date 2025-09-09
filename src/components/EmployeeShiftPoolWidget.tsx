import { SupabaseClient } from '@supabase/supabase-js';
import { ClipboardPlus } from 'lucide-react';

export default async function EmployeeShiftPoolWidget({ supabase }: { supabase: SupabaseClient }) {
  const { data: openShifts } = await supabase
    .from('vista_horario_detallado')
    .select('id_hora, nombre_puesto, nombre_instalacion, fecha')
    .is('nombre_empleado', null)
    .gte('fecha', new Date().toISOString())
    .limit(3);

  return (
    <div className="p-5 bg-white rounded-xl shadow-sm">
      <div className="flex items-center mb-4">
        <ClipboardPlus className="w-5 h-5 text-gray-500" />
        <h3 className="ml-2 font-bold text-gray-800">Bolsa de Turnos</h3>
      </div>
      <div className="space-y-3">
        {openShifts?.map(shift => (
          <div key={shift.id_hora} className="p-3 bg-gray-50 rounded-lg flex justify-between items-center">
            <div>
              <p className="font-semibold text-sm text-gray-900">{shift.nombre_puesto}</p>
              <p className="text-xs text-gray-500">{shift.nombre_instalacion}</p>
            </div>
            <button className="px-3 py-1 text-xs font-bold text-white bg-green-600 rounded-full hover:bg-green-700">Solicitar</button>
          </div>
        ))}
        {openShifts?.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No hay turnos disponibles.</p>}
      </div>
    </div>
  );
}