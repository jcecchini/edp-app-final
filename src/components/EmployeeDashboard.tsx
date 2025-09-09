import { SupabaseClient } from '@supabase/supabase-js';
import Header from './Header';
import NextShiftWidget from './NextShiftWidget';
import EmployeeCalendarWidget from './EmployeeCalendarWidget';
import MyCertificationsWidget from './MyCertificationsWidget';
import EmployeeShiftPoolWidget from './EmployeeShiftPoolWidget';
import MyPayslipsWidget from './MyPayslipsWidget';
import NavTabs from './NavTabs'; // <-- Import the new component

export default async function EmployeeDashboard({ supabase }: { supabase: SupabaseClient }) {
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('tbl_personal').select('id, personal, dni').eq('auth_user_id', user?.id).single();

  if (!profile) {
    return <div className="p-8">No se encontró el perfil del empleado.</div>;
  }
  
  const firstName = profile.personal?.split(' ')[0] || '';

  return (
    <div>
      <Header />
      <main className="p-4 md:p-8">
        <h1 className="text-3xl font-bold text-gray-900">¡Bienvenido de vuelta, {firstName}!</h1>
        <p className="text-gray-600">Aquí está tu resumen de RRHH.</p>
        
        <div className="mt-8 space-y-6">
          <NextShiftWidget supabase={supabase} personalId={profile.id} />

          {/* Add the NavTabs component here */}
          <NavTabs />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <EmployeeCalendarWidget supabase={supabase} personalId={profile.id} />
            </div>
            <div className="space-y-6">
              <MyCertificationsWidget supabase={supabase} personalId={profile.id} />
              <EmployeeShiftPoolWidget supabase={supabase} />
              <MyPayslipsWidget supabase={supabase} dni={profile.dni} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}