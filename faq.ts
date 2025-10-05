
export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_DATA: FaqItem[] = [
  {
    question: "What is the last date to file Income Tax Return (ITR) for FY 2023-24?",
    answer: "For most individuals and HUFs, the last date to file ITR for the Financial Year 2023-24 (Assessment Year 2024-25) is July 31, 2024."
  },
  {
    question: "Which ITR form should I use?",
    answer: "It depends on your sources of income. ITR-1 (Sahaj) is for salaried individuals with income up to ₹50 lakh. ITR-2 is for those with income from capital gains. ITR-3 is for professionals and businesses. ITR-4 (Sugam) is for presumptive income schemes. Our app helps you choose the right one."
  },
  {
    question: "What is the difference between the Old and New Tax Regime?",
    answer: "The Old Tax Regime allows you to claim various deductions and exemptions (like HRA, 80C, 80D). The New Tax Regime offers lower tax rates but you have to forgo most of the deductions. The New Regime is the default option, but you can choose what's more beneficial for you."
  },
  {
    question: "What is Form 16?",
    answer: "Form 16 is a certificate issued by your employer. It contains details of the salary paid to you and the tax deducted at source (TDS) by the employer. It's a crucial document for filing your ITR."
  }
];
