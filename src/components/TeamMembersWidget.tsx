import { SupabaseClient } from '@supabase/supabase-js';

export default async function TeamMembersWidget({ supabase, teamMemberIds }: { supabase: SupabaseClient, teamMemberIds: (number | bigint)[] }) {
  // Fetch the names and job titles for the team members from our view
  const { data: teamMembers } = await supabase
    .from('vista_personal_activo')
    .select('nombre_personal, puesto_actual')
    .in('personal_id', teamMemberIds);

  return (
    <div className="p-5 bg-white rounded-xl shadow-sm">
      <h3 className="font-bold text-gray-800">Mi Equipo</h3>
      <p className="text-sm text-gray-500 mb-4">Empleados disponibles</p>
      <div className="space-y-3">
        {teamMembers?.map((member, index) => (
          <div key={index} className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-600 text-xs">
              {member.nombre_personal?.substring(0, 2).toUpperCase()}
            </div>
            <div className="ml-3">
              <p className="font-semibold text-sm text-gray-900">{member.nombre_personal}</p>
              <p className="text-xs text-gray-500">{member.puesto_actual}</p>
            </div>
          </div>
        ))}
      </div>
      <button className="w-full mt-4 py-2 text-sm font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100">
        Ver Todo el Equipo
      </button>
    </div>
  );
}