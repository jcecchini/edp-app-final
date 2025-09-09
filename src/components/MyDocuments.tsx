'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { FileText, UploadCloud } from 'lucide-react';

// Update the shape of our objects
type DocumentType = {
  id: number;
  documento: string;
  periodo_validez_meses: number | null; // <-- Added
};
type Document = {
  fecha_caducidad: string | null;
  tbl_personal_documentacion_tipo: {
    documento: string;
  };
};

export default function MyDocuments({ 
  initialDocuments, 
  personalId 
}: { 
  initialDocuments: Document[], 
  personalId: number | bigint 
}) {
  const [showModal, setShowModal] = useState(false);
  const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedType, setSelectedType] = useState('');
  
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    const fetchDocumentTypes = async () => {
      // Now fetching the validity period too
      const { data } = await supabase.from('tbl_personal_documentacion_tipo').select('*');
      if (data) setDocumentTypes(data);
    };
    fetchDocumentTypes();
  }, [supabase]);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !selectedType || !personalId) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // --- Automatic Expiration Date Logic ---
    const documentType = documentTypes.find(dt => dt.id === parseInt(selectedType));
    let expirationDate: string | null = null;
    if (documentType && documentType.periodo_validez_meses) {
      const today = new Date();
      expirationDate = new Date(today.setMonth(today.getMonth() + documentType.periodo_validez_meses)).toISOString();
    }
    // If periodo_validez_meses is NULL, expirationDate remains NULL.

    // 1. Upload the file to Supabase Storage
    const filePath = `${user.id}/${Date.now()}-${selectedFile.name}`;
    const { error: uploadError } = await supabase.storage
      .from('documentos_personal')
      .upload(filePath, selectedFile);

    if (uploadError) {
      alert('Error uploading file: ' + uploadError.message);
      return;
    }

    // 2. Save the metadata to the database, now with the calculated date
    const { error: dbError } = await supabase
      .from('tbl_personal_documentacion')
      .insert({
        personal_id: personalId,
        personal_documentacion_tipo_id: parseInt(selectedType),
        fecha_caducidad: expirationDate, // <-- Use the calculated date
        archivo_url: filePath,
        fecha: new Date().toISOString() // Set the submission date
      });
    
    if (dbError) {
      alert('Error saving document details: ' + dbError.message);
    } else {
      setShowModal(false);
      router.refresh(); 
    }
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm">
      <div className="flex items-center justify-between mb-4 border-b pb-4">
        {/* ... Header and List of existing documents ... */}
        <div className="flex items-center">
            <FileText className="w-6 h-6 text-gray-500" />
            <h2 className="ml-3 text-xl font-bold text-gray-800">Mis Documentos</h2>
        </div>
        <button onClick={() => setShowModal(true)} className="px-4 py-2 text-sm font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700">
            Subir Documento
        </button>
      </div>
       {/* ... The rest of the component to display the documents list remains the same ... */}
       <div className="space-y-4">
          {initialDocuments && initialDocuments.length > 0 ? (
            initialDocuments.map((doc: any, index: number) => (
              <div key={index} className="p-4 bg-gray-50 border rounded-lg flex justify-between items-center">
                <div>
                  <p className="font-semibold">{doc.tbl_personal_documentacion_tipo?.documento || 'Documento'}</p>
                  <p className="text-xs text-gray-500">
                    {doc.fecha_caducidad ? `Caduca: ${new Date(doc.fecha_caducidad).toLocaleDateString('es-ES')}` : 'No caduca'}
                  </p>
                </div>
                <button className="text-sm font-semibold text-blue-600 hover:underline">Ver</button>
              </div>
            ))
          ) : (
            <p className="text-gray-500">No tienes documentos subidos.</p>
          )}
        </div>


      {/* Upload Modal - The expiration date input is now gone */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Subir Nuevo Documento</h3>
            <form onSubmit={handleUpload}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="docType" className="block text-sm font-medium text-gray-700">Tipo de Documento</label>
                  <select id="docType" value={selectedType} onChange={e => setSelectedType(e.target.value)} required className="w-full mt-1 p-2 border rounded-md">
                    <option value="" disabled>Selecciona un tipo...</option>
                    {documentTypes.map(type => <option key={type.id} value={type.id}>{type.documento}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="fileUpload" className="block text-sm font-medium text-gray-700">Archivo</label>
                  <input type="file" id="fileUpload" onChange={e => setSelectedFile(e.target.files ? e.target.files[0] : null)} required className="w-full mt-1" />
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 bg-gray-200 rounded-md">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md">Subir</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}