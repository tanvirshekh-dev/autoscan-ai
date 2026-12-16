const CURRENCY_SYMBOLS = {
  BDT: '৳',
  USD: '$',
  GBP: '£',
  AED: 'AED ',
  SAR: 'SAR ',
};

export function formatMoney(amount, currency = 'BDT') {
  const sym = CURRENCY_SYMBOLS[currency] || `${currency} `;
  return `${sym}${Number(amount || 0).toLocaleString('en-US')}`;
}

export function getSeverityStyle(severity) {
  switch (severity) {
    case 'Severe':
      return {
        badge: 'bg-red-100 text-red-700 border-red-200',
        stroke: '#EF4444',
        fill: 'rgba(239, 68, 68, 0.22)',
      };
    case 'Moderate':
      return {
        badge: 'bg-amber-100 text-amber-800 border-amber-200',
        stroke: '#F59E0B',
        fill: 'rgba(245, 158, 11, 0.22)',
      };
    case 'Minor':
      return {
        badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        stroke: '#10B981',
        fill: 'rgba(16, 185, 129, 0.20)',
      };
    default:
      return {
        badge: 'bg-slate-100 text-slate-700 border-slate-300',
        stroke: '#64748B',
        fill: 'rgba(100, 116, 139, 0.22)',
      };
  }
}

export const VEHICLE_ANGLES = [
  'Front View',
  'Rear View',
  'Left Side View',
  'Right Side View',
  'Close-up Damage View',
];
