import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FileDown, Printer, ArrowLeft, AlertTriangle, CarFront } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { extractErrorMessage, http } from '../api/http';
import { formatMoney, getSeverityStyle } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export default function InspectionReportPreviewPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [inspection, setInspection] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    http
      .get(`/inspections/${id}`)
      .then((res) => setInspection(res.data.inspection))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  if (loading) {
    return (
      <DashboardLayout title="PDF Report Preview">
        <div className="h-96 rounded-2xl bg-slate-200 animate-pulse" />
      </DashboardLayout>
    );
  }

  if (!inspection) {
    return (
      <DashboardLayout title="Report Not Found">
        <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
          <Link to="/dashboard/reports" className="text-blue-600 font-semibold hover:underline">
            Back to Reports
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const est = inspection.repairEstimate || {};
  const curr = est.currency || inspection.currency || 'BDT';

  return (
    <DashboardLayout
      title="Printable Inspection Report"
      subtitle={`Report ID: ${inspection._id}`}
    >
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            to={`/dashboard/inspections/${inspection._id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Interactive Inspector
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
            >
              <Printer className="w-4 h-4" />
              Print Page
            </button>
            <a
              href={`/api/inspections/${inspection._id}/report`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
            >
              <FileDown className="w-4 h-4" />
              Download Official PDF
            </a>
          </div>
        </div>

        <article className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-[#0B132B] text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                <CarFront className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">AutoScan AI Inspection Report</h2>
                <p className="text-xs text-blue-200">Scan Your Car. Detect Damage. Estimate Repairs.</p>
              </div>
            </div>
            <div className="text-xs text-slate-300 sm:text-right space-y-0.5">
              <p><strong>ID:</strong> {inspection._id}</p>
              <p><strong>Date:</strong> {new Date(inspection.createdAt).toLocaleString('en-GB')}</p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {inspection.isMockResult && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Mock / Demo AI Mode:</strong> Generated without a live CV model key. Do not
                  treat as real vehicle damage evidence.
                </span>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-1">
              <div>
                <p className="text-slate-400 uppercase font-semibold">Vehicle Information</p>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  {inspection.vehicleId?.brand} {inspection.vehicleId?.model} ({inspection.vehicleId?.year})
                </p>
                <p className="text-slate-600">
                  {inspection.vehicleId?.variant} • {inspection.vehicleId?.vehicleType}
                </p>
                {inspection.vehicleId?.registrationNumber && (
                  <p className="text-slate-600">Reg: {inspection.vehicleId.registrationNumber}</p>
                )}
              </div>
              <div>
                <p className="text-slate-400 uppercase font-semibold">Screening Summary</p>
                <p className="mt-1 text-slate-700">
                  Location: <strong>{inspection.city}, {inspection.country}</strong>
                </p>
                <p className="text-slate-700">
                  AI Model: <strong>{inspection.aiModel}</strong> ({inspection.aiProviderMode})
                </p>
                <p className="text-slate-700">
                  Mean Confidence: <strong>{Math.round((inspection.confidence || 0) * 100)}%</strong>
                </p>
              </div>
            </div>

            {inspection.images?.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-bold text-sm text-slate-900">Uploaded Inspection Photos</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {inspection.images.map((img, idx) => (
                    <div key={img._id || idx} className="border border-slate-200 rounded-xl overflow-hidden">
                      <img src={img.url} alt={img.angle} className="w-full h-32 object-cover" />
                      <p className="text-[11px] font-medium text-slate-600 px-2.5 py-1.5 bg-slate-50">
                        {img.angle} ({img.width}×{img.height})
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h3 className="font-bold text-sm text-slate-900">Detected Damage & Recommendations</h3>
              <div className="overflow-x-auto">
                <table className="table table-xs">
                  <thead>
                    <tr>
                      <th>Part & Angle</th>
                      <th>Damage</th>
                      <th>Severity</th>
                      <th>Visible Area</th>
                      <th>Confidence</th>
                      <th>Recommendation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(inspection.detections || []).map((d, idx) => (
                      <tr key={d._id || idx}>
                        <td>
                          <strong>{d.part}</strong>
                          <div className="text-[10px] text-slate-500">{d.angle}</div>
                        </td>
                        <td>{d.damageType}</td>
                        <td>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getSeverityStyle(d.severity).badge}`}>
                            {d.severity}
                          </span>
                        </td>
                        <td>{d.visibleDamagePercent !== null ? `${d.visibleDamagePercent}%` : 'N/A'}</td>
                        <td>{Math.round((d.confidence || 0) * 100)}%</td>
                        <td>{d.repairAction}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Total Estimated Repair Range ({curr})</p>
                <p className="text-2xl font-extrabold text-blue-700">
                  {formatMoney(est.totalMin, curr)} – {formatMoney(est.totalMax, curr)}
                </p>
              </div>
              <p className="text-xs text-slate-500 max-w-md">
                Includes parts, workshop labor, painting, and other baseline charges where pricing records
                are available.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-[11px] text-slate-600 space-y-1">
              <p className="font-bold text-slate-800">Limitations & Professional Disclaimer</p>
              <p>
                Visible damage percentages represent only the photographed part area, not the entire vehicle.
                Photo-based AI screening does not confirm hidden structural, electrical, or mechanical damage
                and is not a certified mechanical or insurance inspection.
              </p>
            </div>
          </div>
        </article>
      </div>
    </DashboardLayout>
  );
}
