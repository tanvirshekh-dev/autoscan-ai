import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { CheckCircle2, Loader2, AlertTriangle } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { extractErrorMessage, http } from '../api/http';

const PIPELINE_STEPS = [
  'Validating uploaded vehicle images & resolutions',
  'Detecting vehicle presence & visible exterior parts',
  'Running damage detection & localization masks',
  'Computing per-part visible damage % & severity',
  'Calculating database-driven BDT repair cost range',
  'Preparing structured inspection report',
];

export default function InspectionProcessingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeIdx, setActiveIdx] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev < PIPELINE_STEPS.length - 1 ? prev + 1 : prev));
    }, 550);

    http
      .post(`/inspections/${id}/analyze`)
      .then(() => {
        setActiveIdx(PIPELINE_STEPS.length);
        setTimeout(() => navigate(`/dashboard/inspections/${id}`, { replace: true }), 600);
      })
      .catch((err) => {
        setError(extractErrorMessage(err, 'AI analysis failed'));
      });

    return () => clearInterval(timer);
  }, [id, navigate]);

  return (
    <DashboardLayout
      title="AI Inspection Processing"
      subtitle={`Running modular detection and repair estimation pipeline for Inspection #${id?.slice(-6)}`}
    >
      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        {error ? (
          <div className="space-y-4 text-center">
            <AlertTriangle className="w-10 h-10 text-red-500 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">Inspection Processing Failed</h2>
            <p className="text-sm text-red-600">{error}</p>
            <div className="flex justify-center gap-3">
              <Link
                to="/dashboard/inspections/new"
                className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
              >
                Try Another Scan
              </Link>
              <Link
                to="/dashboard/history"
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              >
                View History
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
              <div>
                <h2 className="font-bold text-slate-900">Analyzing Vehicle Photos...</h2>
                <p className="text-xs text-slate-500">Please keep this tab open while results are compiled.</p>
              </div>
            </div>

            <div className="space-y-3">
              {PIPELINE_STEPS.map((label, idx) => {
                const done = idx < activeIdx;
                const current = idx === activeIdx;
                return (
                  <div
                    key={label}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-sm ${
                      done
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : current
                          ? 'bg-blue-50 border-blue-200 text-blue-900 font-medium'
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : current ? (
                      <Loader2 className="w-4 h-4 text-blue-600 animate-spin shrink-0" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                    )}
                    <span>{label}</span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
