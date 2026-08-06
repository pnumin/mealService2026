import React from 'react';
import { X, Activity, Flame, Wheat, Table } from 'lucide-react';
import { ParsedMeal } from '../types/neis';

interface NutritionModalProps {
  isOpen: boolean;
  onClose: () => void;
  meal: ParsedMeal | null;
}

export const NutritionModal: React.FC<NutritionModalProps> = ({
  isOpen,
  onClose,
  meal,
}) => {
  if (!isOpen || !meal) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {meal.mealName} 영양 및 원산지 상세
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                칼로리, 영양성분 및 주요 식재료 원산지
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {/* Calorie Card */}
          {meal.calories && (
            <div className="p-4 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-200/80 dark:border-amber-800/80 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
                  <Flame className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <div className="text-xs text-amber-800 dark:text-amber-300 font-semibold">
                    총 열량 (칼로리)
                  </div>
                  <div className="text-lg font-extrabold text-amber-950 dark:text-amber-100">
                    {meal.calories}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Nutrition Table */}
          {meal.nutritionInfo.length > 0 ? (
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-1.5">
                <Wheat className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                영양 성분 표
              </h3>
              <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-slate-800/40">
                <div className="grid grid-cols-2 text-xs font-bold bg-slate-100 dark:bg-slate-800 p-2.5 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                  <span>영양소</span>
                  <span className="text-right">함량</span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs text-slate-700 dark:text-slate-300">
                  {meal.nutritionInfo.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-2 p-2.5 hover:bg-slate-100/50 dark:hover:bg-slate-750/50 transition-colors">
                      <span className="font-medium">{item.name}</span>
                      <span className="text-right font-bold text-slate-900 dark:text-slate-100">
                        {item.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400 text-center py-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
              상세 영양 성분 정보가 제공되지 않았습니다.
            </div>
          )}

          {/* Origin Table */}
          {meal.originInfo.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-1.5">
                <Table className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                식재료 원산지 정보
              </h3>
              <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-slate-800/40">
                <div className="grid grid-cols-2 text-xs font-bold bg-slate-100 dark:bg-slate-800 p-2.5 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                  <span>품목 (식재료)</span>
                  <span className="text-right">원산지</span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs text-slate-700 dark:text-slate-300">
                  {meal.originInfo.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-2 p-2.5 hover:bg-slate-100/50 dark:hover:bg-slate-750/50 transition-colors">
                      <span className="font-medium">{item.ingredient}</span>
                      <span className="text-right font-bold text-emerald-700 dark:text-emerald-400">
                        {item.origin}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-xs font-bold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors shadow-xs"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
