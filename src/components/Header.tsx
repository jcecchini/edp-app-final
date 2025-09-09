'use client';

import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import type { User } from '@supabase/supabase-js';

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    }
    getUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <header className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-40">
      <h1 className="text-xl font-bold text-gray-800">Portal del Empleado</h1>
      <div className="flex items-center space-x-4">
        <span className="text-sm text-gray-600 hidden sm:block">{user?.email}</span>
        <button 
          onClick={handleLogout}
          className="px-4 py-2 text-sm font-semibold text-white bg-gray-700 rounded-lg hover:bg-gray-800"
        >
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}