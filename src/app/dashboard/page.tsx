import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import AdminDashboard from '@/components/AdminDashboard'
import CoordinatorDashboard from '@/components/CoordinatorDashboard'
import EmployeeDashboard from '@/components/EmployeeDashboard'

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  // Get the role DIRECTLY from the user's session metadata
  const role = user.app_metadata.role || 'empleado';
  
  // Render the correct dashboard component based on the role
  switch (role) {
    case 'admin':
      return <AdminDashboard supabase={supabase} />;
    case 'coordinador':
      return <CoordinatorDashboard supabase={supabase} />;
    default:
      return <EmployeeDashboard supabase={supabase} />;
  }
}