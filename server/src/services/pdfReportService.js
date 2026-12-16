import PDFDocument from 'pdfkit';

function formatMoney(amount, currency) {
  if (currency === 'BDT') {
    return `BDT ${Number(amount || 0).toLocaleString('en-US')}`;
  }
  return `${currency} ${Number(amount || 0).toLocaleString('en-US')}`;
}

/**
 * Stream a structured Inspection Report PDF directly to the HTTP response.
 */
export function streamInspectionPdfReport(res, { inspection, vehicle, user }) {
  const doc = new PDFDocument({ margin: 48, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="AutoScan-AI-Report-${inspection._id}.pdf"`
  );

  doc.pipe(res);

  // Header Banner
  doc.rect(0, 0, doc.page.width, 86).fill('#0B132B');
  doc
    .fillColor('#FFFFFF')
    .fontSize(22)
    .font('Helvetica-Bold')
    .text('AutoScan AI', 48, 24);
  doc
    .fillColor('#93C5FD')
    .fontSize(10)
    .font('Helvetica')
    .text('Scan Your Car. Detect Damage. Estimate Repairs.', 48, 52);
  doc
    .fillColor('#E2E8F0')
    .fontSize(10)
    .text(`Inspection ID: ${inspection._id}`, 320, 30, { align: 'right', width: 225 });
  doc.text(
    `Date: ${new Date(inspection.createdAt).toLocaleString('en-GB')}`,
    320,
    46,
    { align: 'right', width: 225 }
  );

  doc.moveDown(3.2);
  doc.fillColor('#0F172A');

  // Mock / Provider Notice
  if (inspection.isMockResult || inspection.aiProviderMode === 'mock_demo') {
    doc
      .rect(48, doc.y, 499, 36)
      .fillAndStroke('#FEF3C7', '#F59E0B');
    doc
      .fillColor('#92400E')
      .fontSize(9)
      .font('Helvetica-Bold')
      .text(
        'NOTICE: Generated under Mock / Demo AI Mode (pending live pretrained CV model connection). Do not use for real repair contracts.',
        58,
        doc.y - 26,
        { width: 479 }
      );
    doc.moveDown(1.5);
  }

  // Vehicle & Customer Info
  doc.fillColor('#0B132B').fontSize(13).font('Helvetica-Bold').text('Vehicle & Inspection Summary');
  doc.moveTo(48, doc.y + 4).lineTo(547, doc.y + 4).stroke('#CBD5E1');
  doc.moveDown(0.7);

  doc.fillColor('#1E293B').fontSize(10).font('Helvetica');
  doc.text(`Vehicle: ${vehicle?.brand || ''} ${vehicle?.model || ''} (${vehicle?.year || ''}) — ${vehicle?.variant || 'Standard'}`);
  doc.text(`Type / Country: ${vehicle?.vehicleType || 'N/A'} | ${inspection.country} (${inspection.city})`);
  if (vehicle?.registrationNumber) {
    doc.text(`Registration: ${vehicle.registrationNumber}`);
  }
  doc.text(`Owner: ${user?.name || 'Customer'} (${user?.email || ''})`);
  doc.text(
    `AI Pipeline: ${inspection.aiModel || 'N/A'} (${inspection.aiModelVersion || ''}) | Provider: ${inspection.aiProviderMode}`
  );
  doc.text(
    `Overall Visible Severity: ${inspection.damageSummary?.overallSeverity || 'N/A'} | Mean Confidence: ${Math.round((inspection.confidence || 0) * 100)}%`
  );
  doc.moveDown(1);

  // Uploaded Angles
  doc.fillColor('#0B132B').fontSize(13).font('Helvetica-Bold').text('Uploaded Inspection Images');
  doc.moveTo(48, doc.y + 4).lineTo(547, doc.y + 4).stroke('#CBD5E1');
  doc.moveDown(0.7);
  doc.fillColor('#334155').fontSize(9.5).font('Helvetica');
  if (inspection.images?.length) {
    inspection.images.forEach((img, idx) => {
      doc.text(
        `${idx + 1}. ${img.angle} — ${img.originalName || 'Uploaded photo'} (${img.width}x${img.height}px, ${img.storageProvider})`
      );
    });
  } else {
    doc.text('No images recorded.');
  }
  doc.moveDown(1);

  // Detected Damages
  doc.fillColor('#0B132B').fontSize(13).font('Helvetica-Bold').text('Detected Visible Damage Areas');
  doc.moveTo(48, doc.y + 4).lineTo(547, doc.y + 4).stroke('#CBD5E1');
  doc.moveDown(0.7);

  if (!inspection.detections?.length) {
    doc
      .fillColor('#334155')
      .fontSize(10)
      .font('Helvetica')
      .text('No reliable damage detections met the confidence threshold.');
  } else {
    inspection.detections.forEach((det, idx) => {
      doc
        .fillColor('#0F172A')
        .fontSize(10.5)
        .font('Helvetica-Bold')
        .text(`${idx + 1}. ${det.part} — ${det.damageType} [${det.severity}]`);
      doc
        .fillColor('#334155')
        .fontSize(9.5)
        .font('Helvetica')
        .text(
          `   Angle: ${det.angle} | Confidence: ${Math.round(det.confidence * 100)}% | Visible Area: ${
            det.visibleDamagePercent !== null && det.visibleDamagePercent !== undefined
              ? `${det.visibleDamagePercent}% of photographed part`
              : 'Not available'
          }`
        );
      doc.text(`   Recommendation (${det.replaceOrRepair}): ${det.repairAction}`);
      if (det.needsProfessionalInspection) {
        doc.fillColor('#B45309').text('   Warning: Physical workshop inspection recommended.');
      }
      doc.moveDown(0.4);
    });
  }

  doc.moveDown(0.8);

  // Repair Cost Estimation
  const est = inspection.repairEstimate || {};
  const curr = est.currency || inspection.currency || 'BDT';
  doc.fillColor('#0B132B').fontSize(13).font('Helvetica-Bold').text(`Estimated Repair Cost Range (${curr})`);
  doc.moveTo(48, doc.y + 4).lineTo(547, doc.y + 4).stroke('#CBD5E1');
  doc.moveDown(0.7);

  if (!est.breakdown?.length) {
    doc.fillColor('#334155').fontSize(10).font('Helvetica').text('No repair cost breakdown generated.');
  } else {
    est.breakdown.forEach((item) => {
      const rangeText =
        item.pricingStatus === 'price_not_available'
          ? 'Price Not Available'
          : `${formatMoney(item.minTotal, curr)} – ${formatMoney(item.maxTotal, curr)}`;
      doc
        .fillColor('#0F172A')
        .fontSize(10)
        .font('Helvetica-Bold')
        .text(`• ${item.part} (${item.damageType}): ${rangeText}`);
      if (item.pricingStatus !== 'price_not_available') {
        doc
          .fillColor('#475569')
          .fontSize(9)
          .font('Helvetica')
          .text(
            `  Parts: ${formatMoney(item.partsCostMin, curr)}–${formatMoney(item.partsCostMax, curr)} | Labor: ${formatMoney(item.laborCost, curr)} | Paint: ${formatMoney(item.paintingCost, curr)} | Other: ${formatMoney(item.otherCharges, curr)}`
          );
      } else {
        doc.fillColor('#B45309').fontSize(9).font('Helvetica').text(`  ${item.pricingSourceNote}`);
      }
    });
    doc.moveDown(0.5);
    doc
      .fillColor('#1E3A8A')
      .fontSize(11.5)
      .font('Helvetica-Bold')
      .text(
        `Total Estimated Range: ${formatMoney(est.totalMin, curr)} – ${formatMoney(est.totalMax, curr)}`
      );
    if (est.hasUnavailablePrices) {
      doc
        .fillColor('#B45309')
        .fontSize(9)
        .font('Helvetica')
        .text('Note: One or more damaged parts do not have verified workshop pricing in the database yet.');
    }
  }

  doc.moveDown(1.2);

  // Limitations & Disclaimer
  doc.rect(48, doc.y, 499, 86).fillAndStroke('#F8FAFC', '#CBD5E1');
  const boxY = doc.y + 10;
  doc
    .fillColor('#0F172A')
    .fontSize(9.5)
    .font('Helvetica-Bold')
    .text('Inspection Limitations & Professional Disclaimer', 58, boxY);
  doc
    .fillColor('#475569')
    .fontSize(8.5)
    .font('Helvetica')
    .text(
      '1. Visible Damage Percentage applies ONLY to the visible photographed part area, not the entire vehicle.\n' +
        '2. Image-based AI screening cannot detect hidden internal, structural, chassis, electrical, or mechanical damage.\n' +
        '3. This report is an informational screening estimate and is NOT a certified mechanical, safety, or insurance inspection.',
      58,
      boxY + 16,
      { width: 479 }
    );

  doc.end();
}
