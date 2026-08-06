import React from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, CalendarCheck, LayoutGrid, CalendarDays } from 'lucide-react';

interface DatePickerSectionProps {
  selectedDate: Date; // Current selected JavaScript Date
  onDateChange: (newDate: Date) => void;
  viewMode: 'daily' | 'monthly';
  onViewModeChange: (mode: 'daily' | 'monthly') => void;
}

export const DatePickerSection: React.FC<DatePickerSectionProps> = ({
  selectedDate,
  onDateChange,
  viewMode,
  onViewModeChange,
}) => {
  // Format YYYY-MM-DD for native <input type="date" />
  const formatDateInput = (d: Date): string => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Format Korean Display Date: 2026년 8월 1일 (토)
  const formatKoreanDate = (d: Date): string => {
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const date = d.getDate();
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    const dayOfWeek = weekdays[d.getDay()];
    return `${year}년 ${month}월 ${date}일 (${dayOfWeek})`;
  };

  const handlePrevDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1);
    onDateChange(prev);
  };

  const handleNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    onDateChange(next);
  };

  const handleToday = () => {
    onDateChange(new Date());
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      const parts = e.target.value.split('-').map(Number);
      if (parts.length === 3) {
        onDateChange(new Date(parts[0], parts[1] - 1, parts[2]));
      }
    }
  };

  const isToday = () => {
    const today = new Date();
    return (
      today.getFullYear() === selectedDate.getFullYear() &&
      today.getMonth() === selectedDate.getMonth() &&
      today.getDate() === selectedDate.getDate()
    );
  };

  const dayOfWeekIndex = selectedDate.getDay();
  const isWeekend = dayOfWeekIndex === 0 || dayOfWeekIndex === 6;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs mb-6 transition-all">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left: View Mode Toggle */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 self-stretch md:self-auto justify-center">
          <button
            id="view-mode-daily-btn"
            onClick={() => onViewModeChange('daily')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              viewMode === 'daily'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            일별 급식
          </button>
          <button
            id="view-mode-monthly-btn"
            onClick={() => onViewModeChange('monthly')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              viewMode === 'monthly'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            월별 달력
          </button>
        </div>

        {/* Center: Date Selector Navigation */}
        <div className="flex items-center gap-2 sm:gap-3 w-full md:w-auto justify-between md:justify-center">
          <button
            id="prev-day-btn"
            onClick={handlePrevDay}
            className="p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 transition-all shadow-xs active:scale-95"
            title="이전 날짜"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Date Picker Input & Display */}
          <div className="relative flex-1 md:flex-none">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700/90 rounded-2xl cursor-pointer hover:border-indigo-500/50 transition-all group">
              <CalendarIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span
                className={`font-bold text-sm sm:text-base tracking-tight ${
                  isWeekend
                    ? dayOfWeekIndex === 0
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {formatKoreanDate(selectedDate)}
              </span>

              {/* Native hidden overlay input for calendar click */}
              <input
                id="native-date-picker"
                type="date"
                value={formatDateInput(selectedDate)}
                onChange={handleInputChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
            </div>
          </div>

          <button
            id="next-day-btn"
            onClick={handleNextDay}
            className="p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 transition-all shadow-xs active:scale-95"
            title="다음 날짜"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Right: Today Quick Jump Button */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            id="today-btn"
            onClick={handleToday}
            disabled={isToday()}
            className={`px-4 py-2.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all shadow-xs ${
              isToday()
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 border border-slate-200 dark:border-slate-700 cursor-default'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-600 active:scale-95 shadow-md shadow-indigo-200 dark:shadow-none'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            오늘로 이동
          </button>
        </div>
      </div>
    </div>
  );
};
