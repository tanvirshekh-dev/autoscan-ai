import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FileDown,
  AlertTriangle,
  Info,
  Eye,
  EyeOff,
  CheckCircle2,
  Printer,
  Send,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import DamageOverlayCanvas from '../components/DamageOverlayCanvas';
import { extractErrorMessage, http } from '../api/http';
import { formatMoney, getSeverityStyle } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export default function InspectionResultPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [inspection, setInspection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedDetectionId, setSelectedDetectionId] = useState(null);
  const [showMasks, setShowMasks] = useState(true);

  const [quoteForm, setQuoteForm] = useState({
    actualDamage: '',
    actualRepairCost: '',
    garageName: '',
    userRating: 5,
    comments: '',
  });
  const [submittingQuote, setSubmittingQuote] = useState(false);

  useEffect(() => {
    http
      .get(`/inspections/${id}`)
      .then((res) => {
        const doc = res.data.inspection;
        setInspection(doc);
        if (doc?.detections?.length) {
          setSelectedDetectionId(doc.detections[0]._id || '0');
        }
      })
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setSubmittingQuote(true);
    try {
      const res = await http.post('/feedback', {
        inspectionId: id,
        ...quoteForm,
        actualRepairCost: quoteForm.actualRepairCost ? Number(quoteForm.actualRepairCost) : null,
        currency: inspection?.currency || 'BDT',
      });
      showToast(res.data.message, 'success');
      setQuoteForm({ actualDamage: '', actualRepairCost: '', garageName: '', userRating: 5, comments: '' });
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSubmittingQuote(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Inspection Report">
        <div className="h-96 rounded-2xl bg-slate-200 animate-pulse" />
      </DashboardLayout>
    );
  }

  if (!inspection) {
    return (
      <DashboardLayout title="Inspection Not Found">
        <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
          <p className="text-slate-600 mb-4">Unable to locate this inspection report.</p>
          <Link to="/dashboard/history" className="text-blue-600 font-semibold hover:underline">
            Back to History
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const images = inspection.images || [];
  const activeImage = images[activeImageIdx];
  const detectionsForActiveImage = (inspection.detections || []).filter(
    (d) => d.imageIndex === activeImageIdx
  );
  const selectedDetection =
    (inspection.detections || []).find((d, idx) => (d._id || `${idx}`) === selectedDetectionId) ||
    inspection.detections?.[0];

  const est = inspection.repairEstimate || {};
  const curr = est.currency || inspection.currency || 'BDT';

  return (
    <DashboardLayout
      title={`Inspection Report #${inspection._id.slice(-6).toUpperCase()}`}
      subtitle={`${inspection.vehicleId?.brand || ''} ${inspection.vehicleId?.model || ''} (${
        inspection.vehicleId?.year || ''
      }) • ${inspection.city}, ${inspection.country}`}
    >
      <div className="space-y-6">
        {/* Top Action Bar & Mode Notice */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="px-3 py-1 rounded-full font-semibold bg-slate-100 text-slate-800">
              Model: {inspection.aiModel || 'N/A'}
            </span>
            <span
              className={`px-3 py-1 rounded-full font-semibold border ${
                getSeverityStyle(inspection.damageSummary?.overallSeverity).badge
              }`}
            >
              Overall: {inspection.damageSummary?.overallSeverity}
            </span>
            <span className="text-slate-500">
              Confidence: <strong>{Math.round((inspection.confidence || 0) * 100)}%</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/dashboard/inspections/${inspection._id}/report`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <Printer className="w-4 h-4" />
              Report Preview
            </Link>
            <a
              href={`/api/inspections/${inspection._id}/report`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
            >
              <FileDown className="w-4 h-4" />
              Download PDF Report
            </a>
          </div>
        </div>

        {(inspection.isMockResult || inspection.aiProviderMode === 'mock_demo') && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex items-start gap-3 text-xs sm:text-sm text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Mock / Demo AI Mode Active:</strong> These detections were generated by the local
              mock adapter because a live commercially licensed computer vision model key is not yet
              configured in <code>ai-service/.env</code>. Use this report for workflow demonstration only.
            </div>
          </div>
        )}

        {/* Interactive Image Overlay + Inspector */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {images.map((img, idx) => (
                  <button
                    key={img._id || idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      idx === activeImageIdx
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {idx + 1}. {img.angle}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowMasks((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                {showMasks ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showMasks ? 'Hide Masks' : 'Show Masks'}
              </button>
            </div>

            <DamageOverlayCanvas
              imageUrl={activeImage?.url}
              detections={detectionsForActiveImage}
              selectedId={selectedDetectionId}
              onSelect={setSelectedDetectionId}
              showMasks={showMasks}
            />
          </div>

          {/* Click-to-Inspect Damage Detail Panel */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4 h-fit">
            <h2 className="font-bold text-slate-900">Detected Damage Inspector</h2>
            {!inspection.detections?.length ? (
              <div className="text-sm text-slate-500 py-4">
                No reliable damage met the model confidence threshold.
              </div>
            ) : (
              <>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {inspection.detections.map((det, idx) => {
                    const key = det._id || `${idx}`;
                    const style = getSeverityStyle(det.severity);
                    const active = (selectedDetection?._id || `${idx}`) === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setSelectedDetectionId(key);
                          setActiveImageIdx(det.imageIndex || 0);
                        }}
                        className={`w-full text-left p-3 rounded-xl border transition ${
                          active
                            ? 'border-blue-500 bg-blue-50/70'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-slate-900">
                            {det.part} — {det.damageType}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${style.badge}`}>
                            {det.severity}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {det.angle} • Confidence {Math.round((det.confidence || 0) * 100)}%
                        </p>
                      </button>
                    );
                  })}
                </div>

                {selectedDetection && (
                  <div className="border-t border-slate-100 pt-4 space-y-2 text-xs text-slate-700">
                    <p>
                      <strong>Part & Location:</strong> {selectedDetection.part} ({selectedDetection.angle})
                    </p>
                    <p>
                      <strong>Visible Damage Area:</strong>{' '}
                      {selectedDetection.visibleDamagePercent !== null &&
                      selectedDetection.visibleDamagePercent !== undefined
                        ? `${selectedDetection.visibleDamagePercent}% of photographed visible part`
                        : 'Segmentation mask unavailable'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Formula: (Damage Mask Pixels / Visible Car Part Pixels) × 100. Represents only the
                      visible photographed part, never the whole vehicle.
                    </p>
                    <p>
                      <strong>Suggested Action ({selectedDetection.replaceOrRepair}):</strong>{' '}
                      {selectedDetection.repairAction}
                    </p>
                    {selectedDetection.needsProfessionalInspection && (
                      <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>Physical workshop inspection advised to verify clips, mounts, or inner structure.</span>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Repair Cost Estimation Table */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Repair Cost Breakdown ({curr})</h2>
              <p className="text-xs text-slate-500">
                Total = Parts Cost + Labor Cost + Painting Cost + Other Charges
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Total Estimated Range</p>
              <p className="text-xl font-extrabold text-blue-700">
                {formatMoney(est.totalMin, curr)} – {formatMoney(est.totalMax, curr)}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr className="text-slate-500">
                  <th>Part & Damage</th>
                  <th>Parts Range</th>
                  <th>Labor</th>
                  <th>Paint</th>
                  <th>Other</th>
                  <th>Est. Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(est.breakdown || []).map((row, idx) => (
                  <tr key={`${row.part}-${idx}`}>
                    <td>
                      <p className="font-semibold text-slate-900">{row.part}</p>
                      <p className="text-xs text-slate-500">{row.damageType} • {row.severity}</p>
                    </td>
                    {row.pricingStatus === 'price_not_available' ? (
                      <td colSpan={5} className="text-amber-700 font-medium text-xs">
                        Price Not Available — {row.pricingSourceNote}
                      </td>
                    ) : (
                      <>
                        <td>
                          {formatMoney(row.partsCostMin, curr)}–{formatMoney(row.partsCostMax, curr)}
                        </td>
                        <td>{formatMoney(row.laborCost, curr)}</td>
                        <td>{formatMoney(row.paintingCost, curr)}</td>
                        <td>{formatMoney(row.otherCharges, curr)}</td>
                        <td className="font-bold text-slate-900">
                          {formatMoney(row.minTotal, curr)}–{formatMoney(row.maxTotal, curr)}
                        </td>
                      </>
                    )}
                    <td>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          row.pricingStatus === 'exact_match'
                            ? 'bg-emerald-100 text-emerald-700'
                            : row.pricingStatus === 'model_fallback_preliminary'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {row.pricingStatus === 'exact_match'
                          ? 'DB Match'
                          : row.pricingStatus === 'model_fallback_preliminary'
                            ? 'Preliminary'
                            : 'Unavailable'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Submit Actual Garage Quotation Feedback + Limitations Disclaimer */}
        <div className="grid lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleFeedbackSubmit}
            className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4"
          >
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Submit Actual Garage Quotation
            </h3>
            <p className="text-xs text-slate-500">
              Visited a workshop? Share your actual quote to help improve Bangladesh repair price accuracy.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                placeholder="Garage Name (e.g. Tejgaon Auto)"
                value={quoteForm.garageName}
                onChange={(e) => setQuoteForm({ ...quoteForm, garageName: e.target.value })}
                className="input input-bordered input-sm bg-white"
              />
              <input
                type="number"
                min={0}
                placeholder={`Actual Cost (${curr})`}
                value={quoteForm.actualRepairCost}
                onChange={(e) => setQuoteForm({ ...quoteForm, actualRepairCost: e.target.value })}
                className="input input-bordered input-sm bg-white"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                placeholder="Actual Damage Observed"
                value={quoteForm.actualDamage}
                onChange={(e) => setQuoteForm({ ...quoteForm, actualDamage: e.target.value })}
                className="input input-bordered input-sm bg-white"
              />
              <select
                value={quoteForm.userRating}
                onChange={(e) => setQuoteForm({ ...quoteForm, userRating: Number(e.target.value) })}
                className="select select-bordered select-sm bg-white"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>Rating: {r} / 5</option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              placeholder="Optional notes on parts availability or workshop feedback..."
              value={quoteForm.comments}
              onChange={(e) => setQuoteForm({ ...quoteForm, comments: e.target.value })}
              className="textarea textarea-bordered w-full bg-white text-sm"
            />
            <button
              type="submit"
              disabled={submittingQuote}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
            >
              <Send className="w-3.5 h-3.5" />
              {submittingQuote ? 'Submitting...' : 'Submit Quotation Feedback'}
            </button>
          </form>

          <div className="bg-slate-100 rounded-2xl p-6 border border-slate-200 space-y-3 text-xs text-slate-600">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-600" />
              Inspection Limitations & Professional Disclaimer
            </h3>
            <ul className="list-disc pl-5 space-y-2 leading-relaxed">
              <li>
                Visible Damage Area Percentage applies strictly to the visible photographed car part in a
                single frame, not the entire vehicle.
              </li>
              <li>
                Image-based AI screening cannot confirm hidden mechanical, suspension, electrical, or
                internal structural/chassis damage.
              </li>
              <li>
                This AutoScan AI report is an informational screening estimate and is{' '}
                <strong>not</strong> a certified mechanical, safety, or insurance inspection.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
