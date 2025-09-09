import { SupabaseClient } from '@supabase/supabase-js';
import { Download } from 'lucide-react';

export default async function MyPayslipsWidget({ supabase, dni }: { supabase: SupabaseClient, dni: string | null }) {
  if (!dni) return null;

  const { data: payslips } = await supabase
    .from('vista_nomina_detallada')
    .select('id_nomina, fecha_nomina')
    .eq('dni', dni)
    .order('fecha_nomina', { ascending: false })
    .limit(3);

  return (
    <div className="p-5 bg-white rounded-xl shadow-sm">
      <div className="flex items-center mb-4">
        <Download className="w-5 h-5 text-gray-500" />
        <h3 className="ml-2 font-bold text-gray-800">Últimas Nóminas</h3>
      </div>
      <div className="space-y-3">
        {payslips?.map(slip => (
          <div key={slip.id_nomina} className="p-3 bg-gray-50 rounded-lg flex justify-between items-center">
            <p className="font-semibold text-sm text-gray-900">
              {new Date(slip.fecha_nomina).toLocaleString('es-ES', { month: 'long', year: 'numeric' })}
            </p>
            <button className="p-2 text-gray-500 hover:text-blue-600"><Download className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}