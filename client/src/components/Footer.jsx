import { Link } from 'react-router-dom';
import { CarFront } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0B132B] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2 font-bold text-white text-lg">
            <CarFront className="w-5 h-5 text-blue-400" />
            <span>AutoScan AI</span>
          </div>
          <p className="text-sm text-slate-400 max-w-md">
            Scan Your Car. Detect Damage. Estimate Repairs. Built for Bangladesh (BDT) first,
            engineered for international expansion.
          </p>
          <p className="text-xs text-slate-500 max-w-lg">
            Disclaimer: AI screening reports estimate visible surface damage only and do not replace
            certified mechanical, structural, or insurance inspections.
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <p className="font-semibold text-white">Platform</p>
          <ul className="space-y-1.5 text-slate-400">
            <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
            <li><Link to="/features" className="hover:text-white">Features</Link></li>
            <li><Link to="/pricing" className="hover:text-white">Pricing (BDT)</Link></li>
            <li><Link to="/about" className="hover:text-white">About AutoScan</Link></li>
          </ul>
        </div>

        <div className="space-y-2 text-sm">
          <p className="font-semibold text-white">Account</p>
          <ul className="space-y-1.5 text-slate-400">
            <li><Link to="/login" className="hover:text-white">Sign In</Link></li>
            <li><Link to="/register" className="hover:text-white">Create Free Account</Link></li>
            <li><Link to="/dashboard" className="hover:text-white">User Dashboard</Link></li>
            <li><Link to="/dashboard/inspections/new" className="hover:text-white">Start Inspection</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} AutoScan AI. All rights reserved.
      </div>
    </footer>
  );
}
