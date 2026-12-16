import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { http } from '../api/http';
import { formatMoney } from '../utils/formatters';

export default function RepairEstimatesPage() {
  const [prices, setPrices] = useState([]);
  const [garages, setGarages] = useState([]);
  const [brandFilter, setBrandFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([http.get('/repair-prices'), http.get('/garages')])
      .then(([pRes, gRes]) => {
        setPrices(pRes.data.prices || []);
        setGarages(gRes.data.garages || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = prices.filter((p) =>
    `${p.vehicleBrand} ${p.vehicleModel} ${p.part} ${p.city}`
      .toLowerCase()
      .includes(brandFilter.toLowerCase())
  );

  return (
    <DashboardLayout
      title="Repair Cost Reference & Partner Garages"
      subtitle="Transparent database-driven BDT repair rates across Bangladesh workshops."
    >
      <div className="space-y-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-bold text-slate-900">Workshop Repair Price Catalog</h2>
            <input
              placeholder="Filter by brand, model, or part..."
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="input input-bordered input-sm max-w-xs bg-white"
            />
          </div>

          {loading ? (
            <div className="h-40 rounded-xl bg-slate-100 animate-pulse" />
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead>
                  <tr className="text-slate-500">
                    <th>Vehicle</th>
                    <th>Part</th>
                    <th>Type</th>
                    <th>City</th>
                    <th>Parts Range</th>
                    <th>Labor</th>
                    <th>Paint</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p._id}>
                      <td className="font-semibold">
                        {p.vehicleBrand} {p.vehicleModel}
                      </td>
                      <td>{p.part}</td>
                      <td>
                        <span className="px-2 py-0.5 rounded-full text-[11px] bg-blue-50 text-blue-700 font-medium">
                          {p.repairType}
                        </span>
                      </td>
                      <td>{p.city}</td>
                      <td>
                        {formatMoney(p.minimumPrice, p.currency)}–{formatMoney(p.maximumPrice, p.currency)}
                      </td>
                      <td>{formatMoney(p.laborCost, p.currency)}</td>
                      <td>{formatMoney(p.paintingCost, p.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-900">Verified Partner Garages</h2>
          {garages.length === 0 ? (
            <p className="text-sm text-slate-500">No verified partner garages listed yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {garages.map((g) => (
                <div key={g._id} className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900">{g.name}</h3>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-700">
                      Verified
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {g.address} • {g.city}, {g.country}
                  </p>
                  <p className="text-xs text-slate-600">Services: {(g.services || []).join(', ')}</p>
                  <p className="text-xs text-blue-600 font-medium">{g.contact?.phone}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
