import { SupabaseClient } from '@supabase/supabase-js';
import { Award, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default async function MyCertificationsWidget({ supabase, personalId }: { supabase: SupabaseClient, personalId: number | bigint }) {
  // Fetch documents and their types for the logged-in user
  const { data: documents } = await supabase
    .from('tbl_personal_documentacion')
    .select(`
      fecha_caducidad,
      tbl_personal_documentacion_tipo (
        documento
      )
    `)
    .eq('personal_id', personalId);

  return (
    <div className="p-5 bg-white rounded-xl shadow-sm">
      <div className="flex items-center mb-4">
        <Award className="w-5 h-5 text-gray-500" />
        <h3 className="ml-2 font-bold text-gray-800">Mis Documentos</h3>
      </div>
      <div className="space-y-3">
        {documents && documents.length > 0 ? (
          documents.map((doc: any, index: number) => {
            const expirationDate = doc.fecha_caducidad ? new Date(doc.fecha_caducidad) : null;
            const daysUntilExpiration = expirationDate ? Math.ceil((expirationDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : null;
            const isExpiringSoon = daysUntilExpiration !== null && daysUntilExpiration < 60;

            return (
              <div key={index} className={`p-3 rounded-lg flex items-start ${isExpiringSoon ? 'bg-red-50 border border-red-200' : 'bg-gray-50'}`}>
                {isExpiringSoon && <AlertTriangle className="w-4 h-4 mr-3 mt-0.5 text-red-500 flex-shrink-0" />}
                <div className="flex-grow">
                  <p className="font-semibold text-sm text-gray-800">{doc.tbl_personal_documentacion_tipo.documento}</p>
                  <p className={`text-xs ${isExpiringSoon ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>
                    {expirationDate ? `Caduca: ${expirationDate.toLocaleDateString('es-ES')}` : 'No caduca'}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">No hay documentos subidos.</p>
        )}
      </div>
      <Link href="/profile">
        <button className="w-full mt-4 py-2 text-sm font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100">
          Gestionar Documentos
        </button>
      </Link>
    </div>
  );
}