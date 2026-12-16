import { useEffect, useState } from 'react';
import { Car, Plus, Pencil, Trash2 } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { extractErrorMessage, http } from '../api/http';
import { useToast } from '../context/ToastContext';

const EMPTY_FORM = {
  brand: '',
  model: '',
  year: 2020,
  variant: '',
  vehicleType: 'Sedan',
  country: 'Bangladesh',
  registrationNumber: '',
  color: '',
};

export default function VehiclesPage() {
  const { showToast } = useToast();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadVehicles = async () => {
    try {
      const res = await http.get('/vehicles');
      setVehicles(res.data.vehicles || []);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await http.patch(`/vehicles/${editingId}`, form);
        showToast('Vehicle updated', 'success');
      } else {
        await http.post('/vehicles', form);
        showToast('Vehicle added', 'success');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadVehicles();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (v) => {
    setEditingId(v._id);
    setForm({
      brand: v.brand,
      model: v.model,
      year: v.year,
      variant: v.variant || '',
      vehicleType: v.vehicleType || 'Sedan',
      country: v.country || 'Bangladesh',
      registrationNumber: v.registrationNumber || '',
      color: v.color || '',
    });
  };

  const handleDelete = async (id) => {
    try {
      await http.delete(`/vehicles/${id}`);
      showToast('Vehicle removed', 'info');
      setVehicles((prev) => prev.filter((v) => v._id !== id));
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <DashboardLayout
      title="My Vehicles"
      subtitle="Register your cars so AI inspections match exact brand, model, and local repair pricing."
    >
      <div className="grid lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4 h-fit"
        >
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-600" />
            {editingId ? 'Edit Vehicle' : 'Register New Vehicle'}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Brand *</label>
              <input
                required
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder="Toyota"
                className="input input-bordered input-sm w-full bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Model *</label>
              <input
                required
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                placeholder="Corolla Axio"
                className="input input-bordered input-sm w-full bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Year *</label>
              <input
                type="number"
                min={1960}
                max={2030}
                required
                value={form.year}
                onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                className="input input-bordered input-sm w-full bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Variant</label>
              <input
                value={form.variant}
                onChange={(e) => setForm({ ...form, variant: e.target.value })}
                placeholder="Hybrid G"
                className="input input-bordered input-sm w-full bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Vehicle Type</label>
              <select
                value={form.vehicleType}
                onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
                className="select select-bordered select-sm w-full bg-white"
              >
                {['Sedan', 'SUV', 'Hatchback', 'MPV', 'Pickup', 'Microbus', 'Motorcycle', 'Other'].map(
                  (t) => (
                    <option key={t} value={t}>{t}</option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
              <input
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="input input-bordered input-sm w-full bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Registration (Optional)</label>
              <input
                value={form.registrationNumber}
                onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
                placeholder="DHAKA METRO-GA..."
                className="input input-bordered input-sm w-full bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Color</label>
              <input
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                placeholder="Pearl White"
                className="input input-bordered input-sm w-full bg-white"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
            >
              {saving ? 'Saving...' : editingId ? 'Update Vehicle' : 'Add Vehicle'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="h-40 rounded-2xl bg-slate-200 animate-pulse" />
          ) : vehicles.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-slate-500">
              No vehicles registered yet. Use the form to add your first vehicle.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {vehicles.map((v) => (
                <div
                  key={v._id}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Car className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">
                          {v.brand} {v.model}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {v.year} • {v.variant || 'Standard'} • {v.vehicleType}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(v)}
                        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(v._id)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 flex flex-wrap gap-3 border-t border-slate-100 pt-3">
                    <span>Country: {v.country}</span>
                    {v.registrationNumber && <span>Reg: {v.registrationNumber}</span>}
                    {v.color && <span>Color: {v.color}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
