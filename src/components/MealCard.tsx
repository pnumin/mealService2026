import React, { useState } from 'react';
import { Flame, Info, Share2, Copy, Check, AlertTriangle, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { ParsedMeal } from '../types/neis';
import { ALLERGY_MAP } from '../constants/allergies';

interface MealCardProps {
  meal: ParsedMeal;
  activeAllergies: number[];
  onOpenNutrition: (meal: ParsedMeal) => void;
  onOpenOrigin: (meal: ParsedMeal) => void;
  onCopyMeal: (meal: ParsedMeal) => void;
}

export const MealCard: React.FC<MealCardProps> = ({
  meal,
  activeAllergies,
  onOpenNutrition,
  onOpenOrigin,
  onCopyMeal,
}) => {
  const [copied, setCopied] = useState(false);
  const [showOriginInline, setShowOriginInline] = useState(false);

  // Meal type icons and gradient styling
  const getMealBadgeStyle = (code: string) => {
    switch (code) {
      case '1':
        return {
          label: '조식',
          icon: '🌅',
          bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800',
          gradient: 'from-amber-500/10 via-amber-500/5 to-transparent',
        };
      case '2':
        return {
          label: '중식',
          icon: '☀️',
          bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
          gradient: 'from-emerald-500/10 via-emerald-500/5 to-transparent',
        };
      case '3':
        return {
          label: '석식',
          icon: '🌙',
          bg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800',
          gradient: 'from-indigo-500/10 via-indigo-500/5 to-transparent',
        };
      default:
        return {
          label: meal.mealName,
          icon: '🍽️',
          bg: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800',
          gradient: 'from-slate-500/10 via-slate-500/5 to-transparent',
        };
    }
  };

  const style = getMealBadgeStyle(meal.mealCode);

  const handleCopy = () => {
    onCopyMeal(meal);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Check if this meal contains any allergy matching user's filter
  const matchingAllergiesInMeal = new Set<number>();
  meal.dishes.forEach((d) => {
    d.allergies.forEach((aCode) => {
      if (activeAllergies.includes(aCode)) {
        matchingAllergiesInMeal.add(aCode);
      }
    });
  });

  const hasAllergyWarning = matchingAllergiesInMeal.size > 0;

  return (
    <div className={`relative bg-white dark:bg-slate-900 rounded-[2rem] border transition-all shadow-sm overflow-hidden flex flex-col justify-between ${
      hasAllergyWarning
        ? 'border-amber-300 dark:border-amber-700/80 ring-2 ring-amber-400/20'
        : 'border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md'
    }`}>
      {/* Top Accent Line */}
      <div className={`h-2 bg-gradient-to-r ${style.gradient}`} />

      <div className="p-6 sm:p-7 flex-1 flex flex-col">
        {/* Header: Meal Type + Calories */}
        <div className="flex items-center justify-between gap-2 mb-5 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">{style.icon}</span>
            <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${style.bg}`}>
              {style.label}
            </span>
          </div>

          {meal.calories && (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-xs font-bold text-amber-700 dark:text-amber-300">
              <Flame className="w-3.5 h-3.5 fill-current text-amber-500" />
              <span>{meal.calories}</span>
            </div>
          )}
        </div>

        {/* Allergy Warning Banner */}
        {hasAllergyWarning && (
          <div className="mb-4 p-3.5 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">알레르기 주의:</span> 선택하신 알레르기 성분이 포함된 메뉴가 있습니다. (
              {Array.from(matchingAllergiesInMeal)
                .map((code) => ALLERGY_MAP[code]?.name || code)
                .join(', ')}
              )
            </div>
          </div>
        )}

        {/* Dishes List */}
        <div className="flex-1">
          <ul className="space-y-2.5">
            {meal.dishes.map((dish, idx) => {
              const containsUserAllergy = dish.allergies.some((code) => activeAllergies.includes(code));

              return (
                <li
                  key={idx}
                  className={`p-3 rounded-2xl transition-all border ${
                    containsUserAllergy
                      ? 'bg-amber-50/80 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100 font-bold'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold leading-snug">
                      {dish.name}
                    </span>

                    {/* Allergy Tags */}
                    {dish.allergies.length > 0 && (
                      <div className="flex flex-wrap gap-1 shrink-0 justify-end">
                        {dish.allergies.map((code) => {
                          const isWarned = activeAllergies.includes(code);
                          const name = ALLERGY_MAP[code]?.name || code;

                          return (
                            <span
                              key={code}
                              title={`${code}: ${name}`}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold border ${
                                isWarned
                                  ? 'bg-amber-500 text-white border-amber-600'
                                  : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-300/40 dark:border-slate-600'
                              }`}
                            >
                              {name}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Inline Origin Info Collapsible */}
        {showOriginInline && meal.originInfo.length > 0 && (
          <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs animate-in fade-in duration-150">
            <div className="font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center justify-between">
              <span>🌾 주요 원산지 정보</span>
              <button
                onClick={() => setShowOriginInline(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-semibold"
              >
                닫기
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600 dark:text-slate-400">
              {meal.originInfo.map((orig, i) => (
                <div key={i} className="flex justify-between border-b border-slate-200/50 dark:border-slate-700 pb-1">
                  <span className="truncate pr-1">{orig.ingredient}</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 shrink-0">
                    {orig.origin}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Card Footer Actions */}
        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1 text-xs">
          <div className="flex items-center gap-1.5">
            {/* Nutrition Button */}
            <button
              onClick={() => onOpenNutrition(meal)}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold flex items-center gap-1.5 transition-colors"
            >
              <Info className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>영양성분</span>
            </button>

            {/* Origin Button */}
            {meal.originInfo.length > 0 && (
              <button
                onClick={() => setShowOriginInline(!showOriginInline)}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold flex items-center gap-1.5 transition-colors"
              >
                <span>원산지</span>
                {showOriginInline ? (
                  <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>
            )}
          </div>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold flex items-center gap-1.5 transition-colors"
            title="식단 복사하기"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-600 font-bold">복사됨!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>복사</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
