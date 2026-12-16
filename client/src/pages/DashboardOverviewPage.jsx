import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, ScanLine, AlertTriangle, Calculator, ArrowRight, FileDown } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { http } from '../api/http';
import { useAuth } from '../context/AuthContext';
import { formatMoney, getSeverityStyle } from '../utils/formatters';

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([http.get('/vehicles'), http.get('/inspections')])
      .then(([vRes, iRes]) => {
        setVehicles(vRes.data.vehicles || []);
        setInspections(iRes.data.inspections || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const completed = inspections.filter((i) => i.status === 'completed');
  const damagedPartsTotal = completed.reduce(
    (sum, i) => sum + (i.damageSummary?.damagedPartsCount || 0),
    0
  );
  const estMinTotal = completed.reduce((sum, i) => sum + (i.repairEstimate?.totalMin || 0), 0);
  const estMaxTotal = completed.reduce((sum, i) => sum + (i.repairEstimate?.totalMax || 0), 0);
  const currency = user?.preferredCurrency || 'BDT';
  const latestInspection = inspections[0];

  const severityCounts = ['Minor', 'Moderate', 'Severe', 'Uncertain / Needs Manual Inspection'].map(
    (sev) => ({
      label: sev === 'Uncertain / Needs Manual Inspection' ? 'Uncertain' : sev,
      full: sev,
      count: completed.reduce(
        (acc, ins) =>
          acc + (ins.detections || []).filter((d) => d.severity === sev).length,
        0
      ),
    })
  );
  const maxSevCount = Math.max(1, ...severityCounts.map((s) => s.count));

  const stats = [
    { label: 'Total Vehicles', value: vehicles.length, icon: Car, color: 'text-blue-600 bg-blue-50' },
    { label: 'Total Inspections', value: inspections.length, icon: ScanLine, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Damaged Parts Detected', value: damagedPartsTotal, icon: AlertTriangle, color: 'text-amber-600 bg-amber-50' },
    {
      label: `Est. Repair Expenses (${currency})`,
      value: completed.length
        ? `${formatMoney(estMinTotal, currency)}–${formatMoney(estMaxTotal, currency)}`
        : formatMoney(0, currency),
      icon: Calculator,
      color: 'text-emerald-600 bg-emerald-50',
    },
  ];

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name || 'Driver'}`}
      subtitle="Overview of your registered vehicles, AI damage screenings, and repair budgets."
    >
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">{label}</span>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-3 truncate">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Severity Distribution Chart + Recent Inspection */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                <h2 className="font-bold text-slate-900">Detections by Severity</h2>
                <div className="space-y-3">
                  {severityCounts.map((item) => {
                    const widthPct = Math.round((item.count / maxSevCount) * 100);
                    const color =
                      item.label === 'Severe'
                        ? 'bg-red-500'
                        : item.label === 'Moderate'
                          ? 'bg-amber-500'
                          : item.label === 'Minor'
                            ? 'bg-emerald-500'
                            : 'bg-slate-400';
                    return (
                      <div key={item.label} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium text-slate-600">
                          <span>{item.label}</span>
                          <span className="font-bold text-slate-900">{item.count}</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${color}`}
                            style={{ width: `${item.count > 0 ? Math.max(8, widthPct) : 0}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                <h2 className="font-bold text-slate-900">Recent Inspection</h2>
                {latestInspection ? (
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-800">
                        {latestInspection.vehicleId?.brand} {latestInspection.vehicleId?.model} (
                        {latestInspection.vehicleId?.year})
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          getSeverityStyle(latestInspection.damageSummary?.overallSeverity).badge
                        }`}
                      >
                        {latestInspection.damageSummary?.overallSeverity || latestInspection.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Detections: {latestInspection.damageSummary?.totalDetections || 0} | Confidence:{' '}
                      {Math.round((latestInspection.confidence || 0) * 100)}%
                    </p>
                    {latestInspection.status === 'completed' && (
                      <p className="font-bold text-emerald-700">
                        {formatMoney(latestInspection.repairEstimate?.totalMin, latestInspection.currency)} –{' '}
                        {formatMoney(latestInspection.repairEstimate?.totalMax, latestInspection.currency)}
                      </p>
                    )}
                    <Link
                      to={`/dashboard/inspections/${latestInspection._id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      View Inspection Results <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="text-sm text-slate-500 space-y-3">
                    <p>No inspections yet. Add a vehicle and run your first damage scan.</p>
                    <Link
                      to="/dashboard/inspections/new"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Start New Inspection <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Reports Table */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-slate-900">Recent Reports</h2>
                <Link to="/dashboard/history" className="text-xs font-semibold text-blue-600 hover:underline">
                  View All
                </Link>
              </div>
              {completed.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">Completed inspection reports will appear here.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="table table-sm">
                    <thead>
                      <tr className="text-slate-500">
                        <th>Vehicle</th>
                        <th>Severity</th>
                        <th>Estimate Range</th>
                        <th>Report</th>
                      </tr>
                    </thead>
                    <tbody>
                      {completed.slice(0, 6).map((item) => (
                        <tr key={item._id}>
                          <td className="font-medium">
                            <Link to={`/dashboard/inspections/${item._id}`} className="hover:text-blue-600">
                              {item.vehicleId?.brand} {item.vehicleId?.model} ({item.vehicleId?.year})
                            </Link>
                          </td>
                          <td>
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${
                                getSeverityStyle(item.damageSummary?.overallSeverity).badge
                              }`}
                            >
                              {item.damageSummary?.overallSeverity}
                            </span>
                          </td>
                          <td className="font-semibold text-slate-700">
                            {formatMoney(item.repairEstimate?.totalMin, item.currency)} –{' '}
                            {formatMoney(item.repairEstimate?.totalMax, item.currency)}
                          </td>
                          <td className="flex items-center gap-3">
                            <Link
                              to={`/dashboard/inspections/${item._id}/report`}
                              className="text-xs font-semibold text-slate-600 hover:text-blue-600"
                            >
                              Preview
                            </Link>
                            <a
                              href={`/api/inspections/${item._id}/report`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                            >
                              <FileDown className="w-3.5 h-3.5" /> PDF
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
