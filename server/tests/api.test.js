import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';

let server;
let baseUrl;
let accessToken;
let workspaceId;
let projectId;
let taskId;

before(async () => {
  await connectDB();
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
});

after(async () => {
  if (projectId && workspaceId && accessToken) {
    await fetch(`${baseUrl}/workspaces/${workspaceId}/projects/${projectId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  }
  await new Promise((resolve) => server.close(resolve));
  await disconnectDB();
});

describe('FlowState API Integration Tests', () => {
  it('GET /api/health returns 200 and connected database', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.database, 'connected');
  });

  it('POST /api/auth/register creates user and default workspace', async () => {
    const email = `test_${Date.now()}@flowstate.dev`;
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Runner',
        email,
        password: 'Password123!',
      }),
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.ok(body.data.accessToken);
    assert.ok(body.data.workspaces[0]._id);
    accessToken = body.data.accessToken;
    workspaceId = body.data.workspaces[0]._id;
  });

  it('POST /api/workspaces/:id/projects creates a project', async () => {
    const res = await fetch(`${baseUrl}/workspaces/${workspaceId}/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ name: 'Integration Project', tag: 'Engineering' }),
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.data.name, 'Integration Project');
    projectId = body.data._id;
  });

  it('POST /api/workspaces/:id/tasks creates a task with FS ticketId', async () => {
    const res = await fetch(`${baseUrl}/workspaces/${workspaceId}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        projectId,
        title: 'Verify integration tests',
        priority: 'High',
      }),
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.match(body.data.ticketId, /^FS-\d+$/);
    taskId = body.data._id;
  });

  it('PATCH /api/workspaces/:id/tasks/:taskId updates task status', async () => {
    const res = await fetch(`${baseUrl}/workspaces/${workspaceId}/tasks/${taskId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ status: 'Done' }),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.data.status, 'Done');
  });
});
