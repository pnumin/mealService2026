import React, { useState } from 'react';
import { Utensils, Search, Star, ShieldAlert, Sparkles, School, ChevronDown, Check } from 'lucide-react';
import { NeisSchool } from '../types/neis';

interface HeaderProps {
  currentSchool: NeisSchool;
  onOpenSchoolSearch: () => void;
  onOpenAllergyModal: () => void;
  activeAllergiesCount: number;
  favoriteSchools: NeisSchool[];
  onSelectSchool: (school: NeisSchool) => void;
  onRemoveFavorite: (schoolCode: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentSchool,
  onOpenSchoolSearch,
  onOpenAllergyModal,
  activeAllergiesCount,
  favoriteSchools,
  onSelectSchool,
  onRemoveFavorite,
}) => {
  const [showFavDropdown, setShowFavDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#F8FAFC]/80 dark:bg-slate-950/80 backdrop-blur-md pt-4 pb-2 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 px-5 py-3.5 shadow-sm flex items-center justify-between gap-3">
        {/* Logo & Title */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-md shadow-indigo-200 dark:shadow-none shrink-0">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg text-slate-900 dark:text-white leading-tight">
                오늘의 급식 정보
              </h1>
              <span className="hidden sm:inline-block px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 rounded-full border border-indigo-200 dark:border-indigo-800">
                NEIS
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block font-medium">
              전국 초·중·고등학교 맞춤형 Bento 식단 알리미
            </p>
          </div>
        </div>

        {/* School Info & Selector */}
        <div className="flex items-center gap-2">
          {/* Favorite Schools Dropdown */}
          <div className="relative">
            <button
              id="school-select-btn"
              onClick={() => setShowFavDropdown(!showFavDropdown)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-all"
            >
              <School className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span className="max-w-[120px] sm:max-w-[180px] truncate">
                {currentSchool.SCHUL_NM}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {/* Dropdown menu */}
            {showFavDropdown && (
              <div
                className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50 text-sm animate-in fade-in slide-in-from-top-2 duration-150"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold">현재 및 즐겨찾기 학교</span>
                  <button
                    onClick={() => {
                      setShowFavDropdown(false);
                      onOpenSchoolSearch();
                    }}
                    className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline flex items-center gap-1"
                  >
                    <Search className="w-3 h-3" /> 학교 검색
                  </button>
                </div>

                {/* Current school */}
                <div className="px-3.5 py-2.5 bg-indigo-50/60 dark:bg-indigo-950/40 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-indigo-950 dark:text-indigo-200 text-xs sm:text-sm flex items-center gap-1.5">
                      {currentSchool.SCHUL_NM}
                      <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="text-[11px] text-indigo-700 dark:text-indigo-400 font-medium">
                      {currentSchool.ATPT_OFCDC_SC_NM}
                    </div>
                  </div>
                </div>

                {/* Favorite List */}
                {favoriteSchools.length > 0 && (
                  <div className="py-1">
                    <div className="px-3.5 py-1 text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      즐겨찾는 학교
                    </div>
                    {favoriteSchools.map((school) => {
                      const isCurrent = school.SD_SCHUL_CODE === currentSchool.SD_SCHUL_CODE;
                      return (
                        <div
                          key={school.SD_SCHUL_CODE}
                          className={`px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center justify-between cursor-pointer transition-colors ${
                            isCurrent ? 'opacity-60 pointer-events-none' : ''
                          }`}
                          onClick={() => {
                            onSelectSchool(school);
                            setShowFavDropdown(false);
                          }}
                        >
                          <div className="truncate pr-2">
                            <div className="font-semibold text-slate-800 dark:text-slate-200 text-xs sm:text-sm truncate">
                              {school.SCHUL_NM}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {school.ATPT_OFCDC_SC_NM}
                            </div>
                          </div>
                          <button
                            title="즐겨찾기 삭제"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveFavorite(school.SD_SCHUL_CODE);
                            }}
                            className="p-1 hover:text-red-500 text-amber-400 transition-colors"
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="p-2 border-t border-slate-100 dark:border-slate-700/60">
                  <button
                    onClick={() => {
                      setShowFavDropdown(false);
                      onOpenSchoolSearch();
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <Search className="w-3.5 h-3.5" />
                    다른 학교 찾기
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Allergy Filter Button */}
          <button
            id="allergy-filter-btn"
            onClick={onOpenAllergyModal}
            className={`relative p-2.5 rounded-2xl border transition-all flex items-center gap-1.5 text-xs font-semibold ${
              activeAllergiesCount > 0
                ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 shadow-xs'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750'
            }`}
            title="알레르기 필터 설정"
          >
            <ShieldAlert
              className={`w-4 h-4 ${
                activeAllergiesCount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500'
              }`}
            />
            <span className="hidden md:inline">알레르기</span>
            {activeAllergiesCount > 0 && (
              <span className="bg-amber-500 text-white text-[10px] font-extrabold px-1.5 py-0.2 rounded-full min-w-[16px] text-center">
                {activeAllergiesCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
