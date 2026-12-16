import { RepairPrice } from '../models/RepairPrice.js';

// Reference approximate FX rates relative to BDT solely for non-BDT display conversion
// when local country pricing tables have not yet been seeded.
const BDT_TO_CURRENCY_FACTOR = {
  BDT: 1,
  USD: 1 / 120,
  GBP: 1 / 152,
  AED: 1 / 32.7,
  SAR: 1 / 32,
};

function mapSeverityAndActionToRepairType(detection) {
  if (detection.replaceOrRepair === 'Replace') return 'Replace';
  if (detection.damageType.toLowerCase().includes('paint') || detection.damageType.toLowerCase().includes('scratch')) {
    return 'Paint';
  }
  if (detection.damageType.toLowerCase().includes('dent')) {
    return 'Dent & Paint';
  }
  return 'Repair';
}

function roundCurrency(amount, currency) {
  if (currency === 'BDT') return Math.round(amount / 100) * 100;
  return Math.round(amount);
}

/**
 * Database-driven Repair Cost Estimation Engine.
 * Calculates Total = Parts Cost + Labor Cost + Painting Cost + Other Charges.
 * Never fabricates pricing when no matching database record exists.
 */
export async function estimateRepairsForInspection({
  detections,
  vehicle,
  country = 'Bangladesh',
  city = 'Dhaka',
  currency = 'BDT',
}) {
  if (!detections || detections.length === 0) {
    return {
      currency,
      totalMin: 0,
      totalMax: 0,
      hasUnavailablePrices: false,
      hasPreliminaryPrices: false,
      breakdown: [],
    };
  }

  let totalMin = 0;
  let totalMax = 0;
  let hasUnavailablePrices = false;
  let hasPreliminaryPrices = false;
  const breakdown = [];

  for (const det of detections) {
    const repairType = mapSeverityAndActionToRepairType(det);

    // 1. Exact match: country + city + brand + model + part + repairType
    let priceDoc = await RepairPrice.findOne({
      country: new RegExp(`^${country}$`, 'i'),
      city: new RegExp(`^${city}$`, 'i'),
      vehicleBrand: new RegExp(`^${vehicle.brand}$`, 'i'),
      vehicleModel: new RegExp(`^${vehicle.model}$`, 'i'),
      part: new RegExp(`^${det.part}$`, 'i'),
      repairType,
    });

    let pricingStatus = 'exact_match';

    // 2. Fallback: same country + brand + Generic model + part + repairType (preliminary)
    if (!priceDoc) {
      priceDoc = await RepairPrice.findOne({
        country: new RegExp(`^${country}$`, 'i'),
        vehicleBrand: new RegExp(`^${vehicle.brand}$`, 'i'),
        vehicleModel: 'Generic',
        part: new RegExp(`^${det.part}$`, 'i'),
        repairType,
      });
      if (priceDoc) pricingStatus = 'model_fallback_preliminary';
    }

    // 3. Fallback: Bangladesh baseline Generic brand/model + part (preliminary)
    if (!priceDoc) {
      priceDoc = await RepairPrice.findOne({
        vehicleBrand: 'Generic',
        vehicleModel: 'Generic',
        part: new RegExp(`^${det.part}$`, 'i'),
        repairType,
      });
      if (priceDoc) pricingStatus = 'model_fallback_preliminary';
    }

    if (!priceDoc) {
      hasUnavailablePrices = true;
      breakdown.push({
        part: det.part,
        damageType: det.damageType,
        severity: det.severity,
        action: det.repairAction || `${repairType} assessment`,
        partsCostMin: 0,
        partsCostMax: 0,
        laborCost: 0,
        paintingCost: 0,
        otherCharges: 0,
        minTotal: 0,
        maxTotal: 0,
        pricingStatus: 'price_not_available',
        pricingSourceNote: `No pricing record found for ${vehicle.brand} ${vehicle.model} (${det.part} - ${repairType}).`,
      });
      continue;
    }

    if (pricingStatus === 'model_fallback_preliminary') {
      hasPreliminaryPrices = true;
    }

    const factor =
      priceDoc.currency === currency
        ? 1
        : (BDT_TO_CURRENCY_FACTOR[currency] || 1) / (BDT_TO_CURRENCY_FACTOR[priceDoc.currency] || 1);

    const severityMultiplier =
      det.severity === 'Severe' ? 1.2 : det.severity === 'Minor' ? 0.85 : 1.0;

    const partsCostMin = roundCurrency(priceDoc.minimumPrice * factor * severityMultiplier, currency);
    const partsCostMax = roundCurrency(priceDoc.maximumPrice * factor * severityMultiplier, currency);
    const laborCost = roundCurrency(priceDoc.laborCost * factor, currency);
    const paintingCost = roundCurrency(priceDoc.paintingCost * factor, currency);
    const otherCharges = roundCurrency(priceDoc.otherCharges * factor, currency);

    const minTotal = partsCostMin + laborCost + paintingCost + otherCharges;
    const maxTotal = partsCostMax + laborCost + paintingCost + otherCharges;

    totalMin += minTotal;
    totalMax += maxTotal;

    breakdown.push({
      part: det.part,
      damageType: det.damageType,
      severity: det.severity,
      action: det.repairAction || `${repairType} (${det.replaceOrRepair})`,
      partsCostMin,
      partsCostMax,
      laborCost,
      paintingCost,
      otherCharges,
      minTotal,
      maxTotal,
      pricingStatus,
      pricingSourceNote:
        pricingStatus === 'exact_match'
          ? priceDoc.sourceNote
          : `${priceDoc.sourceNote} (Preliminary estimate using generic model reference)`,
    });
  }

  return {
    currency,
    totalMin,
    totalMax,
    hasUnavailablePrices,
    hasPreliminaryPrices,
    breakdown,
  };
}
