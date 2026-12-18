const request = require('supertest');
const mongoose = require('mongoose');
require('dotenv').config();

const app = require('../server');
const User = require('../models/User');
const Incident = require('../models/Incident');

const testEmail = `test_${Date.now()}@opspulse.dev`;
let token;
let userId;
let incidentId;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
});

afterAll(async () => {
  if (userId) {
    await Incident.deleteMany({ createdBy: userId });
    await User.findByIdAndDelete(userId);
  }
  await mongoose.connection.close();
});

describe('OpsPulse API', () => {
  test('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('GET /api/incidents blocks unauthenticated requests', async () => {
    const res = await request(app).get('/api/incidents');
    expect(res.statusCode).toBe(401);
  });

  test('POST /api/auth/register creates a user and returns JWT', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test Engineer',
      email: testEmail,
      password: 'password123',
    });
    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
    token = res.body.token;
    userId = res.body.user.id;
  });

  test('POST /api/incidents creates an incident for authenticated user', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'API Gateway 502 Spike',
        service: 'API Gateway',
        severity: 'Critical',
        status: 'Open',
        description: 'Upstream timeout during peak load.',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe('API Gateway 502 Spike');
    incidentId = res.body._id;
  });

  test('GET /api/incidents/stats returns aggregated counts', async () => {
    const res = await request(app)
      .get('/api/incidents/stats')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.critical).toBe(1);
  });

  test('PUT /api/incidents/:id updates incident status', async () => {
    const res = await request(app)
      .put(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Resolved' });
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('Resolved');
  });

  test('DELETE /api/incidents/:id deletes the incident', async () => {
    const res = await request(app)
      .delete(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
  });
});