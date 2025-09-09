'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { User } from 'lucide-react';

// Define a type for the profile data we expect
type Profile = {
  id: number;
  personal: string | null;
  dni: string | null;
  email: string | null;
  telefono: string | null;
  direccion: string | null;
  codigo_postal: string | null;
  localidad: string | null;
  provincia: string | null;
};

export default function ProfileDetails({ profile }: { profile: Profile }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    telefono: profile.telefono || '',
    email: profile.email || '',
    direccion: profile.direccion || '',
  });

  const supabase = createClient();
  const router = useRouter();

  const handleSave = async () => {
    const { error } = await supabase
      .from('tbl_personal')
      .update({
        telefono: formData.telefono,
        email: formData.email,
        direccion: formData.direccion
      })
      .eq('id', profile.id);

    if (error) {
      alert('Error updating profile: ' + error.message);
    } else {
      setIsEditing(false);
      router.refresh(); // Refresh the page to show the updated data
    }
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm">
      <div className="flex items-center justify-between mb-4 border-b pb-4">
        <div className="flex items-center">
          <User className="w-6 h-6 text-gray-500" />
          <h2 className="ml-3 text-xl font-bold text-gray-800">Información Personal</h2>
        </div>
        {!isEditing && (
          <button onClick={() => setIsEditing(true)} className="text-sm font-semibold text-blue-600 hover:underline">
            Editar
          </button>
        )}
      </div>

      {isEditing ? (
        // EDITING VIEW
        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-gray-600">Email</label>
            <input 
              type="email" 
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full mt-1 p-2 border rounded-md"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-600">Teléfono</label>
            <input 
              type="text" 
              value={formData.telefono}
              onChange={(e) => setFormData({...formData, telefono: e.target.value})}
              className="w-full mt-1 p-2 border rounded-md"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-600">Dirección</label>
            <input 
              type="text" 
              value={formData.direccion}
              onChange={(e) => setFormData({...formData, direccion: e.target.value})}
              className="w-full mt-1 p-2 border rounded-md"
            />
          </div>
          <div className="flex justify-end space-x-3 mt-4">
            <button onClick={() => setIsEditing(false)} className="px-4 py-2 bg-gray-200 rounded-md text-sm">Cancelar</button>
            <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm">Guardar</button>
          </div>
        </div>
      ) : (
        // READ-ONLY VIEW
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div><span className="font-semibold text-gray-600">Nombre Completo:</span> {profile.personal}</div>
          <div><span className="font-semibold text-gray-600">DNI:</span> {profile.dni}</div>
          <div><span className="font-semibold text-gray-600">Email:</span> {profile.email}</div>
          <div><span className="font-semibold text-gray-600">Teléfono:</span> {profile.telefono}</div>
          <div className="md:col-span-2"><span className="font-semibold text-gray-600">Dirección:</span> {profile.direccion}, {profile.codigo_postal} {profile.localidad}, {profile.provincia}</div>
        </div>
      )}
    </div>
  );
}