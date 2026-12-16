import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { seedInitialData } from '../src/seeds/seedData.js';
import { createApp } from '../src/app.js';

// Minimal valid 400x300 PNG buffer generator (uncompressed IDAT chunk or header?
// Wait: image-size only reads PNG IHDR chunk bytes 16-24 for width/height!)
function createDummyPngBuffer(width = 640, height = 480, marker = 1) {
  const buf = Buffer.alloc(64);
  // PNG signature
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buf, 0);
  // IHDR length = 13
  buf.writeUInt32BE(13, 8);
  buf.write('IHDR', 12, 'ascii');
  buf.writeUInt32BE(width, 16);
  buf.writeUInt32BE(height, 20);
  buf[24] = 8; // bit depth
  buf[25] = 2; // RGB
  buf[60] = marker;
  return buf;
}

describe('AutoScan AI Backend API', () => {
  let app;
  const agent = () => request.agent(app);

  beforeAll(async () => {
    await connectDatabase();
    await seedInitialData();
    app = createApp();
  }, 60000);

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('registers, logs in via httpOnly cookie, creates vehicle, uploads image, analyzes, and exports PDF', async () => {
    const client = agent();
    const reg = await client.post('/api/auth/register').send({
      name: 'Test Driver',
      email: 'driver-test@autoscan.ai',
      password: 'Password123!',
      country: 'Bangladesh',
      city: 'Dhaka',
      preferredCurrency: 'BDT',
    });
    expect(reg.status).toBe(201);
    expect(reg.headers['set-cookie']).toBeDefined();

    const me = await client.get('/api/users/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('driver-test@autoscan.ai');

    // Customer cannot access admin overview
    const forbidden = await client.get('/api/admin/overview');
    expect(forbidden.status).toBe(403);

    // Create vehicle
    const vRes = await client.post('/api/vehicles').send({
      brand: 'Toyota',
      model: 'Corolla Axio',
      year: 2019,
      variant: 'G',
      vehicleType: 'Sedan',
      country: 'Bangladesh',
    });
    expect(vRes.status).toBe(201);
    const vehicleId = vRes.body.vehicle._id;

    // Create inspection
    const iRes = await client.post('/api/inspections').send({ vehicleId });
    expect(iRes.status).toBe(201);
    const inspectionId = iRes.body.inspection._id;

    // Reject invalid fake image bytes
    const badUpload = await client
      .post(`/api/inspections/${inspectionId}/images`)
      .attach('images', Buffer.from('not-a-real-image'), {
        filename: 'fake.png',
        contentType: 'image/png',
      });
    expect(badUpload.status).toBe(400);

    // Upload valid PNG bytes
    const pngBuf = createDummyPngBuffer(800, 600, 42);
    const goodUpload = await client
      .post(`/api/inspections/${inspectionId}/images`)
      .field('angles', JSON.stringify(['Front View']))
      .attach('images', pngBuf, {
        filename: 'front.png',
        contentType: 'image/png',
      });
    expect(goodUpload.status).toBe(201);
    expect(goodUpload.body.images).toHaveLength(1);

    // Duplicate upload should be rejected with 409
    const dupUpload = await client
      .post(`/api/inspections/${inspectionId}/images`)
      .attach('images', pngBuf, {
        filename: 'front-dup.png',
        contentType: 'image/png',
      });
    expect(dupUpload.status).toBe(409);

    // Analyze inspection (labeled mock_demo when Python service offline)
    const analyze = await client.post(`/api/inspections/${inspectionId}/analyze`);
    expect(analyze.status).toBe(200);
    expect(analyze.body.inspection.status).toBe('completed');
    expect(analyze.body.inspection.repairEstimate.currency).toBe('BDT');
    expect(analyze.body.inspection.repairEstimate.totalMin).toBeGreaterThan(0);

    // PDF report export
    const pdfRes = await client.get(`/api/inspections/${inspectionId}/report`);
    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers['content-type']).toContain('application/pdf');
  });

  it('allows seeded admin user to view /api/admin/overview', async () => {
    const adminClient = agent();
    const login = await adminClient.post('/api/auth/login').send({
      email: 'admin@autoscan.ai',
      password: 'AdminPass123!',
    });
    expect(login.status).toBe(200);

    const overview = await adminClient.get('/api/admin/overview');
    expect(overview.status).toBe(200);
    expect(overview.body.metrics.usersCount).toBeGreaterThanOrEqual(3);
  });
});
