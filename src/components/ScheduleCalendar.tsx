'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type Shift = {
  id_hora: number;
  nombre_empleado: string;
  nombre_instalacion: string;
  fecha: string;
  hora_inicio: string | null;
  hora_fin: string | null;
};

const formatTime = (timeStr: string | null) => {
    if (!timeStr) return '';
    return new Date(`1970-01-01T${timeStr}`).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export default function ScheduleCalendar({ 
  initialShifts, 
  initialDate,
  initialView
}: { 
  initialShifts: Shift[],
  initialDate: Date,
  initialView: 'month' | 'week'
}) {
  const [view, setView] = useState(initialView);
  const [currentDate, setCurrentDate] = useState(new Date(initialDate));

  useEffect(() => {
    setView(initialView);
    setCurrentDate(new Date(initialDate));
  }, [initialView, initialDate]);
  
  let prevLink = '';
  let nextLink = '';
  
  const formatDateForURL = (date: Date) => {
    return `year=${date.getFullYear()}&month=${date.getMonth() + 1}&day=${date.getDate()}`;
  }

  if (view === 'month') {
    const prevMonthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    const nextMonthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    prevLink = `/schedule?view=month&${formatDateForURL(prevMonthDate)}`;
    nextLink = `/schedule?view=month&${formatDateForURL(nextMonthDate)}`;
  } else { // Week View Navigation
    const prevWeekDate = new Date(currentDate);
    prevWeekDate.setDate(currentDate.getDate() - 7);
    const nextWeekDate = new Date(currentDate);
    nextWeekDate.setDate(currentDate.getDate() + 7);
    prevLink = `/schedule?view=week&${formatDateForURL(prevWeekDate)}`;
    nextLink = `/schedule?view=week&${formatDateForURL(nextWeekDate)}`;
  }
  
  const monthName = currentDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' }).replace(' De ', ' de ');

  const shiftsByDate = new Map<string, Shift[]>();
  initialShifts.forEach(shift => {
    const dateKey = new Date(shift.fecha).toDateString();
    if (!shiftsByDate.has(dateKey)) shiftsByDate.set(dateKey, []);
    shiftsByDate.get(dateKey)?.push(shift);
  });
  
  const renderMonthView = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startingDayIndex = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
    const weekDayHeaders = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    return (
      <div className="grid grid-cols-7 border-t border-l">
        {weekDayHeaders.map(day => <div key={day} className="py-2 text-center text-sm font-semibold text-gray-600 border-r border-b bg-gray-50">{day}</div>)}
        {Array.from({ length: startingDayIndex }).map((_, index) => <div key={`padding-${index}`} className="border-r border-b"></div>)}
        {Array.from({ length: daysInMonth }).map((_, index) => {
          const dayNumber = index + 1;
          const date = new Date(year, month, dayNumber);
          const shiftsForDay = shiftsByDate.get(date.toDateString()) || [];
          return (
            <div key={dayNumber} className="relative p-2 border-r border-b min-h-[120px]">
              <div className="font-semibold text-gray-700">{dayNumber}</div>
              <div className="mt-1 space-y-1">
                {shiftsForDay.map(shift => (
                  <div key={shift.id_hora} className="p-1.5 text-xs bg-blue-100 text-blue-800 rounded">
                    <p className="font-bold truncate">{shift.nombre_empleado || 'Sin asignar'}</p>
                    <p>{formatTime(shift.hora_inicio)} - {formatTime(shift.hora_fin)}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };
  
  const renderWeekView = () => {
    const dayOfWeek = currentDate.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() + diffToMonday);

    const weekDays = Array.from({ length: 7 }).map((_, i) => {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        return date;
    });

    return (
        <div className="grid grid-cols-7 border-t border-l">
            {weekDays.map(date => (<div key={date.toISOString()} className="py-2 text-center text-sm font-semibold text-gray-600 border-r border-b bg-gray-50">{date.toLocaleString('es-ES', { weekday: 'short' })} <span className="font-normal">{date.getDate()}</span></div>))}
            {weekDays.map(date => {
                const shiftsForDay = shiftsByDate.get(date.toDateString()) || [];
                return (
                    <div key={date.toISOString()} className="relative p-2 border-r border-b min-h-[160px]">
                        <div className="mt-1 space-y-1">
                            {shiftsForDay.map(shift => (
                                <div key={shift.id_hora} className="p-1.5 text-xs bg-blue-100 text-blue-800 rounded">
                                    <p className="font-bold truncate">{shift.nombre_empleado || 'Sin asignar'}</p>
                                    <p className="truncate">{shift.nombre_instalacion}</p>
                                    <p>{formatTime(shift.hora_inicio)} - {formatTime(shift.hora_fin)}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm">
      <div className="flex flex-col md:flex-row items-center justify-between mb-4">
        <div className="flex items-center">
          <Link href={prevLink} className="p-2 rounded-full hover:bg-gray-100"><ChevronLeft className="w-5 h-5 text-gray-600" /></Link>
          <h2 className="text-xl font-bold text-gray-800 capitalize w-48 text-center">{monthName}</h2>
          <Link href={nextLink} className="p-2 rounded-full hover:bg-gray-100"><ChevronRight className="w-5 h-5 text-gray-600" /></Link>
        </div>
        <div className="mt-4 md:mt-0">
          <Link href={`/schedule?view=month&${formatDateForURL(currentDate)}`} passHref>
            <button className={`px-3 py-1 text-sm rounded-l-md ${view === 'month' ? 'bg-blue-600 text-white shadow' : 'bg-gray-200 hover:bg-gray-300'}`}>Mes</button>
          </Link>
          <Link href={`/schedule?view=week&${formatDateForURL(currentDate)}`} passHref>
            <button className={`px-3 py-1 text-sm rounded-r-md ${view === 'week' ? 'bg-blue-600 text-white shadow' : 'bg-gray-200 hover:bg-gray-300'}`}>Semana</button>
          </Link>
        </div>
      </div>
      
      {view === 'month' ? renderMonthView() : renderWeekView()}
    </div>
  );
}