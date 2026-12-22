import { describe, it, expect, vi, beforeEach, afterEach, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';

const mockSend = vi.fn();

vi.mock('resend', () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: {
      send: mockSend,
    },
  })),
}));

import { createApp } from '../src/app.js';
import { createContactRateLimiter } from '../src/middlewares/rateLimit.middleware.js';
import { Message } from '../src/models/index.js';
import {
  escapeHtml,
  buildContactNotificationEmail,
  sendContactNotificationEmail,
} from '../src/services/email.service.js';

const TEST_DB_URI = process.env.TEST_MONGODB_URI || '';
const runDbTests = Boolean(TEST_DB_URI);

describe('Contact email template & escaping (unit)', () => {
  it('escapes user-submitted HTML to prevent XSS in notification emails', () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'
    );
  });

  it('builds email containing visitor details, IST timestamp, Admin URL, and plain-text fallback', () => {
    const email = buildContactNotificationEmail(
      {
        name: 'Recruiter <Test>',
        email: 'recruiter@example.com',
        subject: 'Software Engineer Role',
        message: 'Hello Lalit,\nLet us connect!',
        createdAt: new Date('2026-12-20T10:00:00.000Z'),
      },
      { adminMessagesUrl: 'https://portfolio.example.com/admin/messages' }
    );

    expect(email.subject).toBe('New Portfolio Contact Message – Recruiter <Test>');
    expect(email.html).toContain('Recruiter &lt;Test&gt;');
    expect(email.html).not.toContain('Recruiter <Test>');
    expect(email.html).toContain('recruiter@example.com');
    expect(email.html).toContain('Software Engineer Role');
    expect(email.html).toContain('Hello Lalit,<br />Let us connect!');
    expect(email.html).toContain('IST');
    expect(email.html).toContain('https://portfolio.example.com/admin/messages');

    expect(email.text).toContain('Recruiter <Test>');
    expect(email.text).toContain('IST');
    expect(email.text).toContain('https://portfolio.example.com/admin/messages');
  });

  it('does not crash when email credentials are missing', async () => {
    const prevKey = process.env.RESEND_API_KEY;
    const prevTo = process.env.CONTACT_NOTIFICATION_EMAIL;
    const prevFrom = process.env.CONTACT_FROM_EMAIL;
    process.env.RESEND_API_KEY = '';
    process.env.CONTACT_NOTIFICATION_EMAIL = '';
    process.env.CONTACT_FROM_EMAIL = '';

    const result = await sendContactNotificationEmail({
      name: 'Alice',
      email: 'alice@example.com',
      subject: 'Hi',
      message: 'Testing missing config behavior.',
    });

    process.env.RESEND_API_KEY = prevKey ?? '';
    process.env.CONTACT_NOTIFICATION_EMAIL = prevTo ?? '';
    process.env.CONTACT_FROM_EMAIL = prevFrom ?? '';

    expect(result.sent).toBe(false);
    expect(result.skipped).toBe(true);
    expect(mockSend).not.toHaveBeenCalled();
  });
});

describe.skipIf(!runDbTests)('Contact form email notification integration', () => {
  let app;

  beforeAll(async () => {
    await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 5000 });
    await mongoose.connection.dropDatabase();
    await Message.syncIndexes();
    app = createApp({
      allowedOrigins: ['http://localhost:5173'],
      contactLimiter: createContactRateLimiter({ windowMs: 60000, max: 20 }),
    });
  });

  beforeEach(() => {
    mockSend.mockReset();
    process.env.RESEND_API_KEY = 're_test_mock_key';
    process.env.CONTACT_NOTIFICATION_EMAIL = 'lalitdhone11@gmail.com';
    process.env.CONTACT_FROM_EMAIL = 'Portfolio <onboarding@resend.dev>';
  });

  afterEach(async () => {
    await Message.deleteMany({});
  });

  afterAll(async () => {
    delete process.env.RESEND_API_KEY;
    delete process.env.CONTACT_NOTIFICATION_EMAIL;
    delete process.env.CONTACT_FROM_EMAIL;
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
  });

  it('saves message to MongoDB and sends exactly one email notification', async () => {
    mockSend.mockResolvedValueOnce({ data: { id: 'email_123' }, error: null });

    const res = await request(app).post('/api/contact').send({
      name: 'Priya Sharma',
      email: 'priya@company.com',
      subject: 'Interview Opportunity',
      message: 'We would love to schedule a technical interview.',
    });

    expect(res.status).toBe(201);
    expect(await Message.countDocuments()).toBe(1);
    expect(mockSend).toHaveBeenCalledTimes(1);

    const callArg = mockSend.mock.calls[0][0];
    expect(callArg.from).toBe('Portfolio <onboarding@resend.dev>');
    expect(callArg.to).toEqual(['lalitdhone11@gmail.com']);
    expect(callArg.replyTo).toBe('priya@company.com');
    expect(callArg.subject).toBe('New Portfolio Contact Message – Priya Sharma');
  });

  it('keeps saved message and returns 201 when Resend returns an error object', async () => {
    mockSend.mockResolvedValueOnce({ data: null, error: { message: 'Provider rejected' } });

    const res = await request(app).post('/api/contact').send({
      name: 'Neha Verma',
      email: 'neha@company.com',
      subject: 'Role Inquiry',
      message: 'Reaching out about a software engineering opportunity.',
    });

    expect(res.status).toBe(201);
    expect(await Message.countDocuments()).toBe(1);
    expect(mockSend).toHaveBeenCalledTimes(1);
  });

  it('returns 500 and does not trigger email when MongoDB save fails', async () => {
    const spy = vi.spyOn(Message, 'create').mockRejectedValueOnce(new Error('DB write error'));

    const res = await request(app).post('/api/contact').send({
      name: 'Karan Mehta',
      email: 'karan@company.com',
      subject: 'DB Failure Test',
      message: 'This message should fail to persist to MongoDB.',
    });

    spy.mockRestore();
    expect(res.status).toBe(500);
    expect(await Message.countDocuments()).toBe(0);
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('keeps saved message and returns 201 even when email delivery fails', async () => {
    mockSend.mockRejectedValueOnce(new Error('Resend network failure'));

    const res = await request(app).post('/api/contact').send({
      name: 'Rohan Patel',
      email: 'rohan@company.com',
      subject: 'Collaboration',
      message: 'Interested in collaborating on a full-stack project.',
    });

    expect(res.status).toBe(201);
    expect(await Message.countDocuments()).toBe(1);
    expect(mockSend).toHaveBeenCalledTimes(1);
  });

  it('does not trigger email on invalid contact submissions', async () => {
    const res = await request(app).post('/api/contact').send({
      name: 'A',
      email: 'bad-email',
      subject: 'X',
      message: 'short',
    });

    expect(res.status).toBe(400);
    expect(await Message.countDocuments()).toBe(0);
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('does not trigger email or save message on honeypot spam submissions', async () => {
    const res = await request(app).post('/api/contact').send({
      name: 'Spam Bot',
      email: 'bot@spam.example',
      subject: 'Cheap SEO',
      message: 'This is a honeypot spam submission message body.',
      website: 'https://spam.example',
    });

    expect(res.status).toBe(201);
    expect(await Message.countDocuments()).toBe(0);
    expect(mockSend).not.toHaveBeenCalled();
  });
});
