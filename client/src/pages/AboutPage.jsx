import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ShieldCheck, Globe2, Eye } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-12">
        <div className="space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">About AutoScan AI</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Transparent Vehicle Damage Screening Starting in Bangladesh
          </h1>
          <p className="text-slate-600 text-lg leading-relaxed">
            AutoScan AI helps car owners, buyers, fleet operators, and garages assess visible exterior
            vehicle damage quickly from smartphone photos and translate findings into realistic local BDT
            repair budgets.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <Eye className="w-6 h-6 text-blue-600" />
            <h2 className="font-bold text-slate-900">Honest AI Boundaries</h2>
            <p className="text-sm text-slate-600">
              We never claim photo-based AI detects hidden chassis or engine faults, and we clearly flag
              uncertain predictions or mock demo mode.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <Globe2 className="w-6 h-6 text-blue-600" />
            <h2 className="font-bold text-slate-900">BDT First, Global Ready</h2>
            <p className="text-sm text-slate-600">
              Seeded with Dhaka workshop baselines in BDT, with multi-currency architecture supporting
              USD, GBP, AED, and SAR.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <ShieldCheck className="w-6 h-6 text-blue-600" />
            <h2 className="font-bold text-slate-900">Privacy & Control</h2>
            <p className="text-sm text-slate-600">
              Customer photos are never silently repurposed for model training, and users can delete their
              account and inspection data anytime.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
