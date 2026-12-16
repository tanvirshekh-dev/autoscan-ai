import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Car,
  ScanLine,
  AlertTriangle,
  Plus,
  Trash2,
  CheckCircle2,
  Pencil,
  XCircle,
  Eye,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { extractErrorMessage, http } from '../api/http';
import { useToast } from '../context/ToastContext';
import { formatMoney } from '../utils/formatters';

const EMPTY_PRICE = {
  country: 'Bangladesh',
  city: 'Dhaka',
  currency: 'BDT',
  vehicleBrand: 'Toyota',
  vehicleModel: 'Corolla Axio',
  part: 'Bonnet',
  repairType: 'Dent & Paint',
  minimumPrice: 3000,
  maximumPrice: 6000,
  laborCost: 1500,
  paintingCost: 4000,
  otherCharges: 500,
};

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('overview');
  const [metrics, setMetrics] = useState(null);
  const [users, setUsers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [inspectionStatusFilter, setInspectionStatusFilter] = useState('all');
  const [prices, setPrices] = useState([]);
  const [garages, setGarages] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  const [priceForm, setPriceForm] = useState(EMPTY_PRICE);
  const [editingPriceId, setEditingPriceId] = useState(null);

  const loadAll = async () => {
    try {
      const [mRes, uRes, vRes, iRes, pRes, gRes, fRes] = await Promise.all([
        http.get('/admin/overview'),
        http.get('/admin/users'),
        http.get('/admin/vehicles'),
        http.get('/admin/inspections'),
        http.get('/repair-prices'),
        http.get('/admin/garages'),
        http.get('/admin/feedback'),
      ]);
      setMetrics(mRes.data.metrics);
      setUsers(uRes.data.users || []);
      setVehicles(vRes.data.vehicles || []);
      setInspections(iRes.data.inspections || []);
      setPrices(pRes.data.prices || []);
      setGarages(gRes.data.garages || []);
      setFeedback(fRes.data.feedback || []);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load admin data'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSavePrice = async (e) => {
    e.preventDefault();
    try {
      if (editingPriceId) {
        await http.patch(`/admin/repair-prices/${editingPriceId}`, priceForm);
        showToast('Repair price updated', 'success');
      } else {
        await http.post('/admin/repair-prices', priceForm);
        showToast('Repair price added', 'success');
      }
      setPriceForm(EMPTY_PRICE);
      setEditingPriceId(null);
      await loadAll();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleEditPrice = (p) => {
    setEditingPriceId(p._id);
    setPriceForm({
      country: p.country,
      city: p.city,
      currency: p.currency,
      vehicleBrand: p.vehicleBrand,
      vehicleModel: p.vehicleModel,
      part: p.part,
      repairType: p.repairType,
      minimumPrice: p.minimumPrice,
      maximumPrice: p.maximumPrice,
      laborCost: p.laborCost,
      paintingCost: p.paintingCost,
      otherCharges: p.otherCharges || 0,
    });
  };

  const handleDeletePrice = async (id) => {
    try {
      await http.delete(`/admin/repair-prices/${id}`);
      setPrices((prev) => prev.filter((p) => p._id !== id));
      showToast('Price removed', 'info');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleVerifyGarage = async (id, verificationStatus) => {
    try {
      await http.patch(`/admin/garages/${id}`, { verificationStatus });
      showToast(`Garage marked ${verificationStatus}`, 'success');
      await loadAll();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleUpdateUser = async (id, updates) => {
    try {
      await http.patch(`/admin/users/${id}`, updates);
      showToast('User updated', 'success');
      await loadAll();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const visibleInspections =
    inspectionStatusFilter === 'all'
      ? inspections
      : inspections.filter((i) => i.status === inspectionStatusFilter);

  const tabs = [
    { id: 'overview', label: 'Overview & AI Monitor' },
    { id: 'users', label: `Users (${users.length})` },
    { id: 'vehicles', label: `Vehicles (${vehicles.length})` },
    { id: 'inspections', label: `Inspections (${inspections.length})` },
    { id: 'prices', label: `Repair Prices (${prices.length})` },
    { id: 'garages', label: `Garages (${garages.length})` },
    { id: 'feedback', label: `Feedback (${feedback.length})` },
  ];

  return (
    <DashboardLayout
      title="Admin Console"
      subtitle="Role-protected administration for users, vehicles, AI predictions, BDT repair pricing, garages, and feedback."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                tab === t.id
                  ? 'bg-[#0B132B] text-white border-[#0B132B]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="h-48 rounded-2xl bg-slate-200 animate-pulse" />
        ) : (
          <>
            {tab === 'overview' && metrics && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200">
                  <div className="flex justify-between text-xs text-slate-500 font-semibold">
                    <span>Total Users</span>
                    <Users className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="text-2xl font-bold mt-2">{metrics.usersCount}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200">
                  <div className="flex justify-between text-xs text-slate-500 font-semibold">
                    <span>Registered Vehicles</span>
                    <Car className="w-4 h-4 text-indigo-600" />
                  </div>
                  <p className="text-2xl font-bold mt-2">{metrics.vehiclesCount}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200">
                  <div className="flex justify-between text-xs text-slate-500 font-semibold">
                    <span>Completed / Mock Scans</span>
                    <ScanLine className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-2xl font-bold mt-2">
                    {metrics.completedInspections}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({metrics.mockInspections} mock)
                    </span>
                  </p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200">
                  <div className="flex justify-between text-xs text-slate-500 font-semibold">
                    <span>Failed Inspections</span>
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                  </div>
                  <p className="text-2xl font-bold mt-2">{metrics.failedInspections}</p>
                </div>
              </div>
            )}

            {tab === 'users' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 overflow-x-auto">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Plan</th>
                      <th>Currency</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td className="font-semibold">{u.name}</td>
                        <td>{u.email}</td>
                        <td>
                          <select
                            value={u.role}
                            onChange={(e) => handleUpdateUser(u._id, { role: e.target.value })}
                            className="select select-bordered select-xs bg-white"
                          >
                            <option value="customer">customer</option>
                            <option value="garage_owner">garage_owner</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td>
                          <select
                            value={u.subscription?.plan || 'free'}
                            onChange={(e) => handleUpdateUser(u._id, { plan: e.target.value })}
                            className="select select-bordered select-xs bg-white"
                          >
                            <option value="free">free</option>
                            <option value="pro">pro</option>
                            <option value="enterprise">enterprise</option>
                          </select>
                        </td>
                        <td>{u.preferredCurrency}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'vehicles' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 overflow-x-auto">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Owner</th>
                      <th>Brand & Model</th>
                      <th>Year</th>
                      <th>Type</th>
                      <th>Country</th>
                      <th>Registration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vehicles.map((v) => (
                      <tr key={v._id}>
                        <td className="text-xs">{v.userId?.email || '—'}</td>
                        <td className="font-semibold">
                          {v.brand} {v.model}
                        </td>
                        <td>{v.year}</td>
                        <td>{v.vehicleType}</td>
                        <td>{v.country}</td>
                        <td className="text-xs text-slate-500">{v.registrationNumber || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'inspections' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-bold text-slate-900 text-sm">AI Predictions & Failed Inspections</h2>
                  <select
                    value={inspectionStatusFilter}
                    onChange={(e) => setInspectionStatusFilter(e.target.value)}
                    className="select select-bordered select-xs bg-white"
                  >
                    <option value="all">All Statuses</option>
                    <option value="completed">Completed</option>
                    <option value="failed">Failed Only</option>
                    <option value="processing">Processing</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div className="overflow-x-auto">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Vehicle</th>
                        <th>Status</th>
                        <th>AI Mode</th>
                        <th>Severity</th>
                        <th>Est. Range</th>
                        <th>Review</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleInspections.map((i) => (
                        <tr key={i._id}>
                          <td className="text-xs">{i.userId?.email}</td>
                          <td className="font-semibold">
                            {i.vehicleId?.brand} {i.vehicleId?.model}
                          </td>
                          <td>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                i.status === 'failed'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {i.status}
                            </span>
                            {i.errorMessage && (
                              <p className="text-[10px] text-red-600 mt-0.5">{i.errorMessage}</p>
                            )}
                          </td>
                          <td className="text-xs">{i.aiProviderMode}</td>
                          <td>{i.damageSummary?.overallSeverity || '—'}</td>
                          <td>
                            {formatMoney(i.repairEstimate?.totalMin, i.currency)}–
                            {formatMoney(i.repairEstimate?.totalMax, i.currency)}
                          </td>
                          <td>
                            <Link
                              to={`/dashboard/inspections/${i._id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                            >
                              <Eye className="w-3.5 h-3.5" /> Inspect
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'prices' && (
              <div className="grid lg:grid-cols-3 gap-6">
                <form
                  onSubmit={handleSavePrice}
                  className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3 h-fit"
                >
                  <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                    <Plus className="w-4 h-4 text-blue-600" />
                    {editingPriceId ? 'Edit Repair Price' : 'Add Repair Price Entry'}
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="Brand"
                      value={priceForm.vehicleBrand}
                      onChange={(e) => setPriceForm({ ...priceForm, vehicleBrand: e.target.value })}
                      className="input input-bordered input-xs bg-white"
                    />
                    <input
                      placeholder="Model"
                      value={priceForm.vehicleModel}
                      onChange={(e) => setPriceForm({ ...priceForm, vehicleModel: e.target.value })}
                      className="input input-bordered input-xs bg-white"
                    />
                    <input
                      placeholder="Part"
                      value={priceForm.part}
                      onChange={(e) => setPriceForm({ ...priceForm, part: e.target.value })}
                      className="input input-bordered input-xs bg-white"
                    />
                    <select
                      value={priceForm.repairType}
                      onChange={(e) => setPriceForm({ ...priceForm, repairType: e.target.value })}
                      className="select select-bordered select-xs bg-white"
                    >
                      {['Repair', 'Replace', 'Paint', 'Dent & Paint'].map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="Min Parts"
                      value={priceForm.minimumPrice}
                      onChange={(e) => setPriceForm({ ...priceForm, minimumPrice: Number(e.target.value) })}
                      className="input input-bordered input-xs bg-white"
                    />
                    <input
                      type="number"
                      placeholder="Max Parts"
                      value={priceForm.maximumPrice}
                      onChange={(e) => setPriceForm({ ...priceForm, maximumPrice: Number(e.target.value) })}
                      className="input input-bordered input-xs bg-white"
                    />
                    <input
                      type="number"
                      placeholder="Labor"
                      value={priceForm.laborCost}
                      onChange={(e) => setPriceForm({ ...priceForm, laborCost: Number(e.target.value) })}
                      className="input input-bordered input-xs bg-white"
                    />
                    <input
                      type="number"
                      placeholder="Paint"
                      value={priceForm.paintingCost}
                      onChange={(e) => setPriceForm({ ...priceForm, paintingCost: Number(e.target.value) })}
                      className="input input-bordered input-xs bg-white"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                    >
                      {editingPriceId ? 'Update Price' : 'Save Repair Price'}
                    </button>
                    {editingPriceId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPriceId(null);
                          setPriceForm(EMPTY_PRICE);
                        }}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200 overflow-x-auto">
                  <table className="table table-xs">
                    <thead>
                      <tr>
                        <th>Vehicle</th>
                        <th>Part</th>
                        <th>Type</th>
                        <th>Parts (BDT)</th>
                        <th>Labor + Paint</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prices.map((p) => (
                        <tr key={p._id}>
                          <td className="font-semibold">
                            {p.vehicleBrand} {p.vehicleModel}
                          </td>
                          <td>{p.part}</td>
                          <td>{p.repairType}</td>
                          <td>
                            {p.minimumPrice}–{p.maximumPrice}
                          </td>
                          <td>{p.laborCost + p.paintingCost}</td>
                          <td className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditPrice(p)}
                              className="text-blue-600 hover:text-blue-800"
                              title="Edit"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePrice(p._id)}
                              className="text-red-500 hover:text-red-700"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'garages' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
                {garages.map((g) => (
                  <div
                    key={g._id}
                    className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-slate-200"
                  >
                    <div>
                      <h3 className="font-bold text-slate-900">{g.name}</h3>
                      <p className="text-xs text-slate-500">
                        {g.address} • {g.city} • Owner: {g.ownerId?.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 capitalize">
                        {g.verificationStatus}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleVerifyGarage(g._id, 'verified')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVerifyGarage(g._id, 'rejected')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'feedback' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
                {feedback.length === 0 ? (
                  <p className="text-sm text-slate-500">No user garage quotation feedback submitted yet.</p>
                ) : (
                  feedback.map((f) => (
                    <div key={f._id} className="p-4 rounded-xl border border-slate-200 text-sm space-y-1">
                      <div className="flex justify-between">
                        <span className="font-semibold">{f.userId?.email}</span>
                        <span className="text-xs font-semibold text-amber-600">Rating: {f.userRating}/5</span>
                      </div>
                      <p className="text-xs text-slate-600">
                        Garage: {f.garageName || 'N/A'} | Actual Cost:{' '}
                        {f.actualRepairCost ? formatMoney(f.actualRepairCost, f.currency) : 'N/A'}
                      </p>
                      <p className="text-xs text-slate-500">{f.comments}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
