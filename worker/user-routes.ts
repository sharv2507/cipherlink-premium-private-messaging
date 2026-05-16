import { Hono } from "hono";
import type { Env } from './core-utils';
import { UserEntity, MessageEntity } from "./entities";
import { ok, bad, notFound, isStr } from './core-utils';
import type { MessageConfig } from "@shared/types";
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // AUTH MOCK
  app.post('/api/auth/login', async (c) => {
    const { name } = await c.req.json();
    if (!name) return bad(c, 'Name required');
    let user = await UserEntity.create(c.env, { id: crypto.randomUUID(), name });
    return ok(c, user);
  });
  // MESSAGES CRUD
  app.get('/api/messages', async (c) => {
    const list = await MessageEntity.list(c.env);
    return ok(c, list.items);
  });
  app.post('/api/messages', async (c) => {
    const config = await c.req.json() as MessageConfig;
    if (!config.recipientFirstName || !config.recipientLastName) return bad(c, 'Recipient names required');
    const id = crypto.randomUUID();
    const slug = Math.random().toString(36).substring(2, 10);
    const message = await MessageEntity.create(c.env, { 
      ...config, 
      id, 
      slug, 
      createdAt: Date.now(),
      viewCount: 0,
      attemptCount: 0,
      isActive: true,
      logs: []
    } as any);
    return ok(c, message);
  });
  app.get('/api/messages/:id', async (c) => {
    const entity = new MessageEntity(c.env, c.req.param('id'));
    if (!await entity.exists()) return notFound(c);
    return ok(c, await entity.getState());
  });
  // PUBLIC ACCESS ATTEMPT
  app.post('/api/public/attempt/:slug', async (c) => {
    const slug = c.req.param('slug');
    const { firstName, lastName } = await c.req.json();
    // In a real app, we'd need a slug-to-id index. 
    // For this phase, we'll assume the client passes the ID or we find it.
    // Let's use list to find by slug (inefficient but works for demo/low volume)
    const all = await MessageEntity.list(c.env);
    const msgData = all.items.find(m => m.slug === slug);
    if (!msgData || !msgData.isActive) {
      return ok(c, { status: 'denied', message: 'Link expired or invalid' });
    }
    const entity = new MessageEntity(c.env, msgData.id);
    const ip = c.req.header('cf-connecting-ip') || 'unknown';
    const ua = c.req.header('user-agent') || 'unknown';
    const isMatch = 
      firstName.trim().toLowerCase() === msgData.recipientFirstName.toLowerCase() &&
      lastName.trim().toLowerCase() === msgData.recipientLastName.toLowerCase();
    if (!isMatch) {
      await entity.recordAttempt({ ip, userAgent: ua, providedName: `${firstName} ${lastName}`, status: 'failed' });
      return ok(c, { status: 'denied', redirectUrl: msgData.decoyUrl });
    }
    if (msgData.manualApproval) {
      const log = await entity.recordAttempt({ ip, userAgent: ua, providedName: `${firstName} ${lastName}`, status: 'pending' });
      return ok(c, { status: 'pending', logId: log.id });
    }
    // Success
    await entity.incrementView();
    await entity.recordAttempt({ ip, userAgent: ua, providedName: `${firstName} ${lastName}`, status: 'success' });
    return ok(c, { status: 'granted', secret: msgData.secretContent });
  });
  // POLLING FOR APPROVAL
  app.get('/api/public/poll/:id/:logId', async (c) => {
    const entity = new MessageEntity(c.env, c.req.param('id'));
    const state = await entity.getState();
    const log = state.logs.find(l => l.id === c.req.param('logId'));
    if (log?.status === 'success') {
      await entity.incrementView();
      return ok(c, { status: 'granted', secret: state.secretContent });
    }
    return ok(c, { status: 'pending' });
  });
}