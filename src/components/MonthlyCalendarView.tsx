import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Loader2, Calendar as CalendarIcon, ArrowUpRight } from 'lucide-react';
import { NeisMealItem, NeisSchool } from '../types/neis';
import { fetchMealServiceInfo, parseDishes } from '../services/neisApi';

interface MonthlyCalendarViewProps {
  currentSchool: NeisSchool;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

export const MonthlyCalendarView: React.FC<MonthlyCalendarViewProps> = ({
  currentSchool,
  selectedDate,
  onSelectDate,
}) => {
  const [currentMonth, setCurrentMonth] = useState<Date>(
    new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );
  const [monthlyMealsMap, setMonthlyMealsMap] = useState<Record<string, NeisMealItem[]>>({});
  const [loading, setLoading] = useState(false);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth(); // 0-indexed

  // Format YYYYMMDD
  const formatYmd = (y: number, m: number, d: number) => {
    const mm = String(m + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    return `${y}${mm}${dd}`;
  };

  useEffect(() => {
    let isMounted = true;

    async function loadMonthData() {
      setLoading(true);
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);

      const fromYmd = formatYmd(year, month, 1);
      const toYmd = formatYmd(year, month, lastDay.getDate());

      try {
        const items = await fetchMealServiceInfo(
          currentSchool.ATPT_OFCDC_SC_CODE,
          currentSchool.SD_SCHUL_CODE,
          fromYmd,
          toYmd
        );

        if (!isMounted) return;

        // Group by YYYYMMDD
        const map: Record<string, NeisMealItem[]> = {};
        items.forEach((item) => {
          if (!map[item.MLSV_YMD]) map[item.MLSV_YMD] = [];
          map[item.MLSV_YMD].push(item);
        });

        setMonthlyMealsMap(map);
      } catch (err) {
        console.error('Monthly fetch error:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadMonthData();

    return () => {
      isMounted = false;
    };
  }, [currentSchool, year, month]);

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  // Build Calendar Matrix
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays: Array<{
    dayNumber: number | null;
    ymd: string | null;
    isToday: boolean;
    isSelected: boolean;
    dayOfWeek: number;
  }> = [];

  // Padding days before 1st of month
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarDays.push({
      dayNumber: null,
      ymd: null,
      isToday: false,
      isSelected: false,
      dayOfWeek: i,
    });
  }

  const todayStr = formatYmd(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
  const selectedStr = formatYmd(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());

  for (let day = 1; day <= daysInMonth; day++) {
    const ymd = formatYmd(year, month, day);
    const dayOfWeek = (firstDayOfWeek + day - 1) % 7;

    calendarDays.push({
      dayNumber: day,
      ymd,
      isToday: ymd === todayStr,
      isSelected: ymd === selectedStr,
      dayOfWeek,
    });
  }

  const weekNames = ['일', '월', '화', '수', '목', '금', '토'];

  return (
    <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/90 dark:border-slate-700/90 shadow-sm p-4 sm:p-6 transition-all">
      {/* Month Header Navigation */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-700/60">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
              {year}년 {month + 1}월 급식 식단표
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              날짜를 클릭하면 해당 일자의 급식을 상세 조회합니다
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {loading && <Loader2 className="w-4 h-4 animate-spin text-emerald-500 mr-1" />}
          <button
            onClick={handlePrevMonth}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNextMonth}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday Titles */}
      <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs mb-2">
        {weekNames.map((w, idx) => (
          <div
            key={w}
            className={`py-2 rounded-lg ${
              idx === 0
                ? 'text-red-500 dark:text-red-400 bg-red-50/50 dark:bg-red-950/20'
                : idx === 6
                ? 'text-blue-500 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20'
                : 'text-slate-600 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/30'
            }`}
          >
            {w}
          </div>
        ))}
      </div>

      {/* Calendar Cells Grid */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {calendarDays.map((cell, idx) => {
          if (!cell.dayNumber || !cell.ymd) {
            return <div key={`empty-${idx}`} className="min-h-[90px] sm:min-h-[110px] bg-slate-50/30 dark:bg-slate-900/10 rounded-xl" />;
          }

          const dayMeals = monthlyMealsMap[cell.ymd] || [];
          // Prefer Lunch (중식, code '2'), otherwise first meal
          const mainMeal = dayMeals.find((m) => m.MMEAL_SC_CODE === '2') || dayMeals[0];
          const dishes = mainMeal ? parseDishes(mainMeal.DDISH_NM) : [];

          return (
            <div
              key={cell.ymd}
              onClick={() => {
                onSelectDate(new Date(year, month, cell.dayNumber!));
              }}
              className={`min-h-[90px] sm:min-h-[110px] p-2 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                cell.isSelected
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-600 ring-2 ring-emerald-500/20'
                  : cell.isToday
                  ? 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700'
                  : 'bg-white dark:bg-slate-800/90 border-slate-200/70 dark:border-slate-700/70 hover:border-emerald-400 dark:hover:border-emerald-500 shadow-2xs'
              }`}
            >
              {/* Day Number */}
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs sm:text-sm font-black ${
                    cell.dayOfWeek === 0
                      ? 'text-red-500'
                      : cell.dayOfWeek === 6
                      ? 'text-blue-500'
                      : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {cell.dayNumber}
                </span>

                {cell.isToday && (
                  <span className="px-1.5 py-0.2 bg-amber-500 text-white rounded text-[9px] font-bold">
                    오늘
                  </span>
                )}
              </div>

              {/* Meals snippet */}
              <div className="flex-1 my-1">
                {dishes.length > 0 ? (
                  <div className="space-y-0.5">
                    {dishes.slice(0, 3).map((d, i) => (
                      <div
                        key={i}
                        className="text-[10px] sm:text-[11px] text-slate-700 dark:text-slate-300 truncate leading-tight group-hover:text-emerald-700 dark:group-hover:text-emerald-300"
                      >
                        • {d.name}
                      </div>
                    ))}
                    {dishes.length > 3 && (
                      <div className="text-[9px] font-semibold text-slate-400 dark:text-slate-500">
                        +{dishes.length - 3}개 더보기
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <span className="text-[10px] text-slate-300 dark:text-slate-600">
                      급식 없음
                    </span>
                  </div>
                )}
              </div>

              {/* View Arrow */}
              <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-end">
                <span>상세</span>
                <ArrowUpRight className="w-3 h-3" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
