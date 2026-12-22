import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { z } from 'zod';
import { createApp } from '../src/app.js';
import { parseEnv } from '../src/config/env.js';
import { isCloudinaryConfigured } from '../src/config/cloudinary.js';
import { validate } from '../src/middlewares/validate.middleware.js';
import { errorMiddleware } from '../src/middlewares/error.middleware.js';
import { ApiError } from '../src/utils/ApiError.js';

const testApp = createApp({ allowedOrigins: ['http://localhost:5173'] });

describe('API foundation endpoints', () => {
  it('GET /api/health returns 200 with status, appName, environment, timestamp, and Helmet headers', async () => {
    const res = await request(testApp).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.appName).toBe('Portfolio CMS API');
    expect(res.body.timestamp).toBeTruthy();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('GET /api/ready returns 503 and disconnected status when MongoDB is not connected', async () => {
    const res = await request(testApp).get('/api/ready');

    expect(res.status).toBe(503);
    expect(res.body.status).toBe('not_ready');
    expect(res.body.database.status).toBe('disconnected');
    expect(res.body.timestamp).toBeTruthy();
  });

  it('returns 404 JSON for unknown API routes', async () => {
    const res = await request(testApp).get('/api/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Route not found');
  });

  it('returns 400 for malformed JSON body', async () => {
    const res = await request(testApp)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{ invalid json');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Malformed JSON request body');
  });
});

describe('CORS restrictions', () => {
  it('allows configured frontend origin', async () => {
    const res = await request(testApp)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');

    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  it('blocks unauthorized origin with 403', async () => {
    const res = await request(testApp)
      .get('/api/health')
      .set('Origin', 'https://unauthorized.example.com');

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Origin not allowed by CORS');
  });
});

describe('Environment validation', () => {
  it('parses valid development defaults', () => {
    const parsed = parseEnv({ NODE_ENV: 'development', PORT: '5000' });
    expect(parsed.PORT).toBe(5000);
    expect(parsed.CLIENT_URL).toEqual(['http://localhost:5173']);
  });

  it('rejects invalid PORT values', () => {
    expect(() => parseEnv({ PORT: '99999' })).toThrow(/Invalid environment configuration/);
  });

  it('rejects invalid CLIENT_URL origins', () => {
    expect(() => parseEnv({ CLIENT_URL: 'not-a-url' })).toThrow(/CLIENT_URL/);
  });

  it('rejects missing MONGODB_URI in production', () => {
    expect(() =>
      parseEnv({ NODE_ENV: 'production', CLIENT_URL: 'https://portfolio.example.com' })
    ).toThrow(/MONGODB_URI/);
  });

  it('rejects invalid MONGODB_URI protocol', () => {
    expect(() => parseEnv({ MONGODB_URI: 'http://localhost:27017/db' })).toThrow(/MONGODB_URI/);
  });
});

describe('Validation middleware & error handling', () => {
  it('passes validated data to next() on valid input', () => {
    const schema = z.object({ name: z.string().trim().min(2) });
    const req = { body: { name: '  Alex  ' } };
    let passedError;
    validate(schema, 'body')(req, {}, (err) => {
      passedError = err;
    });

    expect(passedError).toBeUndefined();
    expect(req.body).toEqual({ name: 'Alex' });
  });

  it('forwards ApiError(400) with details on invalid input', () => {
    const schema = z.object({ email: z.string().email() });
    const req = { body: { email: 'bad-email' } };
    let passedError;
    validate(schema, 'body')(req, {}, (err) => {
      passedError = err;
    });

    expect(passedError).toBeInstanceOf(ApiError);
    expect(passedError.statusCode).toBe(400);
    expect(passedError.details).toHaveLength(1);
    expect(passedError.details[0].path).toBe('email');
  });

  it('formats error responses safely via errorMiddleware', () => {
    let statusCode;
    let body;
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(payload) {
        body = payload;
        return this;
      },
    };

    errorMiddleware(new ApiError(422, 'Unprocessable request'), {}, res, () => {});
    expect(statusCode).toBe(422);
    expect(body.success).toBe(false);
    expect(body.message).toBe('Unprocessable request');
  });

  it('detects missing Cloudinary credentials cleanly', () => {
    expect(
      isCloudinaryConfigured({
        CLOUDINARY_CLOUD_NAME: '',
        CLOUDINARY_API_KEY: '',
        CLOUDINARY_API_SECRET: '',
      })
    ).toBe(false);
    expect(
      isCloudinaryConfigured({
        CLOUDINARY_CLOUD_NAME: 'demo',
        CLOUDINARY_API_KEY: 'key',
        CLOUDINARY_API_SECRET: 'secret',
      })
    ).toBe(true);
  });
});
