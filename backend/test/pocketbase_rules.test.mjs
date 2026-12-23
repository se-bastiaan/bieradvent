import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_DIR = path.resolve(__dirname, '..');
const PB_BIN = path.join(BACKEND_DIR, 'pocketbase');
const MIGRATIONS_DIR = path.join(BACKEND_DIR, 'pb_migrations');
const HOOKS_DIR = path.join(BACKEND_DIR, 'pb_hooks');

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      srv.close(() => resolve(addr.port));
    });
    srv.on('error', reject);
  });
}

async function api(baseUrl, urlPath, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: res.status, json };
}

async function waitForHealth(baseUrl, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      if (res.ok) return;
    } catch {
      // Server still starting
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('PocketBase failed to become healthy in time');
}

const hasBinary = fs.existsSync(PB_BIN);

test('PocketBase live API rules & hooks integration', { skip: !hasBinary }, async (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pb-rules-test-'));
  let proc = null;
  let baseUrl = '';
  const state = {};

  t.after(() => {
    if (proc && !proc.killed) proc.kill('SIGTERM');
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  const migrate = spawnSync(
    PB_BIN,
    ['migrate', 'up', `--dir=${tmpDir}`, `--migrationsDir=${MIGRATIONS_DIR}`],
    { encoding: 'utf8' },
  );
  assert.equal(migrate.status, 0, `migrate up failed: ${migrate.stderr}`);

  const upsert = spawnSync(
    PB_BIN,
    ['superuser', 'upsert', 'super@test.local', 'SuperPass123456!', `--dir=${tmpDir}`],
    { encoding: 'utf8' },
  );
  assert.equal(upsert.status, 0, `superuser upsert failed: ${upsert.stderr}`);

  const port = await getFreePort();
  baseUrl = `http://127.0.0.1:${port}`;
  proc = spawn(
    PB_BIN,
    [
      'serve',
      `--http=127.0.0.1:${port}`,
      `--dir=${tmpDir}`,
      `--migrationsDir=${MIGRATIONS_DIR}`,
      `--hooksDir=${HOOKS_DIR}`,
    ],
    { stdio: 'pipe' },
  );

  await waitForHealth(baseUrl);

  // Authenticate superuser & seed users + beers + Bob's review
  const suAuth = await api(baseUrl, '/api/collections/_superusers/auth-with-password', {
    method: 'POST',
    body: { identity: 'super@test.local', password: 'SuperPass123456!' },
  });
  assert.equal(suAuth.status, 200);
  state.suToken = suAuth.json.token;

  const createUser = async (email, name, role) => {
    const res = await api(baseUrl, '/api/collections/users/records', {
      method: 'POST',
      token: state.suToken,
      body: {
        email,
        name,
        role,
        password: 'UserPass123456!',
        passwordConfirm: 'UserPass123456!',
        verified: true,
      },
    });
    assert.equal(res.status, 200, `Failed to create ${email}: ${JSON.stringify(res.json)}`);
    const auth = await api(baseUrl, `/api/collections/users/impersonate/${res.json.id}`, {
      method: 'POST',
      token: state.suToken,
      body: { duration: 3600 },
    });
    assert.equal(auth.status, 200, `Failed to impersonate ${email}: ${JSON.stringify(auth.json)}`);
    return { record: res.json, token: auth.json.token };
  };

  state.admin = await createUser('admin@test.local', 'Admin', 'admin');
  state.alice = await createUser('alice@test.local', 'Alice', 'user');
  state.bob = await createUser('bob@test.local', 'Bob', 'user');

  const pastBeerRes = await api(baseUrl, '/api/collections/beers/records', {
    method: 'POST',
    token: state.admin.token,
    body: {
      unlock_date: '2020-12-01 00:00:00.000Z',
      name: 'Past Tripel',
      brewery: 'Test Brewery',
      style: 'Tripel',
      abv: 8.5,
    },
  });
  assert.equal(pastBeerRes.status, 200);
  state.pastBeer = pastBeerRes.json;

  const pastBeer2Res = await api(baseUrl, '/api/collections/beers/records', {
    method: 'POST',
    token: state.admin.token,
    body: {
      unlock_date: '2020-12-02 00:00:00.000Z',
      name: 'Past Stout',
      brewery: 'Test Brewery',
      style: 'Stout',
      abv: 9.0,
    },
  });
  assert.equal(pastBeer2Res.status, 200);
  state.pastBeer2 = pastBeer2Res.json;

  const futureBeerRes = await api(baseUrl, '/api/collections/beers/records', {
    method: 'POST',
    token: state.admin.token,
    body: {
      unlock_date: '2099-12-24 00:00:00.000Z',
      name: 'Future Secret Stout',
      brewery: 'Test Brewery',
      style: 'Stout',
      abv: 10.5,
    },
  });
  assert.equal(futureBeerRes.status, 200);
  state.futureBeer = futureBeerRes.json;

  const secretFutureBeerRes = await api(baseUrl, '/api/collections/beers/records', {
    method: 'POST',
    token: state.admin.token,
    body: {
      unlock_date: '2099-12-25 00:00:00.000Z',
      name: 'Hidden Bonus Barleywine',
      brewery: 'Test Brewery',
      style: 'Barleywine',
      abv: 11.2,
      secret: true,
    },
  });
  assert.equal(secretFutureBeerRes.status, 200);
  state.secretFutureBeer = secretFutureBeerRes.json;

  const bobReviewRes = await api(baseUrl, '/api/collections/reviews/records', {
    method: 'POST',
    token: state.bob.token,
    body: {
      beer: state.pastBeer.id,
      user: state.bob.record.id,
      score: 8.5,
      comment: 'Secret bob tasting note',
      userName: 'Spoofed Bob',
    },
  });
  assert.equal(bobReviewRes.status, 200);
  assert.equal(bobReviewRes.json.userName, 'Bob'); // enforceReviewerIdentity hook worked in real PB!
  state.bobReview = bobReviewRes.json;

  const bobReview2Res = await api(baseUrl, '/api/collections/reviews/records', {
    method: 'POST',
    token: state.bob.token,
    body: {
      beer: state.pastBeer2.id,
      user: state.bob.record.id,
      userName: 'Bob',
      score: 7.0,
      comment: 'Second secret bob tasting note',
    },
  });
  assert.equal(bobReview2Res.status, 200);
  state.bobReview2 = bobReview2Res.json;

  const adminFutureReviewRes = await api(baseUrl, '/api/collections/reviews/records', {
    method: 'POST',
    token: state.admin.token,
    body: {
      beer: state.futureBeer.id,
      user: state.admin.record.id,
      userName: 'Admin',
      score: 9.0,
      comment: 'Admin pre-tasting note',
    },
  });
  assert.equal(adminFutureReviewRes.status, 200);

  await t.test('unauthenticated requests cannot enumerate users, reviews, or future beers', async () => {
    const usersRes = await api(baseUrl, '/api/collections/users/records');
    assert.equal(usersRes.status, 200);
    assert.equal(usersRes.json.items.length, 0);

    const reviewsRes = await api(baseUrl, '/api/collections/reviews/records');
    assert.equal(reviewsRes.status, 200);
    assert.equal(reviewsRes.json.items.length, 0);

    const beersRes = await api(baseUrl, '/api/collections/beers/records');
    assert.equal(beersRes.status, 200);
    assert.deepEqual(
      beersRes.json.items.map((b) => b.id),
      [state.pastBeer.id, state.pastBeer2.id],
    );
  });

  await t.test('secret-beers endpoint returns non-secret stubs and omits secret beers', async () => {
    const res = await api(baseUrl, '/api/custom/secret-beers');
    assert.equal(res.status, 200);
    assert.deepEqual(
      res.json.map((b) => b.id),
      [state.pastBeer.id, state.pastBeer2.id, state.futureBeer.id],
    );
    assert.equal(
      res.json.some((b) => b.id === state.secretFutureBeer.id),
      false,
    );
  });

  await t.test('users.updateRule blocks self-rename and role escalation, enforces 120-char name max, and restricts role select', async () => {
    const selfRename = await api(baseUrl, `/api/collections/users/records/${state.alice.record.id}`, {
      method: 'PATCH',
      token: state.alice.token,
      body: { name: 'Admin' },
    });
    assert.ok(selfRename.status === 403 || selfRename.status === 404);

    const longName = await api(baseUrl, `/api/collections/users/records/${state.alice.record.id}`, {
      method: 'PATCH',
      token: state.admin.token,
      body: { name: 'A'.repeat(121) },
    });
    assert.equal(longName.status, 400);

    for (const invalidRole of ['Admin', 'superuser', '']) {
      const badCreate = await api(baseUrl, '/api/collections/users/records', {
        method: 'POST',
        token: state.suToken,
        body: {
          email: `bad-${invalidRole || 'empty'}@test.local`,
          name: 'Bad Role',
          role: invalidRole,
          password: 'UserPass123456!',
          passwordConfirm: 'UserPass123456!',
          verified: true,
        },
      });
      assert.equal(badCreate.status, 400, `Expected 400 creating role="${invalidRole}"`);

      const badPatch = await api(baseUrl, `/api/collections/users/records/${state.alice.record.id}`, {
        method: 'PATCH',
        token: state.admin.token,
        body: { role: invalidRole },
      });
      assert.equal(badPatch.status, 400, `Expected 400 updating role="${invalidRole}"`);
    }
  });

  await t.test('blind rating blocks reading or filtering others reviews and hides locked beer reviewers', async () => {
    const listBefore = await api(
      baseUrl,
      `/api/collections/reviews/records?filter=${encodeURIComponent(`beer="${state.pastBeer.id}" && score>=0`)}`,
      { token: state.alice.token },
    );
    assert.equal(listBefore.status, 200);
    assert.equal(listBefore.json.items.length, 0);

    const viewBefore = await api(baseUrl, `/api/collections/reviews/records/${state.bobReview.id}`, {
      token: state.alice.token,
    });
    assert.equal(viewBefore.status, 404);

    const reviewersPreview = await api(baseUrl, `/api/custom/beer-reviewers/${state.pastBeer.id}`, {
      token: state.alice.token,
    });
    assert.equal(reviewersPreview.status, 200);
    assert.equal(reviewersPreview.json.length, 1);
    assert.equal(reviewersPreview.json[0].userName, 'Bob');
    assert.equal(reviewersPreview.json[0].score, undefined);
    assert.equal(reviewersPreview.json[0].comment, undefined);

    const lockedPreviewAlice = await api(baseUrl, `/api/custom/beer-reviewers/${state.futureBeer.id}`, {
      token: state.alice.token,
    });
    assert.equal(lockedPreviewAlice.status, 404);

    const lockedPreviewAdmin = await api(baseUrl, `/api/custom/beer-reviewers/${state.futureBeer.id}`, {
      token: state.admin.token,
    });
    assert.equal(lockedPreviewAdmin.status, 200);
    assert.equal(lockedPreviewAdmin.json.length, 1);
  });

  await t.test('pre-unlock review is blocked, own review unlocks only that beer, and self-delete is blocked', async () => {
    const futureReview = await api(baseUrl, '/api/collections/reviews/records', {
      method: 'POST',
      token: state.alice.token,
      body: { beer: state.futureBeer.id, user: state.alice.record.id, score: 9 },
    });
    assert.ok(futureReview.status === 400 || futureReview.status === 403);

    const aliceReview = await api(baseUrl, '/api/collections/reviews/records', {
      method: 'POST',
      token: state.alice.token,
      body: {
        beer: state.pastBeer.id,
        user: state.alice.record.id,
        score: 7.5,
        userName: 'Spoofed Alice',
      },
    });
    assert.equal(aliceReview.status, 200);
    assert.equal(aliceReview.json.userName, 'Alice');

    // Duplicate review blocked by unique index
    const duplicate = await api(baseUrl, '/api/collections/reviews/records', {
      method: 'POST',
      token: state.alice.token,
      body: { beer: state.pastBeer.id, user: state.alice.record.id, score: 8 },
    });
    assert.equal(duplicate.status, 400);

    // Community reviews now unlocked for Alice on pastBeer ONLY
    const listAfter = await api(
      baseUrl,
      `/api/collections/reviews/records?filter=${encodeURIComponent(`beer="${state.pastBeer.id}"`)}`,
      { token: state.alice.token },
    );
    assert.equal(listAfter.status, 200);
    assert.equal(listAfter.json.items.length, 2);

    const listOtherBeer = await api(
      baseUrl,
      `/api/collections/reviews/records?filter=${encodeURIComponent(`beer="${state.pastBeer2.id}"`)}`,
      { token: state.alice.token },
    );
    assert.equal(listOtherBeer.status, 200);
    assert.equal(listOtherBeer.json.items.length, 0);

    const viewOtherBeerReview = await api(
      baseUrl,
      `/api/collections/reviews/records/${state.bobReview2.id}`,
      { token: state.alice.token },
    );
    assert.equal(viewOtherBeerReview.status, 404);

    // Alice cannot delete her own review (prevents post-peek-delete)
    const selfDelete = await api(
      baseUrl,
      `/api/collections/reviews/records/${aliceReview.json.id}`,
      { method: 'DELETE', token: state.alice.token },
    );
    assert.ok(selfDelete.status === 403 || selfDelete.status === 404);

    // Admin can delete reviews
    const adminDelete = await api(
      baseUrl,
      `/api/collections/reviews/records/${aliceReview.json.id}`,
      { method: 'DELETE', token: state.admin.token },
    );
    assert.equal(adminDelete.status, 204);
  });

  await t.test('secret-beers deduplicates dates using PocketBase Timezone and DateTime', async () => {
    const createBeer = async (unlock_date, name) => {
      const res = await api(baseUrl, '/api/collections/beers/records', {
        method: 'POST',
        token: state.admin.token,
        body: { unlock_date, name, brewery: 'Test Brewery', style: 'IPA', abv: 6.0 },
      });
      assert.equal(res.status, 200, `Failed to create ${name}: ${JSON.stringify(res.json)}`);
      return res.json;
    };

    const novBeer = await createBeer('2026-11-30 22:00:00.000Z', 'Nov 30 Amsterdam');
    const dec5A = await createBeer('2026-12-04 23:00:00.000Z', 'Dec 5 First');
    const dec5B = await createBeer('2026-12-05 12:00:00.000Z', 'Dec 5 Duplicate');

    try {
      const secretRes = await api(baseUrl, '/api/custom/secret-beers');
      assert.equal(secretRes.status, 200);
      const ids = secretRes.json.map((b) => b.id);
      assert.deepEqual(ids, [
        state.pastBeer.id,
        state.pastBeer2.id,
        novBeer.id,
        dec5A.id,
        state.futureBeer.id,
      ]);
    } finally {
      for (const beer of [novBeer, dec5A, dec5B]) {
        await api(baseUrl, `/api/collections/beers/records/${beer.id}`, {
          method: 'DELETE',
          token: state.admin.token,
        });
      }
    }
  });
});

test('1790704000_add_beer_secret_flag backfills beers outside Dec 1-24', { skip: !hasBinary }, async (t) => {
  const SECRET_MIGRATION = '1790704000_add_beer_secret_flag.js';
  const tmpDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pb-backfill-data-'));
  const tmpMigDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pb-backfill-mig-'));
  let proc = null;

  const stopProc = () => {
    if (proc && !proc.killed) {
      proc.kill('SIGTERM');
      proc = null;
    }
  };

  t.after(() => {
    stopProc();
    fs.rmSync(tmpDataDir, { recursive: true, force: true });
    fs.rmSync(tmpMigDir, { recursive: true, force: true });
  });

  // Apply all migrations prior to 1790704000_add_beer_secret_flag.js
  for (const file of fs.readdirSync(MIGRATIONS_DIR)) {
    if (file < SECRET_MIGRATION) {
      fs.copyFileSync(path.join(MIGRATIONS_DIR, file), path.join(tmpMigDir, file));
    }
  }

  const preMigrate = spawnSync(
    PB_BIN,
    ['migrate', 'up', `--dir=${tmpDataDir}`, `--migrationsDir=${tmpMigDir}`],
    { encoding: 'utf8' },
  );
  assert.equal(preMigrate.status, 0, `pre migrate up failed: ${preMigrate.stderr}`);

  const upsert = spawnSync(
    PB_BIN,
    ['superuser', 'upsert', 'super@test.local', 'SuperPass123456!', `--dir=${tmpDataDir}`],
    { encoding: 'utf8' },
  );
  assert.equal(upsert.status, 0, `superuser upsert failed: ${upsert.stderr}`);

  const startServer = async (withHooks) => {
    const port = await getFreePort();
    const args = [
      'serve',
      `--http=127.0.0.1:${port}`,
      `--dir=${tmpDataDir}`,
      `--migrationsDir=${tmpMigDir}`,
    ];
    if (withHooks) args.push(`--hooksDir=${HOOKS_DIR}`);
    const child = spawn(PB_BIN, args, { stdio: 'pipe' });
    proc = child;
    const url = `http://127.0.0.1:${port}`;
    await waitForHealth(url);
    return { child, url };
  };

  const waitForExit = (child) =>
    new Promise((resolve) => {
      if (child.exitCode !== null) return resolve();
      child.once('exit', () => resolve());
      child.kill('SIGTERM');
    });

  // Seed beers before secret field exists
  const first = await startServer(false);
  const suAuth = await api(first.url, '/api/collections/_superusers/auth-with-password', {
    method: 'POST',
    body: { identity: 'super@test.local', password: 'SuperPass123456!' },
  });
  assert.equal(suAuth.status, 200);
  const suToken = suAuth.json.token;

  const seedBeer = async (name, unlock_date) => {
    const res = await api(first.url, '/api/collections/beers/records', {
      method: 'POST',
      token: suToken,
      body: { name, unlock_date, brewery: 'Test Brewery', style: 'IPA', abv: 6.5 },
    });
    assert.equal(res.status, 200, `Failed to seed ${name}: ${JSON.stringify(res.json)}`);
    return res.json;
  };

  const novBeer = await seedBeer('Nov Beer', '2026-11-30 12:00:00.000Z');
  const dec24Beer = await seedBeer('Dec 24 Beer', '2026-12-24 00:00:00.000Z');
  const dec25Beer = await seedBeer('Dec 25 Beer', '2026-12-25 00:00:00.000Z');

  await waitForExit(first.child);
  proc = null;

  // Apply the secret flag migration and backfill existing rows
  fs.copyFileSync(path.join(MIGRATIONS_DIR, SECRET_MIGRATION), path.join(tmpMigDir, SECRET_MIGRATION));
  const backfillMigrate = spawnSync(
    PB_BIN,
    ['migrate', 'up', `--dir=${tmpDataDir}`, `--migrationsDir=${tmpMigDir}`],
    { encoding: 'utf8' },
  );
  assert.equal(backfillMigrate.status, 0, `backfill migrate up failed: ${backfillMigrate.stderr}`);

  const second = await startServer(true);
  const suAuth2 = await api(second.url, '/api/collections/_superusers/auth-with-password', {
    method: 'POST',
    body: { identity: 'super@test.local', password: 'SuperPass123456!' },
  });
  assert.equal(suAuth2.status, 200);

  const allBeers = await api(second.url, '/api/collections/beers/records', {
    token: suAuth2.json.token,
  });
  assert.equal(allBeers.status, 200);
  const byId = Object.fromEntries(allBeers.json.items.map((b) => [b.id, b]));
  assert.equal(byId[novBeer.id].secret, true);
  assert.equal(byId[dec24Beer.id].secret, false);
  assert.equal(byId[dec25Beer.id].secret, true);

  const secretBeersRes = await api(second.url, '/api/custom/secret-beers');
  assert.equal(secretBeersRes.status, 200);
  assert.deepEqual(
    secretBeersRes.json.map((b) => b.id),
    [dec24Beer.id],
  );
});

test('1790705000_restrict_user_role_select normalizes existing roles and enforces select options', { skip: !hasBinary }, async (t) => {
  const ROLE_MIGRATION = '1790705000_restrict_user_role_select.js';
  const tmpDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pb-role-data-'));
  const tmpMigDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pb-role-mig-'));
  let proc = null;

  const stopProc = () => {
    if (proc && !proc.killed) {
      proc.kill('SIGTERM');
      proc = null;
    }
  };

  t.after(() => {
    stopProc();
    fs.rmSync(tmpDataDir, { recursive: true, force: true });
    fs.rmSync(tmpMigDir, { recursive: true, force: true });
  });

  for (const file of fs.readdirSync(MIGRATIONS_DIR)) {
    if (file < ROLE_MIGRATION) {
      fs.copyFileSync(path.join(MIGRATIONS_DIR, file), path.join(tmpMigDir, file));
    }
  }

  const preMigrate = spawnSync(
    PB_BIN,
    ['migrate', 'up', `--dir=${tmpDataDir}`, `--migrationsDir=${tmpMigDir}`],
    { encoding: 'utf8' },
  );
  assert.equal(preMigrate.status, 0, `pre migrate up failed: ${preMigrate.stderr}`);

  const upsert = spawnSync(
    PB_BIN,
    ['superuser', 'upsert', 'super@test.local', 'SuperPass123456!', `--dir=${tmpDataDir}`],
    { encoding: 'utf8' },
  );
  assert.equal(upsert.status, 0, `superuser upsert failed: ${upsert.stderr}`);

  const startServer = async () => {
    const port = await getFreePort();
    const child = spawn(
      PB_BIN,
      [
        'serve',
        `--http=127.0.0.1:${port}`,
        `--dir=${tmpDataDir}`,
        `--migrationsDir=${tmpMigDir}`,
      ],
      { stdio: 'pipe' },
    );
    proc = child;
    const url = `http://127.0.0.1:${port}`;
    await waitForHealth(url);
    return { child, url };
  };

  const waitForExit = (child) =>
    new Promise((resolve) => {
      if (child.exitCode !== null) return resolve();
      child.once('exit', () => resolve());
      child.kill('SIGTERM');
    });

  const first = await startServer();
  const suAuth = await api(first.url, '/api/collections/_superusers/auth-with-password', {
    method: 'POST',
    body: { identity: 'super@test.local', password: 'SuperPass123456!' },
  });
  assert.equal(suAuth.status, 200);
  const suToken = suAuth.json.token;

  const seedUser = async (email, role) => {
    const res = await api(first.url, '/api/collections/users/records', {
      method: 'POST',
      token: suToken,
      body: {
        email,
        name: email.split('@')[0],
        role,
        password: 'UserPass123456!',
        passwordConfirm: 'UserPass123456!',
        verified: true,
      },
    });
    assert.equal(res.status, 200, `Failed to seed ${email}: ${JSON.stringify(res.json)}`);
    return res.json;
  };

  const capAdmin = await seedUser('capadmin@test.local', 'Admin');
  const normalUser = await seedUser('normal@test.local', 'user');
  const emptyRoleUser = await seedUser('empty@test.local', '');

  await waitForExit(first.child);
  proc = null;

  fs.copyFileSync(path.join(MIGRATIONS_DIR, ROLE_MIGRATION), path.join(tmpMigDir, ROLE_MIGRATION));
  const roleMigrate = spawnSync(
    PB_BIN,
    ['migrate', 'up', `--dir=${tmpDataDir}`, `--migrationsDir=${tmpMigDir}`],
    { encoding: 'utf8' },
  );
  assert.equal(roleMigrate.status, 0, `role migrate up failed: ${roleMigrate.stderr}`);

  const second = await startServer();
  const suAuth2 = await api(second.url, '/api/collections/_superusers/auth-with-password', {
    method: 'POST',
    body: { identity: 'super@test.local', password: 'SuperPass123456!' },
  });
  assert.equal(suAuth2.status, 200);

  const allUsers = await api(second.url, '/api/collections/users/records', {
    token: suAuth2.json.token,
  });
  assert.equal(allUsers.status, 200);
  const byId = Object.fromEntries(allUsers.json.items.map((u) => [u.id, u]));
  assert.equal(byId[capAdmin.id].role, 'admin');
  assert.equal(byId[normalUser.id].role, 'user');
  assert.equal(byId[emptyRoleUser.id].role, 'user');

  const invalidCreate = await api(second.url, '/api/collections/users/records', {
    method: 'POST',
    token: suAuth2.json.token,
    body: {
      email: 'bad@test.local',
      name: 'Bad',
      role: 'Admin',
      password: 'UserPass123456!',
      passwordConfirm: 'UserPass123456!',
      verified: true,
    },
  });
  assert.equal(invalidCreate.status, 400);
});
