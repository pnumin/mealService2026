import React, { useState } from 'react';
import { Share2, Copy, Check, X, Printer, CheckCircle } from 'lucide-react';
import { ParsedMeal, NeisSchool } from '../types/neis';

interface PrintShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  meals: ParsedMeal[];
  school: NeisSchool;
  selectedDate: Date;
}

export const PrintShareModal: React.FC<PrintShareModalProps> = ({
  isOpen,
  onClose,
  meals,
  school,
  selectedDate,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const formatDateStr = (d: Date) => {
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const date = d.getDate();
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    return `${y}년 ${m}월 ${date}일 (${weekdays[d.getDay()]})`;
  };

  const generateShareText = () => {
    let text = `[🍱 ${school.SCHUL_NM} 급식 알림]\n📅 날짜: ${formatDateStr(selectedDate)}\n\n`;

    if (meals.length === 0) {
      text += `등록된 급식 정보가 없습니다.`;
    } else {
      meals.forEach((m) => {
        text += `▶ ${m.mealName} ${m.calories ? `(${m.calories})` : ''}\n`;
        m.dishes.forEach((d) => {
          text += `- ${d.name}\n`;
        });
        text += `\n`;
      });
    }

    text += `출처: 교육부 NEIS 학교급식정보`;
    return text;
  };

  const shareText = generateShareText();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                식단 정보 공유 & 인쇄
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                메시지로 보내거나 인쇄할 수 있습니다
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

        <div className="p-5 sm:p-6 space-y-4">
          <div className="relative">
            <textarea
              readOnly
              rows={8}
              value={shareText}
              className="w-full p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-none resize-none leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleCopy}
              className={`py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-xs ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-500 hover:bg-emerald-600 text-white'
              }`}
            >
              {copied ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  복사 완료!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  텍스트 전체 복사
                </>
              )}
            </button>

            <button
              onClick={handlePrint}
              className="py-3 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition-all border border-slate-200 dark:border-slate-700"
            >
              <Printer className="w-4 h-4" />
              인쇄하기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
