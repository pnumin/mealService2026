import React from 'react';
import { ShieldAlert, X, Check, RotateCcw, Info } from 'lucide-react';
import { ALLERGY_MAP } from '../constants/allergies';

interface AllergyFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedAllergies: number[];
  onToggleAllergy: (code: number) => void;
  onClearAllergies: () => void;
  onSelectCommonAllergies: () => void;
}

export const AllergyFilterModal: React.FC<AllergyFilterModalProps> = ({
  isOpen,
  onClose,
  selectedAllergies,
  onToggleAllergy,
  onClearAllergies,
  onSelectCommonAllergies,
}) => {
  if (!isOpen) return null;

  const allergyList = Object.values(ALLERGY_MAP);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                알레르기 필터 설정
                {selectedAllergies.length > 0 && (
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-amber-500 text-white">
                    {selectedAllergies.length}개 선택됨
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                주의해야 할 알레르기 유발 유발 식재료를 선택하세요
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

        {/* Quick Actions */}
        <div className="px-5 py-3 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <button
            onClick={onSelectCommonAllergies}
            className="text-amber-700 dark:text-amber-400 font-bold hover:underline"
          >
            + 주요 알레르기 6종 선택 (계란·우유·밀·대두·돼지고기·땅콩)
          </button>
          {selectedAllergies.length > 0 && (
            <button
              onClick={onClearAllergies}
              className="text-slate-500 hover:text-red-500 flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 초기화
            </button>
          )}
        </div>

        {/* Allergy List Grid */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {allergyList.map((item) => {
              const isSelected = selectedAllergies.includes(item.code);

              return (
                <button
                  key={item.code}
                  onClick={() => onToggleAllergy(item.code)}
                  className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-amber-500 text-white border-amber-600 shadow-sm font-bold scale-[1.02]'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-300 dark:hover:border-amber-700'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                        isSelected
                          ? 'bg-amber-700 text-amber-100'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {item.code}
                    </span>
                    <span className="text-sm truncate">{item.name}</span>
                  </div>

                  {isSelected && <Check className="w-4 h-4 shrink-0 text-white" />}
                </button>
              );
            })}
          </div>

          <div className="mt-5 p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold mb-0.5">안내 사항</p>
              <p className="text-[11px] leading-relaxed text-amber-800 dark:text-amber-300">
                학교 급식 식단표 상의 번호 표기(1~18)는 교육부 학교급식법 시행규칙에 지정된 18가지 주요 알레르기 유발 식재료를 의미합니다.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-xs font-bold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors shadow-xs"
          >
            설정 완료
          </button>
        </div>
      </div>
    </div>
  );
};
