import { Link } from 'react-router-dom';
import {
  Camera,
  ScanSearch,
  Calculator,
  FileDown,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function HomePage() {
  const highlights = [
    {
      icon: Camera,
      title: 'Multi-Angle Mobile Capture',
      desc: 'Snap front, rear, left, right, and close-up photos directly from your phone with automatic resolution & duplicate checks.',
    },
    {
      icon: ScanSearch,
      title: 'Damage & Part Localization',
      desc: 'Visualize bounding boxes, segmentation masks, confidence scores, and per-part visible damage percentages.',
    },
    {
      icon: Calculator,
      title: 'BDT Repair Cost Estimation',
      desc: 'Database-driven parts, labor, and painting ranges tailored for Dhaka and Bangladesh workshops — zero fake prices.',
    },
    {
      icon: FileDown,
      title: 'Instant PDF Inspection Report',
      desc: 'Download structured reports with detected damage breakdowns, repair recommendations, and clear inspection disclaimers.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="autoscan-hero-grid text-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Built for Bangladesh (BDT) & Global Automotive Teams
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Scan Your Car. <br />
              <span className="text-blue-400">Detect Damage.</span> <br />
              Estimate Repairs.
            </h1>
            <p className="text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
              Upload smartphone photos of your vehicle to locate visible dents, scratches, cracks, and
              broken parts — paired with transparent local BDT repair estimates and downloadable PDF
              reports.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/30 transition"
              >
                Start Free Inspection
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-100 font-semibold border border-slate-700 transition"
              >
                Try Demo Dashboard
              </Link>
            </div>
            <div className="flex flex-wrap gap-5 pt-2 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Free Tier Available
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                BDT Workshop Pricing
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                PDFKit Export
              </span>
            </div>
          </div>

          {/* Interactive-style Preview Card */}
          <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Sample Screening Output</p>
                <p className="font-semibold text-white">Toyota Corolla Axio (2018) — Dhaka</p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                Moderate Severity
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-slate-800/70 rounded-xl p-3.5 border border-slate-700/60">
                <p className="text-xs text-slate-400">Detected Part</p>
                <p className="font-semibold text-white mt-0.5">Front Bumper — Dent</p>
                <p className="text-xs text-blue-400 mt-1">14.5% visible part area</p>
              </div>
              <div className="bg-slate-800/70 rounded-xl p-3.5 border border-slate-700/60">
                <p className="text-xs text-slate-400">Estimated Cost (BDT)</p>
                <p className="font-semibold text-emerald-400 mt-0.5">৳8,000 – ৳10,000</p>
                <p className="text-xs text-slate-400 mt-1">Parts + Labor + Paint</p>
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-xl p-3.5 border border-slate-700/60 flex items-start gap-2.5 text-xs text-slate-300">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Visible-damage screening only. Hidden mechanical or chassis issues always require a
                physical garage inspection.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-bold text-slate-900">Built Like a Real Automotive SaaS</h2>
            <p className="text-slate-600 mt-3">
              Every module is engineered for accuracy, transparency, and commercial readiness.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {highlights.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
