import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Link } from 'react-router-dom';

export default function HowItWorksPage() {
  const steps = [
    {
      num: '01',
      title: 'Register Your Vehicle',
      desc: 'Add brand, model, year, variant, and vehicle type (e.g., Toyota Corolla Axio 2018 Sedan) so repair estimates match your car.',
    },
    {
      num: '02',
      title: 'Capture 5 Recommended Angles',
      desc: 'Upload Front, Rear, Left Side, Right Side, and Close-up Damage photos. Our server validates file magic bytes, resolution, and duplicates.',
    },
    {
      num: '03',
      title: 'AI Localization & Severity Analysis',
      desc: 'The AI microservice identifies damaged areas, renders bounding boxes/masks, computes per-part visible damage %, and classifies severity.',
    },
    {
      num: '04',
      title: 'Database Repair Estimate & PDF Report',
      desc: 'Parts + Labor + Painting + Other Charges are calculated in BDT from verified workshop records, ready to download as PDF.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-12">
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Workflow</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">How AutoScan AI Works</h1>
          <p className="text-slate-600 max-w-2xl">
            From smartphone photo capture to structured BDT workshop estimates in four clear stages.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {steps.map((s) => (
            <div key={s.num} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-2">
              <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700">
                STEP {s.num}
              </span>
              <h2 className="text-lg font-bold text-slate-900">{s.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#0B132B] text-white rounded-2xl p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold">Ready to scan your first vehicle?</h3>
            <p className="text-sm text-slate-300 mt-1">Create a free account or test with our demo profile.</p>
          </div>
          <Link
            to="/register"
            className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 font-semibold text-sm shrink-0"
          >
            Start Free Inspection
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
