import { SupabaseClient } from '@supabase/supabase-js';
import KpiCard from './KpiCard';
import AdminAlerts from './AdminAlerts';
import WeeklyScheduleSummary from './WeeklyScheduleSummary';
import RecentActivity from './RecentActivity'; // <-- Import the new component
import { Briefcase, Clock, Users, UserPlus } from 'lucide-react';

export default async function AdminDashboard({ supabase }: { supabase: SupabaseClient }) {
  
  const { count: activeContractsCount } = await supabase
    .from('tbl_contratos')
    .select('*', { count: 'exact', head: true })
    .eq('activo', true);

  const { count: managedEmployeesCount } = await supabase
    .from('tbl_personal')
    .select('*', { count: 'exact', head: true })
    .eq('activo', true);

  const weeklyHours = 437; 
  const unstaffedPositions = 8; 

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-900">Centro de Mando</h1>
      <p className="text-gray-600">Vista general de la administración de RRHH.</p>

      <div className="grid grid-cols-1 gap-6 mt-8 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Contratos Activos" value={activeContractsCount ?? 0} description="centros deportivos" icon={<Briefcase className="w-6 h-6 text-blue-500" />} />
        <KpiCard title="Horas Registradas (Esta Semana)" value={`${weeklyHours} horas`} description="+23 horas vs semana anterior" icon={<Clock className="w-6 h-6 text-green-500" />} />
        <KpiCard title="Empleados Gestionados" value={managedEmployeesCount ?? 0} description="en todos los centros" icon={<Users className="w-6 h-6 text-purple-500" />} />
        <KpiCard title="Puestos sin Cubrir" value={`${unstaffedPositions} puestos`} description="requieren contratación urgente" icon={<UserPlus className="w-6 h-6 text-red-500" />} />
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-2 space-y-6">
          <WeeklyScheduleSummary supabase={supabase} />
          <RecentActivity supabase={supabase} /> {/* <-- Add the new component here */}
        </div>

        <div className="space-y-6">
          <AdminAlerts supabase={supabase} />
        </div>

      </div>
    </div>
  );
}