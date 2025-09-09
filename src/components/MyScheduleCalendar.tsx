import { SupabaseClient } from '@supabase/supabase-js';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default async function MyScheduleCalendar({ supabase, personalId }: { supabase: SupabaseClient, personalId: number | bigint }) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth(); // 0-indexed (0 for January)

  const startOfMonth = new Date(year, month, 1);
  const endOfMonth = new Date(year, month + 1, 0);

  // Fetch all shifts for the logged-in user for the current month
  const { data: shifts, error } = await supabase
    .from('vista_horario_detallado')
    .select('fecha')
    .eq('personal_id', personalId)
    .gte('fecha', startOfMonth.toISOString())
    .lte('fecha', endOfMonth.toISOString());
    
  if (error) { console.error("Error fetching schedule:", error); }

  // Create a simple list of dates with shifts for quick checking
  const shiftDates = new Set(
    shifts?.map(shift => new Date(shift.fecha).toDateString())
  );

  // --- Calendar Logic ---
  const firstDayOfMonth = startOfMonth.getDay();
  const daysInMonth = endOfMonth.getDate();
  const startingDayIndex = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1; // Adjust for Monday start
  const monthName = startOfMonth.toLocaleString('es-ES', { month: 'long', year: 'numeric' });
  const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  return (
    <div className="p-5 bg-white rounded-xl shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <button className="p-1 rounded-full hover:bg-gray-100"><ChevronLeft className="w-5 h-5 text-gray-600" /></button>
        <h2 className="text-lg font-bold text-gray-800 capitalize">{monthName}</h2>
        <button className="p-1 rounded-full hover:bg-gray-100"><ChevronRight className="w-5 h-5 text-gray-600" /></button>
      </div>
      <div className="grid grid-cols-7 gap-2 text-center text-sm text-gray-500 font-semibold border-b pb-2">
        {weekDays.map(day => <div key={day}>{day}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-2 mt-2">
        {/* Empty cells for padding at the start of the month */}
        {Array.from({ length: startingDayIndex }).map((_, index) => (
          <div key={`padding-${index}`}></div>
        ))}
        {/* Day cells */}
        {Array.from({ length: daysInMonth }).map((_, index) => {
          const dayNumber = index + 1;
          const currentDate = new Date(year, month, dayNumber);
          const hasShift = shiftDates.has(currentDate.toDateString());
          const isToday = currentDate.toDateString() === today.toDateString();

          return (
            <div key={dayNumber} className={`w-10 h-10 flex items-center justify-center rounded-full mx-auto text-gray-800
              ${isToday ? 'bg-blue-600 !text-white font-bold' : ''}
              ${hasShift && !isToday ? 'bg-blue-100 text-blue-800 font-semibold' : ''}
            `}>
              {dayNumber}
            </div>
          );
        })}
      </div>
    </div>
  );
}