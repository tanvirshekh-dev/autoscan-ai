import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Layers, Shield, Wrench, FileText, BarChart3, Smartphone } from 'lucide-react';

export default function FeaturesPage() {
  const features = [
    {
      icon: Smartphone,
      title: 'Mobile Camera & Drag-Drop Upload',
      desc: 'Capture photos directly on mobile or upload multiple JPG/PNG/WebP images with SHA-256 duplicate protection.',
    },
    {
      icon: Layers,
      title: 'Interactive Damage Overlay',
      desc: 'Click directly on bounding boxes or segmentation masks to inspect confidence scores, severity, and repair guidance.',
    },
    {
      icon: BarChart3,
      title: 'Visible Damage Area Formula',
      desc: 'Calculates (Damage Mask Pixels / Visible Car Part Pixels) × 100 per photographed part — never misleading whole-car percentages.',
    },
    {
      icon: Wrench,
      title: 'Database-Driven BDT Pricing Engine',
      desc: 'Breaks down Parts + Labor + Painting + Other Charges. Shows "Price Not Available" when real pricing is absent.',
    },
    {
      icon: FileText,
      title: 'Downloadable PDF Reports',
      desc: 'Server-rendered PDFKit reports with inspection ID, vehicle specs, cost range, and professional inspection disclaimers.',
    },
    {
      icon: Shield,
      title: 'Admin & Garage Calibration',
      desc: 'Role-based Admin console to manage repair prices, review AI predictions, verify partner garages, and review user quotations.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-12">
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Capabilities</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Platform Features</h1>
          <p className="text-slate-600 max-w-2xl">
            Designed with provider-independent AI adapters, httpOnly JWT authentication, and clean
            repair estimation workflows.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-slate-900">{title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
