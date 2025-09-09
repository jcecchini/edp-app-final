import { SupabaseClient } from '@supabase/supabase-js';
import { AlertTriangle } from 'lucide-react';
import Link from 'next/link';

// This helper function makes it easy to get dates for our queries
const getISODate = (offsetDays = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString();
};

export default async function AdminAlerts({ supabase }: { supabase: SupabaseClient }) {
  // Fetch data for all alerts at the same time for better performance
  const [
    { count: expiringDocsCount },
    { count: endingContractsCount },
    { count: unassignedShiftsCount },
  ] = await Promise.all([
    // Find documents expiring in the next 60 days
    supabase.from('tbl_personal_documentacion')
      .select('*', { count: 'exact', head: true })
      .lte('fecha_caducidad', getISODate(60))
      .gte('fecha_caducidad', getISODate()),
    // Find contracts ending in the next 30 days
    supabase.from('tbl_contratos')
      .select('*', { count: 'exact', head: true })
      .lte('fecha_fin', getISODate(30))
      .gte('fecha_fin', getISODate()),
    // Find unassigned shifts for the next 7 days
    supabase.from('tbl_horas')
      .select('*', { count: 'exact', head: true })
      .is('personal_id', null)
      .gte('fecha', getISODate())
      .lte('fecha', getISODate(7)),
  ]);

  const alerts = [
    { count: expiringDocsCount, text: 'Certificaciones a punto de caducar', href: '/admin/documents' },
    { count: endingContractsCount, text: 'Contratos finalizan en los próximos 30 días', href: '/admin/contracts' },
    { count: unassignedShiftsCount, text: 'Turnos sin asignar para esta semana', href: '/schedule' },
  ].filter(alert => alert.count > 0); // Only keep alerts that have a count > 0

  if (alerts.length === 0) {
    return null; // Don't show the widget if there are no alerts
  }

  return (
    <div className="p-5 bg-orange-50 border border-orange-200 rounded-xl shadow-sm">
      <div className="flex items-center mb-4">
        <AlertTriangle className="w-5 h-5 text-orange-600" />
        <h2 className="ml-2 text-lg font-bold text-gray-800">Alertas y Notificaciones</h2>
      </div>
      <ul className="space-y-3">
        {alerts.map((alert) => (
          <li key={alert.text} className="flex justify-between items-center text-sm text-gray-700">
            <span>
              <span className="font-bold text-orange-700">{alert.count}</span> {alert.text}
            </span>
            <Link href={alert.href} className="text-xs font-semibold text-blue-600 hover:underline">
              Ver más →
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}