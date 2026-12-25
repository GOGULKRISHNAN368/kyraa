const test = require('node:test');
const assert = require('node:assert/strict');
const { verifyGoogleCredential } = require('../src/services/googleTokenVerifier');

test('Google verifier checks the ID token against the configured audience', async () => {
  let verificationInput;
  const claims = { sub: 'google-user-1', email: 'customer@example.com', email_verified: true };
  const payload = await verifyGoogleCredential('mock-id-token', {
    audience: 'kyraa-client-id',
    client: {
      verifyIdToken: async (input) => {
        verificationInput = input;
        return { getPayload: () => claims };
      }
    },
    logger: () => {}
  });

  assert.deepEqual(verificationInput, { idToken: 'mock-id-token', audience: 'kyraa-client-id' });
  assert.equal(payload, claims);
});

test('invalid Google tokens are not retried and never appear in the error log', async () => {
  const token = 'mock-private-token-value';
  const logs = [];
  let attempts = 0;
  const result = await verifyGoogleCredential(token, {
    audience: 'kyraa-client-id',
    client: { verifyIdToken: async () => { attempts += 1; throw new Error(`invalid credential: ${token}`); } },
    logger: (line) => logs.push(line),
    pause: async () => {}
  });

  assert.deepEqual(result, { invalidToken: true });
  assert.equal(attempts, 1);
  assert.equal(logs.length, 1);
  assert.equal(logs[0].includes(token), false);
});

test('Google network errors retry three times and return a service failure', async () => {
  let attempts = 0;
  let pauses = 0;
  const result = await verifyGoogleCredential('mock-id-token', {
    audience: 'kyraa-client-id',
    client: { verifyIdToken: async () => { attempts += 1; const error = new Error('Google cert endpoint unavailable'); error.code = 'ECONNRESET'; throw error; } },
    logger: () => {},
    pause: async () => { pauses += 1; }
  });

  assert.deepEqual(result, { networkFailure: true });
  assert.equal(attempts, 3);
  assert.equal(pauses, 2);
});
