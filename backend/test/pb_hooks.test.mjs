import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HOOKS_DIR = path.resolve(__dirname, '../pb_hooks');

class MockTimezone {
  constructor(name) {
    this._name = 'UTC';
    if (typeof name === 'string' && name.trim()) {
      const trimmed = name.trim();
      if (!/(?:^|\/)[a-z]/.test(trimmed)) {
        try {
          const resolved = new Intl.DateTimeFormat('en-US', {
            timeZone: trimmed,
          }).resolvedOptions().timeZone;
          if (!(resolved.toLowerCase() === trimmed.toLowerCase() && resolved !== trimmed)) {
            this._name = trimmed;
          }
        } catch {
          this._name = 'UTC';
        }
      }
    }
  }
  string() {
    return this._name;
  }
}

class MockDateTime {
  constructor(val) {
    if (val === undefined || val === null || val === '') {
      this._date = new Date();
      this._zero = false;
      return;
    }
    let iso = String(val).trim().replace(' ', 'T');
    if (!/[zZ]|[+-]\d{2}:?\d{2}$/.test(iso)) {
      iso += 'Z';
    }
    const d = new Date(iso);
    if (isNaN(d.getTime())) {
      this._date = null;
      this._zero = true;
    } else {
      this._date = d;
      this._zero = false;
    }
  }
  isZero() {
    return this._zero;
  }
  after(other) {
    return Boolean(this._date && other && other._date && this._date.getTime() > other._date.getTime());
  }
  time() {
    const d = this._date || new Date(Date.UTC(0, 11, 31));
    return {
      in(zone) {
        const tz = zone && typeof zone.string === 'function' ? zone.string() : 'UTC';
        const parts = new Intl.DateTimeFormat('en-US', {
          timeZone: tz,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).formatToParts(d);
        const part = (type) => parts.find((p) => p.type === type)?.value || '';
        return {
          format(layout) {
            if (layout === '2006-01-02') {
              return `${part('year')}-${part('month')}-${part('day')}`;
            }
            throw new Error(`Unsupported mock format: ${layout}`);
          },
          year() {
            return Number(part('year'));
          },
        };
      },
    };
  }
}

function loadCjsModule(modPath, env = {}, jsonOverrides = {}) {
  if (modPath.endsWith('.json')) {
    const normalized = path.normalize(modPath);
    for (const [suffix, value] of Object.entries(jsonOverrides)) {
      if (normalized.endsWith(path.normalize(suffix))) {
        return value;
      }
    }
    return JSON.parse(fs.readFileSync(modPath, 'utf8'));
  }
  const mod = { exports: {} };
  const code = fs.readFileSync(modPath, 'utf8');
  vm.runInNewContext(
    code,
    {
      module: mod,
      exports: mod.exports,
      __hooks: HOOKS_DIR,
      require: (p) => loadCjsModule(p, env, jsonOverrides),
      $os: { getenv: (key) => env[key] || '' },
      String,
      Number,
      Math,
      Date,
      Timezone: MockTimezone,
      DateTime: MockDateTime,
    },
    { filename: modPath },
  );
  return mod.exports;
}

function loadHook(filename, env = {}, jsonOverrides = {}) {
  const routes = [];
  const createHooks = [];
  const updateHooks = [];
  const otpHooks = [];
  const requireAuthMiddleware = { name: 'requireAuth' };

  const sandbox = {
    __hooks: HOOKS_DIR,
    require: (p) => loadCjsModule(p, env, jsonOverrides),
    $os: { getenv: (key) => env[key] || '' },
    console,
    Date,
    Timezone: MockTimezone,
    DateTime: MockDateTime,
    String,
    Number,
    Math,
    parseInt,
    isNaN,
    $apis: {
      requireAuth: () => requireAuthMiddleware,
    },
    $dbx: {
      hashExp: (obj) => obj,
    },
    Record: class MockRecord {
      constructor(data = {}) {
        this.id = data.id || '';
        this._data = { ...data };
      }
      get(key) {
        return this._data[key];
      }
      getBool(key) {
        return Boolean(this._data[key]);
      }
      getString(key) {
        return String(this._data[key] ?? '');
      }
      set(key, val) {
        this._data[key] = val;
      }
      email() {
        return this._data.email || '';
      }
    },
    arrayOf: () => [],
    MailerMessage: class MockMailerMessage {
      constructor(opts) {
        Object.assign(this, opts);
      }
    },
    routerAdd: (method, routePath, handler, ...middlewares) => {
      routes.push({ method, routePath, handler, middlewares });
    },
    onRecordCreateRequest: (handler, collection) => {
      createHooks.push({ handler, collection });
    },
    onRecordUpdateRequest: (handler, collection) => {
      updateHooks.push({ handler, collection });
    },
    onMailerRecordOTPSend: (handler, collection) => {
      otpHooks.push({ handler, collection });
    },
  };

  const code = fs.readFileSync(path.join(HOOKS_DIR, filename), 'utf8');
  vm.runInNewContext(code, sandbox, { filename });

  return { routes, createHooks, updateHooks, otpHooks, requireAuthMiddleware, sandbox };
}

test('account_created.pb.js returns e.next() error and skips welcome email on failure', () => {
  const { createHooks, sandbox } = loadHook('account_created.pb.js');
  assert.equal(createHooks.length, 1);
  assert.equal(createHooks[0].collection, 'users');

  let mailSent = 0;
  const validationError = new Error('validation_not_unique');
  const record = new sandbox.Record({ id: 'u1', email: 'dup@example.com', name: 'Tom' });

  const result = createHooks[0].handler({
    next: () => validationError,
    record,
    app: {
      settings: () => ({ meta: { appURL: 'https://example.com' } }),
      newMailClient: () => ({
        send: () => {
          mailSent++;
        },
      }),
      logger: () => ({ error: () => {} }),
    },
  });

  assert.equal(result, validationError);
  assert.equal(mailSent, 0);
});

test('account_created.pb.js sends welcome email with escaped name when e.next() succeeds', () => {
  const { createHooks, sandbox } = loadHook('account_created.pb.js');

  const sentMessages = [];
  const record = new sandbox.Record({
    id: 'u2',
    email: 'tom@example.com',
    name: '<Tom> Proever',
  });

  const result = createHooks[0].handler({
    next: () => null,
    record,
    app: {
      settings: () => ({
        meta: {
          appURL: 'http://127.0.0.1:8090',
          senderAddress: 'noreply@example.com',
          senderName: 'Egel Bier',
        },
      }),
      newMailClient: () => ({
        send: (msg) => sentMessages.push(msg),
      }),
      logger: () => ({ error: () => {} }),
    },
  });

  assert.equal(result, null);
  assert.equal(sentMessages.length, 1);
  assert.equal(sentMessages[0].to[0].address, 'tom@example.com');
  assert.match(sentMessages[0].html, /&lt;Tom&gt;/);
  assert.match(sentMessages[0].html, /<a href="http:\/\/127\.0\.0\.1:8090\/login"/);
  assert.doesNotMatch(sentMessages[0].html, /\/inloggen\b/);
  assert.match(sentMessages[0].text, /http:\/\/127\.0\.0\.1:8090\/login/);
  assert.doesNotMatch(sentMessages[0].text, /\/inloggen\b/);
  assert.match(sentMessages[0].html, /https:\/\/example\.com\/logo\.png/);
});

test('auth_emails.pb.js formats OTP email using shared layout and production logo fallback', () => {
  const { otpHooks } = loadHook('auth_emails.pb.js');
  assert.equal(otpHooks.length, 1);
  assert.equal(otpHooks[0].collection, 'users');

  const message = { subject: '', html: '', text: '' };
  let nextCalled = false;

  otpHooks[0].handler({
    message,
    meta: { password: '87654321' },
    record: { collection: () => ({ otp: { duration: 600 } }) },
    app: { settings: () => ({ meta: { appURL: 'http://localhost:8090' } }) },
    next: () => {
      nextCalled = true;
      return null;
    },
  });

  assert.equal(nextCalled, true);
  assert.match(message.html, /87654321/);
  assert.match(message.html, /10 minuten geldig/);
  assert.match(message.html, /https:\/\/example\.com\/logo\.png/);
  assert.match(message.text, /87654321/);
});

test('reviews.pb.js exposes authenticated score-free beer-reviewers route and blocks name spoofing', () => {
  const { routes, createHooks, updateHooks, requireAuthMiddleware, sandbox } =
    loadHook('reviews.pb.js');

  assert.equal(routes.length, 1);
  assert.equal(routes[0].method, 'GET');
  assert.equal(routes[0].routePath, '/api/custom/beer-reviewers/{beerId}');
  assert.deepEqual(routes[0].middlewares, [requireAuthMiddleware]);

  const regularAuth = {
    isSuperuser: () => false,
    email: () => 'tom@example.com',
    getString: (k) => (k === 'role' ? 'user' : k === 'name' ? 'Tom' : ''),
  };
  const adminAuth = {
    isSuperuser: () => false,
    email: () => 'admin@example.com',
    getString: (k) => (k === 'role' ? 'admin' : k === 'name' ? 'Admin' : ''),
  };
  const beersById = {
    beer_01: new sandbox.Record({ id: 'beer_01', unlock_date: '2020-12-01 00:00:00.000Z' }),
    beer_future: new sandbox.Record({ id: 'beer_future', unlock_date: '2099-12-24 00:00:00.000Z' }),
    beer_empty: new sandbox.Record({ id: 'beer_empty', unlock_date: '' }),
  };

  // Verify route returns only score-free preview fields for an unlocked beer
  let responseStatus = 0;
  let responseBody = null;
  const invokeReviewers = (beerId, auth) => {
    responseStatus = 0;
    responseBody = null;
    routes[0].handler({
      auth,
      request: { pathValue: () => beerId },
      app: {
        findRecordById: (col, id) => {
          if (col === 'beers' && beersById[id]) return beersById[id];
          throw new Error('sql: no rows in result set');
        },
        recordQuery: () => ({
          select: () => ({
            andWhere: () => ({
              orderBy: () => ({
                all: (arr) => {
                  arr.push(
                    new sandbox.Record({
                      id: 'rev_1',
                      user: 'u1',
                      userName: 'Emma',
                      userAvatar: 'emma.png',
                      score: 9.5,
                      comment: 'Secret!',
                    }),
                  );
                },
              }),
            }),
          }),
        }),
        logger: () => ({ error: () => {} }),
      },
      json: (status, body) => {
        responseStatus = status;
        responseBody = body;
      },
    });
  };

  invokeReviewers('beer_01', regularAuth);
  assert.equal(responseStatus, 200);
  assert.deepEqual(JSON.parse(JSON.stringify(responseBody)), [
    { id: 'rev_1', user: 'u1', userName: 'Emma' },
  ]);

  // Verify locked, empty-date, and missing beers return 404 to non-admins
  invokeReviewers('beer_future', regularAuth);
  assert.equal(responseStatus, 404);
  invokeReviewers('beer_empty', regularAuth);
  assert.equal(responseStatus, 404);
  invokeReviewers('beer_missing', regularAuth);
  assert.equal(responseStatus, 404);

  // Admins may preview reviewers of future beers
  invokeReviewers('beer_future', adminAuth);
  assert.equal(responseStatus, 200);

  // Verify non-admin cannot spoof userName on create or update
  const reviewRecord = new sandbox.Record({
    userName: 'Spoofed Admin',
  });

  createHooks[0].handler({ auth: regularAuth, record: reviewRecord, next: () => null });
  assert.equal(reviewRecord.get('userName'), 'Tom');

  reviewRecord.set('userName', 'Spoofed Again');
  updateHooks[0].handler({ auth: regularAuth, record: reviewRecord, next: () => null });
  assert.equal(reviewRecord.get('userName'), 'Tom');
});

test('beers.pb.js excludes secret beers, deduplicates multi-beer dates, and allows non-secret dates', () => {
  const { routes, sandbox } = loadHook('beers.pb.js');
  assert.equal(routes.length, 1);
  assert.equal(routes[0].routePath, '/api/custom/secret-beers');

  let status = 0;
  let body = null;

  routes[0].handler({
    app: {
      recordQuery: () => ({
        select: () => ({
          orderBy: () => ({
            all: (arr) => {
              arr.push(
                new sandbox.Record({
                  id: 'b_nov_public',
                  unlock_date: '2026-11-30 22:00:00.000Z', // 23:00 CET Nov 30, non-secret -> kept
                  secret: false,
                }),
                new sandbox.Record({
                  id: 'b_dec5_secret',
                  unlock_date: '2026-12-04 23:00:00.000Z', // secret on same day -> excluded without hiding normal beer
                  secret: true,
                }),
                new sandbox.Record({
                  id: 'b_dec5_a',
                  unlock_date: '2026-12-04 23:00:00.000Z', // 00:00 CET Dec 5 -> kept
                  secret: false,
                }),
                new sandbox.Record({
                  id: 'b_dec5_b',
                  unlock_date: '2026-12-05 12:00:00.000Z', // Dec 5 duplicate -> hidden
                  secret: false,
                }),
                new sandbox.Record({
                  id: 'b_dec13_secret',
                  unlock_date: '2026-12-13 00:00:00.000Z', // secret mid-month -> excluded
                  secret: true,
                }),
                new sandbox.Record({
                  id: 'b_dec25_secret',
                  unlock_date: '2026-12-25 00:00:00.000Z', // secret Dec 25 -> excluded
                  secret: true,
                }),
                new sandbox.Record({
                  id: 'b_dec25_public',
                  unlock_date: '2026-12-25 00:00:00.000Z', // non-secret Dec 25 -> kept
                  secret: false,
                }),
                new sandbox.Record({
                  id: 'b_jun30',
                  unlock_date: '2026-06-30 10:00:00.000Z', // June 30 CEST -> kept
                  secret: false,
                }),
                new sandbox.Record({
                  id: 'b_jul1_a',
                  unlock_date: '2026-06-30 22:00:00.000Z', // 00:00 CEST July 1 -> kept (distinct from June 30)
                  secret: false,
                }),
                new sandbox.Record({
                  id: 'b_jul1_b',
                  unlock_date: '2026-07-01 10:00:00.000Z', // 12:00 CEST July 1 -> deduplicated with b_jul1_a
                  secret: false,
                }),
                new sandbox.Record({
                  id: 'b_invalid',
                  unlock_date: 'not-a-valid-date', // invalid -> skipped
                }),
                new sandbox.Record({
                  id: 'b_empty',
                  unlock_date: '', // empty -> skipped
                }),
              );
            },
          }),
        }),
      }),
      logger: () => ({ error: () => {} }),
    },
    json: (s, b) => {
      status = s;
      body = b;
    },
  });

  assert.equal(status, 200);
  assert.deepEqual(JSON.parse(JSON.stringify(body)), [
    { id: 'b_nov_public', unlock_date: '2026-11-30 22:00:00.000Z' },
    { id: 'b_dec5_a', unlock_date: '2026-12-04 23:00:00.000Z' },
    { id: 'b_dec25_public', unlock_date: '2026-12-25 00:00:00.000Z' },
    { id: 'b_jun30', unlock_date: '2026-06-30 10:00:00.000Z' },
    { id: 'b_jul1_a', unlock_date: '2026-06-30 22:00:00.000Z' },
  ]);
});

test('beers.pb.js uses configured brand timezone for date deduplication', () => {
  const runSecretBeers = (brandJson, records) => {
    const { routes, sandbox } = loadHook(
      'beers.pb.js',
      { BRAND: 'tz-brand' },
      { 'brand-assets/tz-brand/brand.json': brandJson },
    );
    let status = 0;
    let body = null;
    routes[0].handler({
      app: {
        recordQuery: () => ({
          select: () => ({
            orderBy: () => ({
              all: (arr) => {
                for (const rec of records) {
                  arr.push(new sandbox.Record(rec));
                }
              },
            }),
          }),
        }),
        logger: () => ({ error: () => {} }),
      },
      json: (s, b) => {
        status = s;
        body = b;
      },
    });
    assert.equal(status, 200);
    return JSON.parse(JSON.stringify(body));
  };

  // America/New_York (EST = UTC-5 in December)
  const nyResult = runSecretBeers({ timezone: 'America/New_York' }, [
    { id: 'ny_nov30', unlock_date: '2026-12-01 04:30:00.000Z', secret: false }, // Nov 30 23:30 EST -> kept (distinct from Dec 1)
    { id: 'ny_dec1_a', unlock_date: '2026-12-01 05:00:00.000Z', secret: false }, // Dec 1 00:00 EST -> kept
    { id: 'ny_dec1_b', unlock_date: '2026-12-01 18:00:00.000Z', secret: false }, // Dec 1 duplicate -> hidden
  ]);
  assert.deepEqual(nyResult, [
    { id: 'ny_nov30', unlock_date: '2026-12-01 04:30:00.000Z' },
    { id: 'ny_dec1_a', unlock_date: '2026-12-01 05:00:00.000Z' },
  ]);

  // Asia/Tokyo (JST = UTC+9)
  const tokyoResult = runSecretBeers({ timezone: 'Asia/Tokyo' }, [
    { id: 'tyo_nov30', unlock_date: '2026-11-30 14:30:00.000Z', secret: false }, // Nov 30 23:30 JST -> kept (distinct from Dec 1)
    { id: 'tyo_dec1_a', unlock_date: '2026-11-30 15:00:00.000Z', secret: false }, // Dec 1 00:00 JST -> kept
    { id: 'tyo_dec1_b', unlock_date: '2026-12-01 06:00:00.000Z', secret: false }, // Dec 1 duplicate -> hidden
  ]);
  assert.deepEqual(tokyoResult, [
    { id: 'tyo_nov30', unlock_date: '2026-11-30 14:30:00.000Z' },
    { id: 'tyo_dec1_a', unlock_date: '2026-11-30 15:00:00.000Z' },
  ]);
});

test('brand_config.js loads brand.json for default, BRAND=egelbier, and custom locale/theme/timezone', () => {
  const defaultMod = loadCjsModule(path.join(HOOKS_DIR, 'brand_config.js'));
  const parsedDefault = JSON.parse(JSON.stringify(defaultMod.getBrandConfig()));
  assert.equal(parsedDefault.name, 'Speciaalbier Adventbox');
  assert.equal(parsedDefault.shortName, 'Speciaalbier');
  assert.equal(parsedDefault.locale, 'nl');
  assert.equal(parsedDefault.timezone, 'Europe/Amsterdam');
  assert.equal(parsedDefault.theme.primary, '#eab308');

  const egelMod = loadCjsModule(path.join(HOOKS_DIR, 'brand_config.js'), {
    BRAND: 'egelbier',
  });
  const parsedEgel = JSON.parse(JSON.stringify(egelMod.getBrandConfig()));
  assert.equal(parsedEgel.name, 'Egel Bier Adventbox');
  assert.equal(parsedEgel.shortName, 'Egel Bier');
  assert.equal(parsedEgel.locale, 'nl');
  assert.equal(parsedEgel.timezone, 'Europe/Amsterdam');
  assert.equal(parsedEgel.theme.primary, '#f59e0b');

  const customMod = loadCjsModule(
    path.join(HOOKS_DIR, 'brand_config.js'),
    { BRAND: 'hopclub' },
    {
      'brand-assets/hopclub/brand.json': {
        name: 'Hop Club',
        locale: 'EN-US',
        timezone: 'America/New_York',
        theme: {
          primary: '#22c55e',
          secondary: 'not-a-color',
        },
      },
    },
  );
  const parsedCustom = JSON.parse(JSON.stringify(customMod.getBrandConfig()));
  assert.equal(parsedCustom.name, 'Hop Club Adventbox');
  assert.equal(parsedCustom.locale, 'en');
  assert.equal(parsedCustom.timezone, 'America/New_York');
  assert.equal(parsedCustom.theme.primary, '#22c55e');
  assert.equal(parsedCustom.theme.secondary, '#d97706');

  assert.equal(defaultMod.getBrandConfig(), defaultMod.getBrandConfig());
  assert.equal(defaultMod.getBrandTimezone(), defaultMod.getBrandTimezone());

  for (const validTz of ['UTC', 'Etc/UTC', 'Asia/Kolkata', 'Europe/Kyiv']) {
    const mod = loadCjsModule(
      path.join(HOOKS_DIR, 'brand_config.js'),
      { BRAND: 'tz-valid' },
      { 'brand-assets/tz-valid/brand.json': { timezone: validTz } },
    );
    assert.equal(mod.getBrandConfig().timezone, validTz);
  }

  for (const invalidTz of [
    'Invalid/Zone',
    'Local',
    '+02:00',
    'america/new_york',
    'America/New_york',
  ]) {
    const mod = loadCjsModule(
      path.join(HOOKS_DIR, 'brand_config.js'),
      { BRAND: 'tz-invalid' },
      { 'brand-assets/tz-invalid/brand.json': { timezone: invalidTz } },
    );
    assert.equal(mod.getBrandConfig().timezone, 'Europe/Amsterdam');
  }
});

test('welcome and OTP emails render in English when brand.json sets locale to en', () => {
  const env = { BRAND: 'en-brand' };
  const overrides = { 'brand-assets/en-brand/brand.json': { locale: 'en' } };
  const { createHooks } = loadHook('account_created.pb.js', env, overrides);
  const sentMessages = [];

  createHooks[0].handler({
    next: () => null,
    record: {
      email: () => 'alex@example.com',
      getString: () => 'Alex Hophead',
    },
    app: {
      settings: () => ({
        meta: {
          appURL: 'https://advent.example.com',
          senderAddress: 'noreply@example.com',
          senderName: 'Speciaalbier Adventbox',
        },
      }),
      newMailClient: () => ({
        send: (msg) => sentMessages.push(msg),
      }),
      logger: () => ({ error: () => {} }),
    },
  });

  assert.equal(sentMessages.length, 1);
  assert.match(sentMessages[0].subject, /^Welcome to Speciaalbier Adventbox/);
  assert.match(sentMessages[0].html, /<html lang="en">/);
  assert.match(sentMessages[0].html, /Hi Alex,/);
  assert.match(sentMessages[0].html, /Exclusive craft beer advent calendar/);
  assert.doesNotMatch(sentMessages[0].html, /24 Dagen Handgekozen Biergenot/);
  assert.match(sentMessages[0].html, /https:\/\/advent\.example\.com\/login/);
  assert.doesNotMatch(sentMessages[0].html, /\/inloggen\b/);
  assert.match(sentMessages[0].text, /https:\/\/advent\.example\.com\/login/);
  assert.doesNotMatch(sentMessages[0].text, /\/inloggen\b/);
  assert.match(sentMessages[0].html, /https:\/\/advent\.example\.com\/logo\.png/);

  const { otpHooks } = loadHook('auth_emails.pb.js', env, overrides);
  const otpMessage = { subject: '', html: '', text: '' };
  otpHooks[0].handler({
    message: otpMessage,
    meta: { password: '123456' },
    record: { collection: () => ({ otp: { duration: 600 } }) },
    app: { settings: () => ({ meta: { appURL: 'https://advent.example.com' } }) },
    next: () => null,
  });

  assert.equal(otpMessage.subject, 'Your login code for Speciaalbier Adventbox');
  assert.match(otpMessage.html, /<html lang="en">/);
  assert.match(otpMessage.html, /valid for 10 minutes/);
  assert.match(otpMessage.text, /Your login code is: 123456/);
});

test('welcome and OTP emails HTML-escape subject, preheader, logo URL, and login URL', () => {
  const env = { BRAND: 'special-brand' };
  const overrides = {
    'brand-assets/special-brand/brand.json': { name: 'Hop & Malt <Craft>' },
  };
  const { createHooks } = loadHook('account_created.pb.js', env, overrides);
  const sentMessages = [];

  createHooks[0].handler({
    next: () => null,
    record: {
      email: () => 'alex@example.com',
      getString: () => 'Alex',
    },
    app: {
      settings: () => ({
        meta: {
          appURL: 'https://advent.example.com/?a=1&b="2"',
          senderAddress: 'noreply@example.com',
          senderName: 'Hop & Malt',
        },
      }),
      newMailClient: () => ({
        send: (msg) => sentMessages.push(msg),
      }),
      logger: () => ({ error: () => {} }),
    },
  });

  assert.equal(sentMessages.length, 1);
  assert.match(sentMessages[0].html, /<title>Welkom bij Hop &amp; Malt &lt;Craft&gt; Adventbox/);
  assert.match(sentMessages[0].html, /Je bent uitgenodigd voor Hop &amp; Malt &lt;Craft&gt; Adventbox/);
  assert.match(sentMessages[0].html, /href="https:\/\/advent\.example\.com\/\?a=1&amp;b=&quot;2&quot;\/login"/);
  assert.match(sentMessages[0].html, /src="https:\/\/advent\.example\.com\/\?a=1&amp;b=&quot;2&quot;\/logo\.png"/);
  assert.doesNotMatch(sentMessages[0].html, /<Craft>/);
  assert.match(sentMessages[0].text, /https:\/\/advent\.example\.com\/\?a=1&b="2"\/login/);

  const { otpHooks } = loadHook('auth_emails.pb.js', env, overrides);
  const otpMessage = { subject: '', html: '', text: '' };
  otpHooks[0].handler({
    message: otpMessage,
    meta: { password: '123456' },
    record: { collection: () => ({ otp: { duration: 600 } }) },
    app: { settings: () => ({ meta: { appURL: 'https://advent.example.com/?x=1&y=2' } }) },
    next: () => null,
  });

  assert.match(otpMessage.html, /<title>Je inlogcode voor Hop &amp; Malt &lt;Craft&gt; Adventbox<\/title>/);
  assert.match(otpMessage.html, /src="https:\/\/advent\.example\.com\/\?x=1&amp;y=2\/logo\.png"/);
});
