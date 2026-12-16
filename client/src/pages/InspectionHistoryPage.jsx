import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileDown, Eye, Search } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { http } from '../api/http';
import { formatMoney, getSeverityStyle } from '../utils/formatters';

export default function InspectionHistoryPage({ reportsOnly = false }) {
  const [inspections, setInspections] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    http
      .get('/inspections')
      .then((res) => setInspections(res.data.inspections || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = inspections.filter((item) => {
    if (reportsOnly && item.status !== 'completed') return false;
    const text = `${item.vehicleId?.brand || ''} ${item.vehicleId?.model || ''} ${
      item.damageSummary?.overallSeverity || ''
    } ${item.status}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  return (
    <DashboardLayout
      title={reportsOnly ? 'Inspection Reports & PDFs' : 'Inspection History'}
      subtitle={
        reportsOnly
          ? 'Download PDF reports or review completed AI damage assessments.'
          : 'Track every scan, processing status, severity rating, and estimated repair range.'
      }
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              placeholder="Search by vehicle, severity, or status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input input-bordered input-sm w-full pl-9 bg-white"
            />
          </div>
          <Link
            to="/dashboard/inspections/new"
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold text-center"
          >
            + New Inspection
          </Link>
        </div>

        {loading ? (
          <div className="h-40 rounded-xl bg-slate-100 animate-pulse" />
        ) : filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            No matching inspections found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr className="text-slate-500">
                  <th>Date</th>
                  <th>Vehicle</th>
                  <th>Status</th>
                  <th>Severity</th>
                  <th>Est. Repair Cost</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item._id}>
                    <td className="text-xs text-slate-500">
                      {new Date(item.createdAt).toLocaleDateString('en-GB')}
                    </td>
                    <td className="font-semibold text-slate-900">
                      {item.vehicleId?.brand} {item.vehicleId?.model} ({item.vehicleId?.year})
                    </td>
                    <td>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 capitalize">
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                          getSeverityStyle(item.damageSummary?.overallSeverity).badge
                        }`}
                      >
                        {item.damageSummary?.overallSeverity || 'Pending'}
                      </span>
                    </td>
                    <td className="font-semibold text-slate-800">
                      {item.status === 'completed'
                        ? `${formatMoney(item.repairEstimate?.totalMin, item.currency)} – ${formatMoney(
                            item.repairEstimate?.totalMax,
                            item.currency
                          )}`
                        : '—'}
                    </td>
                    <td className="flex items-center gap-3">
                      <Link
                        to={`/dashboard/inspections/${item._id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </Link>
                      {item.status === 'completed' && (
                        <>
                          <Link
                            to={`/dashboard/inspections/${item._id}/report`}
                            className="text-xs font-semibold text-slate-600 hover:text-blue-600"
                          >
                            Preview
                          </Link>
                          <a
                            href={`/api/inspections/${item._id}/report`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                          >
                            <FileDown className="w-3.5 h-3.5" /> PDF
                          </a>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
