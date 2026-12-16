import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage, http } from '../api/http';

const SUBSCRIPTION_TIERS = [
  {
    id: 'free',
    name: 'Free Basic',
    price: '৳0 / month',
    limit: '5 inspections / month',
    features: ['Basic AI damage localization', 'BDT repair estimate', 'PDF export'],
  },
  {
    id: 'pro',
    name: 'Pro Driver & Buyer',
    price: '৳990 / month',
    limit: '50 inspections / month',
    features: ['Unlimited vehicles', 'Multi-currency conversion', 'Priority processing'],
  },
  {
    id: 'enterprise',
    name: 'Garage & Enterprise',
    price: '৳4,900 / month',
    limit: 'Unlimited inspections',
    features: ['Workshop pricing table tools', 'Verified garage badge', 'API access'],
  },
];

export default function ProfileSettingsPage({ tab = 'profile' }) {
  const { user, setUser, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    country: user?.country || 'Bangladesh',
    city: user?.city || 'Dhaka',
    preferredCurrency: user?.preferredCurrency || 'BDT',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await http.patch('/users/me', form);
      setUser(res.data.user);
      showToast('Profile & preferences saved', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Delete your account and all vehicles/inspections permanently?')) return;
    try {
      await http.delete('/users/me');
      await logout().catch(() => {});
      showToast('Account permanently deleted', 'info');
      navigate('/');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <DashboardLayout
      title={
        tab === 'plans'
          ? 'Subscription Plans'
          : tab === 'settings'
            ? 'Account Settings'
            : 'My Profile'
      }
      subtitle="Manage your personal information, regional currency, subscription plan, and data privacy."
    >
      <div className="space-y-6">
        {tab === 'plans' && (
          <div className="grid md:grid-cols-3 gap-5">
            {SUBSCRIPTION_TIERS.map((tier) => {
              const isCurrent = (user?.subscription?.plan || 'free') === tier.id;
              return (
                <div
                  key={tier.id}
                  className={`rounded-2xl p-6 border space-y-4 ${
                    isCurrent
                      ? 'bg-[#0B132B] text-white border-blue-500 shadow-lg'
                      : 'bg-white text-slate-900 border-slate-200 shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg">{tier.name}</h3>
                    {isCurrent && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/20 text-blue-300">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-2xl font-extrabold">{tier.price}</p>
                  <p className={`text-xs ${isCurrent ? 'text-slate-300' : 'text-slate-500'}`}>
                    {tier.limit}
                  </p>
                  <ul className="space-y-2 text-xs">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            isCurrent ? 'text-blue-400' : 'text-emerald-600'
                          }`}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleSave}
            className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4"
          >
            <h2 className="font-bold text-slate-900">Profile & Localization Preferences</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input input-bordered w-full bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email (Read-only)</label>
                <input
                  disabled
                  value={user?.email || ''}
                  className="input input-bordered w-full bg-slate-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
                <input
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="input input-bordered w-full bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                <input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="input input-bordered w-full bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Currency</label>
                <select
                  value={form.preferredCurrency}
                  onChange={(e) => setForm({ ...form, preferredCurrency: e.target.value })}
                  className="select select-bordered w-full bg-white text-sm"
                >
                  <option value="BDT">BDT (৳)</option>
                  <option value="USD">USD ($)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="AED">AED</option>
                  <option value="SAR">SAR</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          <div className="space-y-6">
            <div className="bg-[#0B132B] text-white rounded-2xl p-6 space-y-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                Current Plan
              </span>
              <h3 className="text-2xl font-extrabold capitalize">
                {user?.subscription?.plan || 'free'} Plan
              </h3>
              <p className="text-xs text-slate-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Monthly limit: {user?.subscription?.monthlyInspectionsLimit || 5} inspections
              </p>
              <p className="text-xs text-slate-400">
                Commercial billing integration is scheduled for Phase 4. Admins can adjust plans from the
                Admin Console.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-red-200 space-y-3">
              <h3 className="font-bold text-red-700 text-sm">Privacy & Data Deletion</h3>
              <p className="text-xs text-slate-600">
                Permanently erase your user profile, registered vehicles, uploaded inspections, and
                feedback records.
              </p>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
              >
                <Trash2 className="w-4 h-4" />
                Delete My Account & Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
