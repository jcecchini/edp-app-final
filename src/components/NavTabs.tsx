'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Define the tabs that will appear in our navigation
const tabs = [
  { name: 'Resumen', href: '/dashboard' },
  { name: 'Horario Completo', href: '/schedule' },
  { name: 'Mi Perfil', href: '/profile' },
  { name: 'Mis Nóminas', href: '/payslips' },
  { name: 'Documentos', href: '/documents' },
];

export default function NavTabs() {
  const pathname = usePathname();

  return (
    <div className="border-b border-gray-200 bg-white p-4 rounded-xl shadow-sm">
      <nav className="-mb-5 flex space-x-6" aria-label="Tabs">
        {tabs.map((tab) => (
          <Link
            key={tab.name}
            href={tab.href}
            className={`whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm
              ${
                pathname === tab.href
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }
            `}
          >
            {tab.name}
          </Link>
        ))}
      </nav>
    </div>
  );
}