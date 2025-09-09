import { SupabaseClient } from '@supabase/supabase-js';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default async function EmployeeCalendarWidget({ supabase, personalId }: { supabase: SupabaseClient, personalId: number | bigint }) {
  const today = new Date();
  // Set a fixed date for consistent testing based on your Figma prototype
  const year = 2024;
  const month = 8; // September (0-indexed)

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

  const shiftDates = new Set(
    shifts?.map(shift => new Date(shift.fecha).toDateString())
  );

  // --- Calendar Logic ---
  const firstDayOfMonth = startOfMonth.getDay();
  const daysInMonth = endOfMonth.getDate();
  const startingDayIndex = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
  const monthName = startOfMonth.toLocaleString('es-ES', { month: 'long', year: 'numeric' });
  const weekDayHeaders = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <button className="p-1 rounded-full hover:bg-gray-100"><ChevronLeft className="w-5 h-5 text-gray-500" /></button>
        <h2 className="text-lg font-bold text-gray-800 capitalize">{monthName}</h2>
        <button className="p-1 rounded-full hover:bg-gray-100"><ChevronRight className="w-5 h-5 text-gray-500" /></button>
      </div>
      {/* THIS IS THE FIRST FIX: Changed text-gray-400 to text-gray-600 */}
      <div className="grid grid-cols-7 gap-y-2 text-center text-sm text-gray-600 font-medium">
        {weekDayHeaders.map(day => <div key={day}>{day}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-y-2 mt-2 text-center">
        {Array.from({ length: startingDayIndex }).map((_, index) => (
          <div key={`padding-${index}`}></div>
        ))}
        {Array.from({ length: daysInMonth }).map((_, index) => {
          const dayNumber = index + 1;
          const currentDate = new Date(year, month, dayNumber);
          const hasShift = shiftDates.has(currentDate.toDateString());
          const isToday = currentDate.toDateString() === today.toDateString();

          return (
            <div key={dayNumber} className="py-2">
              {/* THIS IS THE SECOND FIX: Added a default text-gray-800 color */}
              <div className={`w-8 h-8 flex items-center justify-center rounded-full mx-auto text-gray-800
                ${isToday ? 'bg-blue-600 !text-white font-bold' : ''}
                ${hasShift && !isToday ? 'bg-green-100 text-green-800 font-semibold' : ''}
              `}>
                {dayNumber}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-center space-x-4 mt-4 text-xs text-gray-500">
        <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-blue-600 mr-2"></span>Hoy</div>
        <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-green-100 mr-2"></span>Con turno</div>
      </div>
    </div>
  );
}