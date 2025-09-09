import React from 'react';

// This defines what kind of data (props) our card component will accept
interface KpiCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
}

export default function KpiCard({ title, value, description, icon }: KpiCardProps) {
  return (
    <div className="p-5 bg-white rounded-xl shadow-sm">
      <div className="flex items-center">
        <div className="flex-shrink-0 p-3 bg-gray-100 rounded-lg">
          {icon}
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-500 truncate">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
      </div>
    </div>
  );
}