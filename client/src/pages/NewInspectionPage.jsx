import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, Upload, Trash2, ScanLine, AlertCircle } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { extractErrorMessage, http } from '../api/http';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { VEHICLE_ANGLES } from '../utils/formatters';

function readImageDimensions(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = url;
  });
}

export default function NewInspectionPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [vehicles, setVehicles] = useState([]);
  const [vehicleId, setVehicleId] = useState('');
  const [city, setCity] = useState(user?.city || 'Dhaka');
  const [country, setCountry] = useState(user?.country || 'Bangladesh');
  const [currency, setCurrency] = useState(user?.preferredCurrency || 'BDT');
  const [items, setItems] = useState([]); // { file, previewUrl, angle, width, height }
  const [dragActive, setDragActive] = useState(false);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    http
      .get('/vehicles')
      .then((res) => {
        const list = res.data.vehicles || [];
        setVehicles(list);
        if (list.length) setVehicleId(list[0]._id);
      })
      .finally(() => setLoadingVehicles(false));
  }, []);

  const handleFilesSelected = async (fileList) => {
    const incoming = Array.from(fileList || []);
    const allowed = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
    const next = [];

    for (const file of incoming) {
      if (!allowed.has(file.type)) {
        showToast(`${file.name}: Only JPG, JPEG, PNG, and WebP are supported.`, 'error');
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        showToast(`${file.name}: Exceeds 10MB limit.`, 'error');
        continue;
      }
      const alreadyAdded = [...items, ...next].some(
        (existing) => existing.file.name === file.name && existing.file.size === file.size
      );
      if (alreadyAdded) {
        showToast(`${file.name}: Duplicate image skipped.`, 'warning');
        continue;
      }
      if (items.length + next.length >= 6) {
        showToast('Maximum 6 images per inspection.', 'warning');
        break;
      }
      const previewUrl = URL.createObjectURL(file);
      const dims = await readImageDimensions(previewUrl);
      if (dims.width > 0 && (dims.width < 320 || dims.height < 240)) {
        URL.revokeObjectURL(previewUrl);
        showToast(`${file.name}: Resolution (${dims.width}×${dims.height}) is below 320×240 minimum.`, 'error');
        continue;
      }
      next.push({
        file,
        previewUrl,
        width: dims.width,
        height: dims.height,
        angle: VEHICLE_ANGLES[(items.length + next.length) % VEHICLE_ANGLES.length],
      });
    }

    setItems((prev) => [...prev, ...next]);
  };

  const removeItem = (idx) => {
    setItems((prev) => {
      const target = prev[idx];
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const updateAngle = (idx, angle) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, angle } : it)));
  };

  const handleRunInspection = async (e) => {
    e.preventDefault();
    if (!vehicleId) {
      showToast('Please select or register a vehicle first.', 'error');
      return;
    }
    if (!items.length) {
      showToast('Please upload at least one vehicle image.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const createRes = await http.post('/inspections', {
        vehicleId,
        city,
        country,
        currency,
      });
      const inspectionId = createRes.data.inspection._id;

      const formData = new FormData();
      items.forEach((it) => formData.append('images', it.file));
      formData.append('angles', JSON.stringify(items.map((it) => it.angle)));

      await http.post(`/inspections/${inspectionId}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      navigate(`/dashboard/inspections/${inspectionId}/processing`);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to start inspection'), 'error');
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="New Vehicle Inspection"
      subtitle="Upload clear daylight photos across recommended viewing angles for AI damage detection."
    >
      {loadingVehicles ? (
        <div className="h-48 rounded-2xl bg-slate-200 animate-pulse" />
      ) : vehicles.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
          <h2 className="font-bold text-slate-900">No Vehicle Registered Yet</h2>
          <p className="text-sm text-slate-500">
            Add your car details first so repair estimates match your brand and model.
          </p>
          <Link
            to="/dashboard/vehicles"
            className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
          >
            Register Vehicle
          </Link>
        </div>
      ) : (
        <form onSubmit={handleRunInspection} className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Select Vehicle</label>
              <select
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                className="select select-bordered w-full bg-white text-sm"
              >
                {vehicles.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.brand} {v.model} ({v.year}) — {v.vehicleType}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="input input-bordered w-full bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="select select-bordered w-full bg-white text-sm"
              >
                {['BDT', 'USD', 'GBP', 'AED', 'SAR'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Drag & Drop / Camera Capture Box */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              handleFilesSelected(e.dataTransfer.files);
            }}
            className={`rounded-2xl p-6 border-2 border-dashed shadow-sm space-y-4 transition ${
              dragActive ? 'bg-blue-50 border-blue-500' : 'bg-white border-blue-300'
            }`}
          >
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-slate-900">
                  Drag & Drop, Browse, or Capture Photos (Max 6)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Supported: JPG, JPEG, PNG, WebP (min 320×240px, max 10MB each). Duplicates are blocked.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold">
                  <Upload className="w-4 h-4" />
                  Browse Files
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleFilesSelected(e.target.files)}
                    className="hidden"
                  />
                </label>
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold">
                  <Camera className="w-4 h-4" />
                  Mobile Camera
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handleFilesSelected(e.target.files)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {items.length > 0 && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {items.map((it, idx) => (
                  <div key={`${it.file.name}-${idx}`} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                    <div className="relative h-44 bg-slate-900">
                      <img src={it.previewUrl} alt={it.angle} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-600 text-white shadow"
                        title="Remove image"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      {it.width > 0 && (
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-slate-950/75 text-white text-[10px] font-medium">
                          {it.width}×{it.height} • {Math.round(it.file.size / 1024)} KB
                        </span>
                      )}
                    </div>
                    <div className="p-3 space-y-1.5">
                      <p className="text-xs font-medium text-slate-600 truncate">{it.file.name}</p>
                      <select
                        value={it.angle}
                        onChange={(e) => updateAngle(idx, e.target.value)}
                        className="select select-bordered select-xs w-full bg-white"
                      >
                        {VEHICLE_ANGLES.map((a) => (
                          <option key={a} value={a}>{a}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md disabled:opacity-50"
            >
              <ScanLine className="w-4 h-4" />
              {submitting ? 'Uploading & Initializing AI...' : 'Run AI Damage Inspection'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
