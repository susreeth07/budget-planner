export const financialSummary = {
  balance: 4200,
  income: 6800,
  expenses: 2600,
  savings: 1400,
}

export const panelData = {
  vault: {
    title: 'Vault Overview',
    eyebrow: 'Income and investments',
    total: 6800,
    color: 'teal',
    stats: [
      { label: 'Salary', value: 5000, progress: 74 },
      { label: 'Freelance', value: 1200, progress: 18 },
      { label: 'Dividends', value: 600, progress: 9 },
    ],
    chart: [4200, 4480, 5100, 5340, 6020, 6800],
  },
  savings: {
    title: 'Savings Core',
    eyebrow: 'Emergency and growth funds',
    total: 1400,
    color: 'gold',
    stats: [
      { label: 'Emergency fund', value: 800, progress: 53 },
      { label: 'Investment buffer', value: 400, progress: 28 },
      { label: 'Travel fund', value: 200, progress: 14 },
    ],
    chart: [150, 220, 180, 290, 320, 400],
  },
  expenses: {
    title: 'Expense Matrix',
    eyebrow: 'Monthly spending',
    total: 2600,
    color: 'coral',
    stats: [
      { label: 'Food and dining', value: 920, progress: 35 },
      { label: 'Utilities', value: 640, progress: 25 },
      { label: 'Transport', value: 520, progress: 20 },
      { label: 'Entertainment', value: 520, progress: 20 },
    ],
    chart: [35, 25, 20, 20],
  },
}
