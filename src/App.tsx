import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';

type AchievementStatus = '목표달성' | '목표근접' | '목표미달';

interface CalculationResult {
  target: number;
  current: number;
  additional: number;
  expectedTotal: number;
  shortfall: number;
  attainmentRate: number;
  status: AchievementStatus;
}

const roundPrecision = (value: number): number =>
  Math.round(value * 1_000_000) / 1_000_000;

const formatAmount = (value: number): string =>
  value.toLocaleString('ko-KR', { maximumFractionDigits: 2 });

const STATUS_META: Record<
  AchievementStatus,
  {
    textColor: string;
    surfaceBg: string;
    surfaceBorder: string;
    barColor: string;
    description: string;
  }
> = {
  목표달성: {
    textColor: 'text-[#16A34A]',
    surfaceBg: 'bg-emerald-50/70',
    surfaceBorder: 'border-emerald-200',
    barColor: 'bg-[#16A34A]',
    description: '예상 총 매출이 월 매출 목표 이상으로 목표를 달성했습니다.',
  },
  목표근접: {
    textColor: 'text-[#D97706]',
    surfaceBg: 'bg-amber-50/70',
    surfaceBorder: 'border-amber-200',
    barColor: 'bg-[#D97706]',
    description: '예상 총 매출이 월 매출 목표의 90% 이상에 도달했습니다.',
  },
  목표미달: {
    textColor: 'text-[#DC2626]',
    surfaceBg: 'bg-red-50/70',
    surfaceBorder: 'border-red-200',
    barColor: 'bg-[#DC2626]',
    description: '예상 총 매출이 월 매출 목표의 90% 미만입니다.',
  },
};

