import React, { useState, useEffect, useCallback } from 'react';
import { Loader2, Utensils, AlertCircle, Share2, Sparkles, Calendar, School, ShieldAlert, Heart, ArrowRight } from 'lucide-react';
import { NeisSchool, ParsedMeal, NeisMealItem } from './types/neis';
import { fetchMealServiceInfo, processMealItem } from './services/neisApi';
import { DEFAULT_SCHOOL } from './constants/allergies';
import { Header } from './components/Header';
import { DatePickerSection } from './components/DatePickerSection';
import { MealCard } from './components/MealCard';
import { SchoolSearchModal } from './components/SchoolSearchModal';
import { AllergyFilterModal } from './components/AllergyFilterModal';
import { NutritionModal } from './components/NutritionModal';
import { MonthlyCalendarView } from './components/MonthlyCalendarView';
import { PrintShareModal } from './components/PrintShareModal';

export default function App() {
  // 1. School State
  const [currentSchool, setCurrentSchool] = useState<NeisSchool>(() => {
    try {
      const saved = localStorage.getItem('neis_current_school');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.SD_SCHUL_CODE === '7150114') {
          parsed.SCHUL_NM = '신도고등학교';
          parsed.ORG_RDNMA = '부산광역시 해운대구 좌동순환로 15';
        }
        return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_SCHOOL;
  });

  const [favoriteSchools, setFavoriteSchools] = useState<NeisSchool[]>(() => {
    try {
      const saved = localStorage.getItem('neis_favorite_schools');
      if (saved) {
        const parsed: NeisSchool[] = JSON.parse(saved);
        return parsed.map((s) =>
          s.SD_SCHUL_CODE === '7150114'
            ? { ...s, SCHUL_NM: '신도고등학교', ORG_RDNMA: '부산광역시 해운대구 좌동순환로 15' }
            : s
        );
      }
    } catch (e) {
      console.error(e);
    }
    return [DEFAULT_SCHOOL];
  });

  // 2. Date & View Mode State
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    // Default to today
    return new Date();
  });
  const [viewMode, setViewMode] = useState<'daily' | 'monthly'>('daily');

  // 3. Meals Data State
  const [meals, setMeals] = useState<ParsedMeal[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 4. Allergy Filters State
  const [selectedAllergies, setSelectedAllergies] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('neis_selected_allergies');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // 5. Modals State
  const [isSchoolSearchOpen, setIsSchoolSearchOpen] = useState(false);
  const [isAllergyModalOpen, setIsAllergyModalOpen] = useState(false);
  const [selectedNutritionMeal, setSelectedNutritionMeal] = useState<ParsedMeal | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Save current school to local storage
  useEffect(() => {
    try {
      localStorage.setItem('neis_current_school', JSON.stringify(currentSchool));
    } catch (e) {
      console.error(e);
    }
  }, [currentSchool]);

  // Save favorite schools to local storage
  useEffect(() => {
    try {
      localStorage.setItem('neis_favorite_schools', JSON.stringify(favoriteSchools));
    } catch (e) {
      console.error(e);
    }
  }, [favoriteSchools]);

  // Save allergies to local storage
  useEffect(() => {
    try {
      localStorage.setItem('neis_selected_allergies', JSON.stringify(selectedAllergies));
    } catch (e) {
      console.error(e);
    }
  }, [selectedAllergies]);

  // Load Meal Data for selected date
  const loadMealData = useCallback(async () => {
    if (!currentSchool) return;

    setLoading(true);
    setError(null);

    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const ymd = `${year}${month}${day}`;

    try {
      const rawItems: NeisMealItem[] = await fetchMealServiceInfo(
        currentSchool.ATPT_OFCDC_SC_CODE,
        currentSchool.SD_SCHUL_CODE,
        ymd
      );

      const parsed = rawItems.map(processMealItem);
      // Sort by meal code ('1': 조식, '2': 중식, '3': 석식)
      parsed.sort((a, b) => Number(a.mealCode) - Number(b.mealCode));
      setMeals(parsed);
    } catch (err: any) {
      console.error('Failed to load meal data:', err);
      setError('급식 정보를 불러오는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
      setMeals([]);
    } finally {
      setLoading(false);
    }
  }, [currentSchool, selectedDate]);

  useEffect(() => {
    if (viewMode === 'daily') {
      loadMealData();
    }
  }, [loadMealData, viewMode]);

  // Handlers
  const handleSelectSchool = (school: NeisSchool) => {
    setCurrentSchool(school);
    // Add to favorites if not present
    if (!favoriteSchools.some((s) => s.SD_SCHUL_CODE === school.SD_SCHUL_CODE)) {
      setFavoriteSchools((prev) => [...prev, school]);
    }
  };

  const handleToggleFavorite = (school: NeisSchool) => {
    setFavoriteSchools((prev) => {
      const exists = prev.some((s) => s.SD_SCHUL_CODE === school.SD_SCHUL_CODE);
      if (exists) {
        return prev.filter((s) => s.SD_SCHUL_CODE !== school.SD_SCHUL_CODE);
      } else {
        return [...prev, school];
      }
    });
  };

  const handleRemoveFavorite = (schoolCode: string) => {
    setFavoriteSchools((prev) => prev.filter((s) => s.SD_SCHUL_CODE !== schoolCode));
  };

  const handleToggleAllergy = (code: number) => {
    setSelectedAllergies((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleSelectCommonAllergies = () => {
    // 1: 계란, 2: 우유, 5: 대두, 6: 밀, 9: 돼지고기, 4: 땅콩
    const common = [1, 2, 4, 5, 6, 9];
    setSelectedAllergies((prev) => Array.from(new Set([...prev, ...common])));
  };

  const handleCopySingleMeal = async (meal: ParsedMeal) => {
    const text = `[${currentSchool.SCHUL_NM} ${meal.mealName}]\n` +
      meal.dishes.map((d) => `- ${d.name}`).join('\n') +
      (meal.calories ? `\n🔥 ${meal.calories}` : '');

    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      console.error(e);
    }
  };

  // Jump to next weekday helper
  const handleJumpNextWeekday = () => {
    const next = new Date(selectedDate);
    do {
      next.setDate(next.getDate() + 1);
    } while (next.getDay() === 0 || next.getDay() === 6);
    setSelectedDate(next);
  };

  const isWeekend = selectedDate.getDay() === 0 || selectedDate.getDay() === 6;

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans antialiased transition-colors selection:bg-indigo-600 selection:text-white">
      {/* Navigation Header */}
      <Header
        currentSchool={currentSchool}
        onOpenSchoolSearch={() => setIsSchoolSearchOpen(true)}
        onOpenAllergyModal={() => setIsAllergyModalOpen(true)}
        activeAllergiesCount={selectedAllergies.length}
        favoriteSchools={favoriteSchools}
        onSelectSchool={handleSelectSchool}
        onRemoveFavorite={handleRemoveFavorite}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col">
        {/* Date Navigation & View Mode */}
        <DatePickerSection
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* Dynamic Content Views */}
        {viewMode === 'monthly' ? (
          <MonthlyCalendarView
            currentSchool={currentSchool}
            selectedDate={selectedDate}
            onSelectDate={(d) => {
              setSelectedDate(d);
              setViewMode('daily');
            }}
          />
        ) : (
          <div className="flex-1 flex flex-col">
            {/* Action Bar / Share Button */}
            <div className="flex items-center justify-between mb-5 px-1">
              <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-semibold flex items-center gap-2">
                <School className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="font-extrabold text-slate-900 dark:text-slate-100">
                  {currentSchool.SCHUL_NM}
                </span>
                <span>급식 정보</span>
              </div>

              {meals.length > 0 && (
                <button
                  id="share-menu-btn"
                  onClick={() => setIsShareModalOpen(true)}
                  className="px-4 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-2 transition-all shadow-xs"
                >
                  <Share2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>전체 식단 공유</span>
                </button>
              )}
            </div>

            {/* Loading State */}
            {loading ? (
              <div className="flex-1 min-h-[320px] bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-12 flex flex-col items-center justify-center text-center shadow-xs">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-3" />
                <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                  NEIS 급식 정보를 가져오는 중...
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  교육부 공공 데이터베이스와 통신 중입니다
                </p>
              </div>
            ) : error ? (
              /* Error State */
              <div className="flex-1 min-h-[320px] bg-red-50/50 dark:bg-red-950/20 rounded-[2rem] border border-red-200 dark:border-red-800 p-8 flex flex-col items-center justify-center text-center">
                <AlertCircle className="w-10 h-10 text-red-500 mb-3" />
                <p className="text-base font-bold text-red-900 dark:text-red-200">
                  {error}
                </p>
                <button
                  onClick={loadMealData}
                  className="mt-4 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors shadow-xs"
                >
                  다시 시도
                </button>
              </div>
            ) : meals.length === 0 ? (
              /* Empty State (No Meal Info for this day) */
              <div className="flex-1 min-h-[320px] bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-8 sm:p-12 flex flex-col items-center justify-center text-center shadow-xs">
                <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mb-4">
                  <Utensils className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                  등록된 급식 정보가 없습니다
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md leading-relaxed mb-6 font-medium">
                  {isWeekend
                    ? '선택하신 날짜는 주말입니다. 학교 급식이 제공되지 않습니다.'
                    : '주말, 공휴일, 방학 또는 식단 미등록 날짜일 수 있습니다.'}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={handleJumpNextWeekday}
                    className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-md shadow-indigo-200 dark:shadow-none"
                  >
                    <span>다음 평일 급식 보기</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('monthly')}
                    className="px-5 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                  >
                    월별 달력으로 확인
                  </button>
                </div>
              </div>
            ) : (
              /* Meal Cards Grid */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {meals.map((meal) => (
                  <MealCard
                    key={meal.mealCode}
                    meal={meal}
                    activeAllergies={selectedAllergies}
                    onOpenNutrition={(m) => setSelectedNutritionMeal(m)}
                    onOpenOrigin={(m) => setSelectedNutritionMeal(m)}
                    onCopyMeal={handleCopySingleMeal}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 dark:text-slate-500">
          <div>
            <p className="font-semibold text-slate-600 dark:text-slate-400">
              오늘의 급식 - 교육부 NEIS 개방포털 데이터
            </p>
            <p className="text-[11px]">
              전국 초·중·고등학교 실시간 식단 정보 서비스
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <button
              onClick={() => setIsSchoolSearchOpen(true)}
              className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              학교 검색
            </button>
            <span>•</span>
            <button
              onClick={() => setIsAllergyModalOpen(true)}
              className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              알레르기 설정
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SchoolSearchModal
        isOpen={isSchoolSearchOpen}
        onClose={() => setIsSchoolSearchOpen(false)}
        onSelectSchool={handleSelectSchool}
        currentSchoolCode={currentSchool.SD_SCHUL_CODE}
        favoriteSchoolCodes={favoriteSchools.map((s) => s.SD_SCHUL_CODE)}
        onToggleFavorite={handleToggleFavorite}
      />

      <AllergyFilterModal
        isOpen={isAllergyModalOpen}
        onClose={() => setIsAllergyModalOpen(false)}
        selectedAllergies={selectedAllergies}
        onToggleAllergy={handleToggleAllergy}
        onClearAllergies={() => setSelectedAllergies([])}
        onSelectCommonAllergies={handleSelectCommonAllergies}
      />

      <NutritionModal
        isOpen={!!selectedNutritionMeal}
        onClose={() => setSelectedNutritionMeal(null)}
        meal={selectedNutritionMeal}
      />

      <PrintShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        meals={meals}
        school={currentSchool}
        selectedDate={selectedDate}
      />
    </div>
  );
}
