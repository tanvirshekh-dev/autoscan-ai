import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const PLANS = [
  {
    name: 'Free Basic',
    priceBDT: 0,
    period: 'forever',
    desc: 'For individual car owners testing vehicle damage screening.',
    features: [
      'Up to 5 inspections / month',
      '2 registered vehicles',
      'Visible damage localization & severity',
      'BDT repair cost range + PDF export',
    ],
    cta: 'Start Free',
    highlight: false,
  },
  {
    name: 'Pro Driver & Buyer',
    priceBDT: 990,
    period: 'month',
    desc: 'For frequent buyers, fleet owners, and automotive consultants.',
    features: [
      'Up to 50 inspections / month',
      'Unlimited registered vehicles',
      'Priority AI analysis & multi-angle reports',
      'Multi-currency conversion (BDT, USD, GBP, AED, SAR)',
    ],
    cta: 'Choose Pro',
    highlight: true,
  },
  {
    name: 'Garage & Enterprise',
    priceBDT: 4900,
    period: 'month',
    desc: 'For workshops, dealerships, and insurance assessors.',
    features: [
      'Unlimited team inspections',
      'Verified garage directory listing (Phase 3)',
      'Custom workshop pricing table management',
      'API & team access',
    ],
    cta: 'Register Garage',
    highlight: false,
  },
];

const CURRENCY_MULT = { BDT: 1, USD: 1 / 120, GBP: 1 / 152, AED: 1 / 32.7, SAR: 1 / 32 };

export default function PricingPage() {
  const [currency, setCurrency] = useState('BDT');

  const formatPlanPrice = (bdt) => {
    if (bdt === 0) return `${currency} 0`;
    const val = Math.round(bdt * (CURRENCY_MULT[currency] || 1));
    return `${currency === 'BDT' ? '৳' : `${currency} `}${val.toLocaleString('en-US')}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Pricing</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Simple SaaS Plans</h1>
            <p className="text-slate-600">
              Start free with BDT pricing and upgrade as your inspection volume grows.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Display Currency:</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="select select-bordered select-sm bg-white"
            >
              {Object.keys(CURRENCY_MULT).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-6 border flex flex-col justify-between ${
                plan.highlight
                  ? 'bg-[#0B132B] text-white border-blue-500 shadow-xl'
                  : 'bg-white text-slate-900 border-slate-200 shadow-sm'
              }`}
            >
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-bold">{plan.name}</h2>
                  <p className={`text-sm mt-1 ${plan.highlight ? 'text-slate-300' : 'text-slate-500'}`}>
                    {plan.desc}
                  </p>
                </div>
                <div className="text-3xl font-extrabold">
                  {formatPlanPrice(plan.priceBDT)}
                  <span className={`text-sm font-normal ${plan.highlight ? 'text-slate-400' : 'text-slate-500'}`}>
                    {' '}
                    / {plan.period}
                  </span>
                </div>
                <ul className="space-y-2.5 pt-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <CheckCircle2
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          plan.highlight ? 'text-blue-400' : 'text-emerald-600'
                        }`}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/register"
                className={`mt-8 block text-center py-3 rounded-xl font-semibold text-sm transition ${
                  plan.highlight
                    ? 'bg-blue-600 hover:bg-blue-500 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
