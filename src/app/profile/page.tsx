import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import MyDocuments from '@/components/MyDocuments';
import ProfileDetails from '@/components/ProfileDetails';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase.from('tbl_personal').select('*').eq('auth_user_id', user.id).single();
  if (!profile) {
    return <div className="p-8">Error: Perfil de usuario no encontrado.</div>;
  }

  const { data: documents } = await supabase
    .from('tbl_personal_documentacion')
    .select(`*, tbl_personal_documentacion_tipo (documento)`)
    .eq('personal_id', profile.id);

  return (
    // We've added the background color and min-height classes here
    <div className="p-4 md:p-8 space-y-8 max-w-4xl mx-auto bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-900">Mi Perfil</h1>

      <ProfileDetails profile={profile} />

      <MyDocuments initialDocuments={documents || []} personalId={profile.id} />
    </div>
  );
}