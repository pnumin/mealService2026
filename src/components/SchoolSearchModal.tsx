import React, { useState, useEffect } from 'react';
import { Search, X, School as SchoolIcon, MapPin, Star, Sparkles, Loader2, Check } from 'lucide-react';
import { NeisSchool } from '../types/neis';
import { searchSchools } from '../services/neisApi';
import { EDUCATION_OFFICES, DEFAULT_SCHOOL } from '../constants/allergies';

interface SchoolSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSchool: (school: NeisSchool) => void;
  currentSchoolCode: string;
  favoriteSchoolCodes: string[];
  onToggleFavorite: (school: NeisSchool) => void;
}

const SAMPLE_SCHOOLS: NeisSchool[] = [
  DEFAULT_SCHOOL,
  {
    ATPT_OFCDC_SC_CODE: 'B10',
    ATPT_OFCDC_SC_NM: '서울특별시교육청',
    SD_SCHUL_CODE: '7010057',
    SCHUL_NM: '경기고등학교',
    SCHUL_KND_SC_NM: '고등학교',
    ORG_RDNMA: '서울특별시 강남구 영동대로 643',
  },
  {
    ATPT_OFCDC_SC_CODE: 'B10',
    ATPT_OFCDC_SC_NM: '서울특별시교육청',
    SD_SCHUL_CODE: '7010083',
    SCHUL_NM: '서울고등학교',
    SCHUL_KND_SC_NM: '고등학교',
    ORG_RDNMA: '서울특별시 서초구 효령로 291',
  },
  {
    ATPT_OFCDC_SC_CODE: 'J10',
    ATPT_OFCDC_SC_NM: '경기도교육청',
    SD_SCHUL_CODE: '7530058',
    SCHUL_NM: '수원고등학교',
    SCHUL_KND_SC_NM: '고등학교',
    ORG_RDNMA: '경기도 수원시 팔달구 매산로3가',
  },
  {
    ATPT_OFCDC_SC_CODE: 'D10',
    ATPT_OFCDC_SC_NM: '대구광역시교육청',
    SD_SCHUL_CODE: '7240058',
    SCHUL_NM: '경북고등학교',
    SCHUL_KND_SC_NM: '고등학교',
    ORG_RDNMA: '대구광역시 수성구 청호로 300',
  },
];

export const SchoolSearchModal: React.FC<SchoolSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectSchool,
  currentSchoolCode,
  favoriteSchoolCodes,
  onToggleFavorite,
}) => {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<NeisSchool[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedOfficeCode, setSelectedOfficeCode] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    // reset search state when opening
    setKeyword('');
    setResults([]);
    setSearched(false);
  }, [isOpen]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!keyword.trim()) return;

    setLoading(true);
    setSearched(true);
    try {
      const data = await searchSchools(keyword.trim());
      setResults(data);
    } catch (err) {
      console.error(err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter results by office and school category
  const filteredResults = results.filter((school) => {
    if (selectedOfficeCode !== 'ALL' && school.ATPT_OFCDC_SC_CODE !== selectedOfficeCode) {
      return false;
    }
    if (selectedCategory !== 'ALL') {
      if (selectedCategory === '초등학교' && !school.SCHUL_NM.includes('초등') && school.SCHUL_KND_SC_NM !== '초등학교') return false;
      if (selectedCategory === '중학교' && !school.SCHUL_NM.includes('중학') && school.SCHUL_KND_SC_NM !== '중학교') return false;
      if (selectedCategory === '고등학교' && !school.SCHUL_NM.includes('고등') && school.SCHUL_KND_SC_NM !== '고등학교') return false;
    }
    return true;
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <SchoolIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                학교 검색
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                전국 초·중·고등학교 이름을 검색해 선택하세요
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

        {/* Search Input Form */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-3">
          <form onSubmit={handleSearch} className="relative flex items-center">
            <Search className="w-5 h-5 absolute left-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="학교 이름 입력 (예: 신도고, 경기고, 서울초)"
              autoFocus
              className="w-full pl-11 pr-24 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all shadow-xs"
            />
            <button
              type="submit"
              disabled={loading || !keyword.trim()}
              className="absolute right-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : '검색'}
            </button>
          </form>

          {/* Region & Category Filter Tags */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-medium mr-1">구분:</span>
            {['ALL', '초등학교', '중학교', '고등학교'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg border font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-emerald-500 text-white border-emerald-600 font-bold'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
              >
                {cat === 'ALL' ? '전체 학교' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3">
          {loading ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-emerald-500" />
              <p className="text-sm font-medium">NEIS 데이터베이스에서 학교 검색 중...</p>
            </div>
          ) : searched && filteredResults.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                검색 결과가 없습니다
              </p>
              <p className="text-xs">학교 이름을 다시 확인해 주세요. (예: '중앙고', '경기초')</p>
            </div>
          ) : !searched && results.length === 0 ? (
            <div>
              <div className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" /> 추천/주요 학교 목록
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SAMPLE_SCHOOLS.map((school) => {
                  const isCurrent = school.SD_SCHUL_CODE === currentSchoolCode;
                  const isFav = favoriteSchoolCodes.includes(school.SD_SCHUL_CODE);

                  return (
                    <div
                      key={school.SD_SCHUL_CODE}
                      onClick={() => {
                        onSelectSchool(school);
                        onClose();
                      }}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                        isCurrent
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 ring-2 ring-emerald-500/20'
                          : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                            {school.SCHUL_NM}
                            {isCurrent && (
                              <span className="px-1.5 py-0.2 rounded bg-emerald-600 text-white text-[10px] font-bold">
                                선택됨
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {school.ATPT_OFCDC_SC_NM}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(school);
                          }}
                          className={`p-1.5 rounded-lg transition-colors ${
                            isFav ? 'text-amber-400 fill-amber-400' : 'text-slate-300 hover:text-amber-400'
                          }`}
                          title="즐겨찾기 토글"
                        >
                          <Star className="w-4 h-4 fill-current" />
                        </button>
                      </div>

                      <div className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{school.ORG_RDNMA || '도로명 주소 없음'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                총 {filteredResults.length}개의 학교가 검색되었습니다.
              </div>
              {filteredResults.map((school) => {
                const isCurrent = school.SD_SCHUL_CODE === currentSchoolCode;
                const isFav = favoriteSchoolCodes.includes(school.SD_SCHUL_CODE);

                return (
                  <div
                    key={school.SD_SCHUL_CODE}
                    className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                      isCurrent
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-slate-900 dark:text-white text-base truncate">
                          {school.SCHUL_NM}
                        </span>
                        {school.SCHUL_KND_SC_NM && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-semibold shrink-0">
                            {school.SCHUL_KND_SC_NM}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span>{school.ATPT_OFCDC_SC_NM}</span>
                        {school.ORG_RDNMA && (
                          <span className="flex items-center gap-1 truncate max-w-xs">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{school.ORG_RDNMA}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(school)}
                        className={`p-2 rounded-xl border transition-all ${
                          isFav
                            ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 text-amber-500 fill-amber-500'
                            : 'bg-slate-50 dark:bg-slate-750 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-400'
                        }`}
                        title="즐겨찾기 토글"
                      >
                        <Star className="w-4 h-4 fill-current" />
                      </button>

                      <button
                        onClick={() => {
                          onSelectSchool(school);
                          onClose();
                        }}
                        disabled={isCurrent}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs ${
                          isCurrent
                            ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 cursor-default'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        {isCurrent ? '선택됨' : '선택'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
