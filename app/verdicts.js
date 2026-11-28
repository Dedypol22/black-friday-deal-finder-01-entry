export const verdicts = {
  'new-low': { label: 'New low', className: 'verdict-new', order: 0 },
  strong: { label: 'Strong deal', className: 'verdict-strong', order: 1 },
  good: { label: 'Good price', className: 'verdict-good', order: 2 },
  routine: { label: 'Routine sale', className: 'verdict-routine', order: 3 }
};

export function getVerdict(deal) {
  return verdicts[deal.verdict] ?? verdicts.routine;
}
