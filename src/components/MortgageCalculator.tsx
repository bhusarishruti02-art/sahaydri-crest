import { useMemo } from 'react';
import { calculateMonthlyMortgage, formatPrice } from '../utils/formatters';

interface MortgageCalculatorProps {
  propertyPrice: number;
  downPaymentPct: number;
  interestRate: number;
  loanYears: number;
  currency: string;
  onChangePrice: (val: number) => void;
  onChangeDownPayment: (val: number) => void;
  onChangeInterestRate: (val: number) => void;
  onChangeLoanYears: (val: number) => void;
  onChangeCurrency: (val: string) => void;
}

export function MortgageCalculator({
  propertyPrice,
  downPaymentPct,
  interestRate,
  loanYears,
  currency,
  onChangePrice,
  onChangeDownPayment,
  onChangeInterestRate,
  onChangeLoanYears,
  onChangeCurrency,
}: MortgageCalculatorProps) {
  const result = useMemo(
    () => calculateMonthlyMortgage(propertyPrice, downPaymentPct, interestRate, loanYears),
    [propertyPrice, downPaymentPct, interestRate, loanYears]
  );

  const downPaymentValue = Math.round(propertyPrice * (downPaymentPct / 100));
  const principalRatio =
    result.totalPayment > 0
      ? Math.round((result.loanAmount / result.totalPayment) * 100)
      : 100;

  return (
    <section id="calculator" className="bg-[#FAF9F6] text-[#111114] py-20 md:py-24 px-6 border-y border-[#E5DFD3]">
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-12">
          <div className="text-xs font-medium tracking-[0.18em] uppercase text-[#8A6D35]">
            Home &amp; Commercial Loan Advisory
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-semibold text-[#111114] mt-2 text-balance">
            EMI &amp; Acquisition Financing Calculator
          </h2>
          <p className="text-sm md:text-base text-[#524E46] mt-3 leading-relaxed">
            Plan monthly loan installments for residential bungalows, apartments, or commercial showrooms across Kedgaon and Ahilyanagar.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Interactive Controls */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5DFD3] p-6 md:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs font-medium text-[#524E46]">Display Currency</span>
              <div className="inline-flex p-1 rounded-lg bg-[#F3EFE6] border border-[#E5DFD3]">
                {['INR', 'USD', 'AED', 'EUR'].map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => onChangeCurrency(curr)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                      currency === curr
                        ? 'bg-[#111114] text-[#FAF9F6]'
                        : 'text-[#524E46] hover:text-[#111114]'
                    }`}
                  >
                    {curr}
                  </button>
                ))}
              </div>
            </div>

            {/* Property Price */}
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <label htmlFor="calc-price" className="font-medium text-[#111114]">
                  Property Valuation
                </label>
                <span className="font-semibold text-[#8A6D35] tabular-nums">
                  {formatPrice(propertyPrice, 'buy', currency)}
                </span>
              </div>
              <input
                id="calc-price"
                type="range"
                min={2500000}
                max={80000000}
                step={500000}
                value={propertyPrice}
                onChange={(e) => onChangePrice(Number(e.target.value))}
                className="w-full gold-range"
              />
            </div>

            {/* Down Payment */}
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <label htmlFor="calc-down" className="font-medium text-[#111114]">
                  Down Payment ({downPaymentPct}%)
                </label>
                <span className="font-medium text-[#111114] tabular-nums">
                  {formatPrice(downPaymentValue, 'buy', currency)}
                </span>
              </div>
              <input
                id="calc-down"
                type="range"
                min={10}
                max={75}
                step={5}
                value={downPaymentPct}
                onChange={(e) => onChangeDownPayment(Number(e.target.value))}
                className="w-full gold-range"
              />
            </div>

            {/* Interest Rate & Tenure */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <label htmlFor="calc-rate" className="font-medium text-[#111114]">
                    Bank Interest Rate
                  </label>
                  <span className="font-medium text-[#111114] tabular-nums">
                    {interestRate.toFixed(2)}% p.a.
                  </span>
                </div>
                <input
                  id="calc-rate"
                  type="range"
                  min={6.5}
                  max={12.5}
                  step={0.1}
                  value={interestRate}
                  onChange={(e) => onChangeInterestRate(Number(e.target.value))}
                  className="w-full gold-range"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <label htmlFor="calc-years" className="font-medium text-[#111114]">
                    Loan Tenure
                  </label>
                  <span className="font-medium text-[#111114] tabular-nums">
                    {loanYears} Years
                  </span>
                </div>
                <input
                  id="calc-years"
                  type="range"
                  min={5}
                  max={30}
                  step={5}
                  value={loanYears}
                  onChange={(e) => onChangeLoanYears(Number(e.target.value))}
                  className="w-full gold-range"
                />
              </div>
            </div>
          </div>

          {/* Right Output Summary */}
          <div className="lg:col-span-5 bg-[#111114] text-[#F5F2EB] rounded-2xl p-6 md:p-8 flex flex-col justify-between border border-[#24242A]">
            <div>
              <div className="text-xs uppercase tracking-[0.15em] text-[#C9A86A]">
                Estimated Monthly EMI
              </div>
              <div className="font-display text-4xl md:text-5xl font-semibold text-white tabular-nums mt-2">
                {formatPrice(Math.round(result.monthlyPayment), 'rent', currency).replace(' / mo', '')}
                <span className="text-base font-sans font-normal text-[#A39E93]"> / mo</span>
              </div>

              {/* Principal vs Interest Bar */}
              <div className="mt-8">
                <div className="flex items-center justify-between text-xs text-[#A39E93] mb-2">
                  <span>Principal ({principalRatio}%)</span>
                  <span>Interest ({100 - principalRatio}%)</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#26262E] overflow-hidden flex">
                  <div
                    className="h-full bg-[#C9A86A] transition-all duration-300"
                    style={{ width: `${principalRatio}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-6 mt-6 border-t border-[#25252D] text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#A39E93]">Sanctioned Loan Amount</span>
                <span className="font-medium tabular-nums">
                  {formatPrice(Math.round(result.loanAmount), 'buy', currency)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#A39E93]">Total Interest ({loanYears} yrs)</span>
                <span className="font-medium tabular-nums">
                  {formatPrice(Math.round(result.totalInterest), 'buy', currency)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#25252D]">
                <span className="text-[#DFC48F] font-medium">Total Payable</span>
                <span className="font-semibold text-[#DFC48F] tabular-nums">
                  {formatPrice(Math.round(result.totalPayment), 'buy', currency)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
