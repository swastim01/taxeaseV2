import { TaxCalculationInputs, TaxCalculationResult, TaxRegime } from '../types';
import {
  STANDARD_DEDUCTION,
  DEDUCTION_LIMITS,
  TAX_SLABS_OLD_REGIME_AY2526,
  TAX_SLABS_NEW_REGIME_AY2526,
  REBATE_LIMIT_OLD,
  REBATE_LIMIT_NEW,
  SURCHARGE_THRESHOLDS,
  HEALTH_AND_EDUCATION_CESS_RATE,
} from '../constants';

export const recommendItrForm = (sources: string[]): string | null => {
  const has = (key: string) => sources.includes(key);

  if (sources.length === 0) {
    return null;
  }

  if (has('business_profession')) {
    return 'ITR-3';
  }
  if (has('presumptive_business') && (has('capital_gains') || has('multiple_houses'))) {
    return 'ITR-3';
  }
  if (has('presumptive_business')) {
    return 'ITR-4';
  }
  if (has('capital_gains') || has('multiple_houses') || has('director_unlisted')) {
    return 'ITR-2';
  }
  if (sources.length > 0) {
    return 'ITR-1';
  }

  return null;
};


const calculateTaxLiability = (inputs: TaxCalculationInputs, regime: TaxRegime): TaxCalculationResult => {
  const taxSlabs = regime === TaxRegime.Old ? TAX_SLABS_OLD_REGIME_AY2526 : TAX_SLABS_NEW_REGIME_AY2526;
  const rebateLimit = regime === TaxRegime.Old ? REBATE_LIMIT_OLD : REBATE_LIMIT_NEW;

  // 1. Calculate Gross Total Income from salary
  let grossSalaryIncome = inputs.salary;
  let totalDeductions = 0;

  // Apply Standard Deduction (available for both regimes for salaried individuals)
  if (grossSalaryIncome > 0) {
    const applicableStandardDeduction = Math.min(grossSalaryIncome, STANDARD_DEDUCTION);
    grossSalaryIncome -= applicableStandardDeduction;
    totalDeductions += applicableStandardDeduction;
  }
  
  const grossTotalIncome = grossSalaryIncome + inputs.otherIncome;

  if (regime === TaxRegime.Old) {
    // 2. Calculate Deductions for Old Regime
    // HRA Exemption
    const basicSalaryForHRA = inputs.salary * 0.5; // Assuming 50% basic
    const rentPaidOverTenPercentSalary = inputs.rentPaid - (inputs.salary * 0.1);
    const metroCityHRA = inputs.isMetroCity ? basicSalaryForHRA * 0.5 : basicSalaryForHRA * 0.4;
    
    const hraExemption = Math.max(0, Math.min(inputs.hraReceived, rentPaidOverTenPercentSalary, metroCityHRA));
    totalDeductions += hraExemption;

    totalDeductions += Math.min(inputs.basicDeductions, DEDUCTION_LIMITS.C80);
    totalDeductions += Math.min(inputs.healthInsurancePremium, DEDUCTION_LIMITS.D80);
    totalDeductions += inputs.educationLoanInterest;
    totalDeductions += Math.min(inputs.housingLoanInterest, DEDUCTION_LIMITS.HOUSE_LOAN_INTEREST);
    totalDeductions += inputs.donations; // Note: 80G has complex limits, simplifying here.
  }
  
  // 3. Calculate Net Taxable Income
  let taxableIncome = Math.max(0, grossTotalIncome - totalDeductions);

  // 4. Calculate Tax based on Slabs
  let taxBeforeSurcharge = 0;
  const breakdown: { slab: string; tax: number }[] = [];
  let remainingIncome = taxableIncome;
  let lastLimit = 0;

  for (const slab of taxSlabs) {
      if (remainingIncome <= 0) break;
      const taxableInSlab = Math.min(remainingIncome, slab.limit - lastLimit);
      const taxInSlab = taxableInSlab * slab.rate;
      taxBeforeSurcharge += taxInSlab;
      
      if(taxInSlab > 0) {
          breakdown.push({ slab: `On income between ₹${lastLimit.toLocaleString('en-IN')} and ₹${slab.limit === Infinity ? 'Above' : slab.limit.toLocaleString('en-IN')}`, tax: taxInSlab });
      }
      remainingIncome -= taxableInSlab;
      lastLimit = slab.limit;
  }
  
  // 5. Apply Rebate u/s 87A
  let rebate = 0;
  if (taxableIncome <= rebateLimit) {
    rebate = taxBeforeSurcharge;
  }
  const taxAfterRebate = Math.max(0, taxBeforeSurcharge - rebate);

  // 6. Apply Surcharge
  let surcharge = 0;
  if (taxAfterRebate > 0) {
    for (const threshold of SURCHARGE_THRESHOLDS) {
        if (taxableIncome > threshold.limit) {
            surcharge = taxAfterRebate * threshold.rate;
        }
    }
  }
  const taxAfterSurcharge = taxAfterRebate + surcharge;
  
  // 7. Apply Health & Education Cess
  const healthAndEducationCess = taxAfterSurcharge * HEALTH_AND_EDUCATION_CESS_RATE;
  
  // 8. Final Tax Payable
  const totalTaxPayable = taxAfterSurcharge + healthAndEducationCess;

  return {
    regime,
    grossTotalIncome,
    totalDeductions,
    taxableIncome,
    taxBeforeSurcharge,
    rebate,
    taxAfterRebate,
    surcharge,
    taxAfterSurcharge,
    healthAndEducationCess,
    totalTaxPayable,
    breakdown,
  };
};

export const calculateTaxForAllRegimes = (inputs: TaxCalculationInputs): { oldRegime: TaxCalculationResult; newRegime: TaxCalculationResult } => {
    const oldRegimeResult = calculateTaxLiability(inputs, TaxRegime.Old);
    const newRegimeResult = calculateTaxLiability(inputs, TaxRegime.New);
    return { oldRegime: oldRegimeResult, newRegime: newRegimeResult };
}