export default function App() {
  const [targetInput, setTargetInput] = useState<string>('');
  const [currentInput, setCurrentInput] = useState<string>('');
  const [additionalInput, setAdditionalInput] = useState<string>('');

  const [errorMessage, setErrorMessage] = useState<string>('');
  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleCalculate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTarget = targetInput.trim();
    const trimmedCurrent = currentInput.trim();
    const trimmedAdditional = additionalInput.trim();

    if (
      trimmedTarget === '' ||
      trimmedCurrent === '' ||
      trimmedAdditional === ''
    ) {
      setErrorMessage('값을 확인해 주세요');
      setResult(null);
      return;
    }

    const target = Number(trimmedTarget);
    const current = Number(trimmedCurrent);
    const additional = Number(trimmedAdditional);

    if (
      !Number.isFinite(target) ||
      !Number.isFinite(current) ||
      !Number.isFinite(additional) ||
      target < 0 ||
      current < 0 ||
      additional < 0
    ) {
      setErrorMessage('값을 확인해 주세요');
      setResult(null);
      return;
    }

    const expectedTotal = roundPrecision(current + additional);
    const threshold90 = roundPrecision(target * 0.9);
    const shortfall = roundPrecision(Math.max(0, target - expectedTotal));

    let status: AchievementStatus;
    if (expectedTotal >= target) {
      status = '목표달성';
    } else if (expectedTotal >= threshold90) {
      status = '목표근접';
    } else {
      status = '목표미달';
    }

    const attainmentRate =
      target === 0
        ? 100
        : roundPrecision((expectedTotal / target) * 100);

    setErrorMessage('');
    setResult({
      target,
      current,
      additional,
      expectedTotal,
      shortfall,
      attainmentRate,
      status,
    });
  };

  const handleReset = () => {
    setTargetInput('');
    setCurrentInput('');
    setAdditionalInput('');
    setErrorMessage('');
    setResult(null);
  };

  const applySample = (target: string, current: string, additional: string) => {
    setTargetInput(target);
    setCurrentInput(current);
    setAdditionalInput(additional);
    setErrorMessage('');
    setResult(null);
  };

  const currentPct =
    result && result.target > 0
      ? Math.min(100, (result.current / result.target) * 100)
      : result && result.current > 0
        ? 100
        : 0;

  const additionalPct =
    result && result.target > 0
      ? Math.min(
          Math.max(0, 100 - currentPct),
          (result.additional / result.target) * 100,
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Top Bar: App title on left, creator name on right end of the exact same line */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            월 목표 매출 달성 판정기
          </h1>
          <span className="text-sm font-semibold text-slate-700 whitespace-nowrap shrink-0">
            최지훈
          </span>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Input Form */}
          <section
            aria-label="매출 입력"
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="pb-5 border-b border-slate-100">
                <h2 className="text-base font-semibold text-slate-900">
                  매출 실적 입력
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  모든 금액은 만원 단위로 입력해 주세요.
                </p>
              </div>

              <form
                onSubmit={handleCalculate}
                noValidate
                className="mt-6 space-y-5"
              >
                <div>
                  <label
                    htmlFor="target-revenue"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    월 매출 목표
                  </label>
                  <div className="relative">
                    <input
                      id="target-revenue"
                      type="number"
                      step="any"
                      min="0"
                      inputMode="decimal"
                      value={targetInput}
                      onChange={(e) => setTargetInput(e.target.value)}
                      placeholder="예: 10000"
                      className="w-full min-h-[44px] pl-3.5 pr-14 py-2.5 bg-white border border-slate-300 rounded-lg text-right font-mono tabular-nums text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus:border-slate-900 transition-colors"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-slate-500">
                      만원
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="current-revenue"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    현재 달성 매출
                  </label>
                  <div className="relative">
                    <input
                      id="current-revenue"
                      type="number"
                      step="any"
                      min="0"
                      inputMode="decimal"
                      value={currentInput}
                      onChange={(e) => setCurrentInput(e.target.value)}
                      placeholder="예: 7200"
                      className="w-full min-h-[44px] pl-3.5 pr-14 py-2.5 bg-white border border-slate-300 rounded-lg text-right font-mono tabular-nums text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus:border-slate-900 transition-colors"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-slate-500">
                      만원
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="additional-revenue"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    추가 계약 매출
                  </label>
                  <div className="relative">
                    <input
                      id="additional-revenue"
                      type="number"
                      step="any"
                      min="0"
                      inputMode="decimal"
                      value={additionalInput}
                      onChange={(e) => setAdditionalInput(e.target.value)}
                      placeholder="예: 2100"
                      className="w-full min-h-[44px] pl-3.5 pr-14 py-2.5 bg-white border border-slate-300 rounded-lg text-right font-mono tabular-nums text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus:border-slate-900 transition-colors"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-slate-500">
                      만원
                    </span>
                  </div>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 px-3.5 py-3 rounded-lg bg-red-50 border border-red-200 text-[#DC2626] text-sm font-medium"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="submit"
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900"
                  >
                    <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>계산하기</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="입력값 초기화"
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>초기화</span>
                  </button>
                </div>
              </form>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between gap-3 text-xs text-slate-500">
              <span>빠른 예시 입력</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => applySample('10000', '7500', '2800')}
                  className="hover:text-slate-900 underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                >
                  달성
                </button>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => applySample('10000', '7200', '2100')}
                  className="hover:text-slate-900 underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                >
                  근접
                </button>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => applySample('10000', '5000', '2500')}
                  className="hover:text-slate-900 underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                >
                  미달
                </button>
              </div>
            </div>
          </section>

          {/* Right Column: Judgment & Breakdown */}
          <section
            aria-label="판정 결과"
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between"
          >
            {errorMessage ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
                <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-[#DC2626] mb-4">
                  <AlertCircle className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="text-xl font-bold text-[#DC2626]">
                  {errorMessage}
                </p>
                <p className="mt-2 text-sm text-slate-500 max-w-sm">
                  월 매출 목표, 현재 달성 매출, 추가 계약 매출은 빈칸 없이 0 이상의 숫자로 입력해야 합니다.
                </p>
              </div>
            ) : result ? (
              <div className="flex-1 flex flex-col justify-between">
                {/* Top Status Summary */}
                <div>
                  <div className="flex items-start justify-between gap-4 pb-6 border-b border-slate-100">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        달성 판정 결과
                      </p>
                      <div className="mt-2 flex items-center gap-2.5">
                        {result.status === '목표달성' && (
                          <CheckCircle2
                            className={`w-7 h-7 shrink-0 ${STATUS_META[result.status].textColor}`}
                            aria-hidden="true"
                          />
                        )}
                        {result.status === '목표근접' && (
                          <TrendingUp
                            className={`w-7 h-7 shrink-0 ${STATUS_META[result.status].textColor}`}
                            aria-hidden="true"
                          />
                        )}
                        {result.status === '목표미달' && (
                          <AlertTriangle
                            className={`w-7 h-7 shrink-0 ${STATUS_META[result.status].textColor}`}
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={`text-3xl font-bold tracking-tight ${STATUS_META[result.status].textColor}`}
                        >
                          {result.status}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600">
                        {STATUS_META[result.status].description}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-xs font-medium text-slate-500">
                        목표 달성률
                      </p>
                      <p className="mt-1.5 text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-slate-900">
                        {result.attainmentRate.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  {/* Shortfall Notice (only shown when NOT 목표달성) */}
                  {result.status !== '목표달성' && (
                    <div
                      className={`mt-5 px-4 py-3.5 rounded-lg border ${STATUS_META[result.status].surfaceBg} ${STATUS_META[result.status].surfaceBorder} flex items-center justify-between gap-4`}
                    >
                      <span className="text-sm font-medium text-slate-700">
                        부족분 안내
                      </span>
                      <span
                        className={`text-base font-bold font-mono tabular-nums ${STATUS_META[result.status].textColor}`}
                      >
                        목표까지 {formatAmount(result.shortfall)}만원 부족
                      </span>
                    </div>
                  )}

                  {/* Progress Bar Visualization */}
                  <div className="mt-7">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span>예상 총 매출 진행률</span>
                      <span className="font-mono tabular-nums">
                        {formatAmount(result.expectedTotal)} /{' '}
                        {formatAmount(result.target)}만원
                      </span>
                    </div>
                    <div className="relative h-3.5 w-full bg-slate-100 rounded-md overflow-hidden">
                      <div
                        className="h-full bg-slate-800 float-left transition-all duration-200"
                        style={{ width: `${currentPct}%` }}
                        title={`현재 달성 매출: ${formatAmount(result.current)}만원`}
                      />
                      <div
                        className={`h-full float-left transition-all duration-200 ${
                          result.status === '목표달성'
                            ? 'bg-emerald-500'
                            : result.status === '목표근접'
                              ? 'bg-amber-500'
                              : 'bg-blue-500'
                        }`}
                        style={{ width: `${additionalPct}%` }}
                        title={`추가 계약 매출: ${formatAmount(result.additional)}만원`}
                      />
                      {/* 90% threshold marker */}
                      <div
                        className="absolute top-0 bottom-0 w-px bg-slate-900/50"
                        style={{ left: '90%' }}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                      <div className="flex items-center gap-4">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-xs bg-slate-800 inline-block" />
                          현재 달성
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className={`w-2.5 h-2.5 rounded-xs inline-block ${
                              result.status === '목표달성'
                                ? 'bg-emerald-500'
                                : result.status === '목표근접'
                                  ? 'bg-amber-500'
                                  : 'bg-blue-500'
                            }`}
                          />
                          추가 계약
                        </span>
                      </div>
                      <span>90% 기준선: 목표근접 경계</span>
                    </div>
                  </div>
                </div>

                {/* Quantitative Breakdown Table */}
                <div className="mt-8 pt-4 border-t border-slate-200">
                  <dl className="divide-y divide-slate-100 text-sm">
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-slate-500">현재 달성 매출</dt>
                      <dd className="font-mono tabular-nums font-medium text-slate-900">
                        {formatAmount(result.current)}만원
                      </dd>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-slate-500">추가 계약 매출</dt>
                      <dd className="font-mono tabular-nums font-medium text-slate-900">
                        + {formatAmount(result.additional)}만원
                      </dd>
                    </div>
                    <div className="py-3.5 flex items-center justify-between gap-4 bg-slate-50/80 -mx-2 px-2 rounded-md">
                      <dt className="font-semibold text-slate-900">
                        예상 총 매출
                      </dt>
                      <dd className="font-mono tabular-nums text-base font-bold text-slate-900">
                        {formatAmount(result.expectedTotal)}만원
                      </dd>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-slate-500">월 매출 목표</dt>
                      <dd className="font-mono tabular-nums font-medium text-slate-900">
                        {formatAmount(result.target)}만원
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            ) : (
              /* Initial / Empty State */
              <div className="flex-1 flex flex-col justify-between">
                <div className="pb-5 border-b border-slate-100">
                  <h2 className="text-base font-semibold text-slate-900">
                    판정 기준 및 결과 안내
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    왼쪽 입력칸에 값을 입력하고 계산하기 버튼을 누르면 예상 총 매출과 달성 여부가 표시됩니다.
                  </p>
                </div>

                <div className="my-6 divide-y divide-slate-100 text-sm">
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <span className="font-semibold text-[#16A34A]">
                      목표달성
                    </span>
                    <span className="text-slate-600 text-right">
                      예상 총 매출 ≥ 월 매출 목표 (100% 이상)
                    </span>
                  </div>
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <span className="font-semibold text-[#D97706]">
                      목표근접
                    </span>
                    <span className="text-slate-600 text-right">
                      월 매출 목표의 90% 이상 ~ 100% 미만
                    </span>
                  </div>
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <span className="font-semibold text-[#DC2626]">
                      목표미달
                    </span>
                    <span className="text-slate-600 text-right">
                      월 매출 목표의 90% 미만
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                  <p>
                    예상 총 매출 = 현재 달성 매출 + 추가 계약 매출
                  </p>
                  <p>
                    목표 달성이 아닌 경우 &apos;목표까지 x만원 부족&apos;이 함께 표시됩니다.
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
