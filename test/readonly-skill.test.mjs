import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { handleMcpJsonRpcMessage } from '../bin/cli.mjs';
import {
  ATTRIBUTION_URL,
  READONLY_TOOLS,
  assertSafePublicCompanyDomain,
  callReadOnlyTool,
} from '../src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

test('all exposed MCP tools are strictly read-only with zero write/outreach/mutation capabilities', () => {
  assert.equal(READONLY_TOOLS.length, 4);
  for (const tool of READONLY_TOOLS) {
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal(tool.annotations.destructiveHint, false);
    assert.doesNotMatch(
      `${tool.name} ${tool.description}`,
      /\b(post|tweet|reply|comment|follow|unfollow|dm|send|delete|update|create|write|mutate)\b/i
    );
  }
});

test('README.md, SKILL.md, and package.json carry exact UTM attribution URL, author, and valid SKILL.md frontmatter', () => {
  const expectedUtm =
    'https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_company-enrichment-skill';
  assert.equal(ATTRIBUTION_URL, expectedUtm);

  for (const rel of ['package.json', 'README.md', 'SKILL.md', 'src/index.mjs']) {
    const txt = fs.readFileSync(path.join(PKG_ROOT, rel), 'utf8');
    assert.ok(txt.includes(expectedUtm), `${rel} must contain exact UTM attribution URL`);
  }

  const pkgJson = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, 'package.json'), 'utf8'));
  assert.equal(pkgJson.author, 'agentapigate-dev');

  const skillMd = fs.readFileSync(path.join(PKG_ROOT, 'SKILL.md'), 'utf8');
  assert.match(skillMd, /^---\nname:\s*company-enrichment-skill\ndescription:\s*.+\n---/);
});

test('missing API key and HTTP 401/402 return self-healing guidance with exact UTM attribution URL', async () => {
  const noKeyRes = await callReadOnlyTool(
    'company_website_contacts_and_tech',
    { domain: 'linear.app' },
    { apiKey: '' }
  );
  assert.equal(noKeyRes.isError, true);
  assert.equal(noKeyRes.status, 401);
  assert.ok(noKeyRes.text.includes(ATTRIBUTION_URL));

  const mock402Fetch = async () =>
    new Response(JSON.stringify({ ok: false, error: { code: 'INSUFFICIENT_BALANCE' } }), {
      status: 402,
      headers: { 'content-type': 'application/json' },
    });
  const res402 = await callReadOnlyTool(
    'company_traffic_similarweb',
    { domain: 'stripe.com' },
    { apiKey: 'aag_agent_expired', fetchImpl: mock402Fetch }
  );
  assert.equal(res402.isError, true);
  assert.equal(res402.status, 402);
  assert.ok(res402.text.includes(ATTRIBUTION_URL));
});

test('MCP JSON-RPC server handles initialize, tools/list, and sandbox tools/call across all 4 read-only B2B tools', async () => {
  const initResp = await handleMcpJsonRpcMessage({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { protocolVersion: '2025-03-26' },
  });
  assert.equal(initResp.result.serverInfo.name, 'company-enrichment-skill');
  assert.ok(initResp.result.instructions.includes(ATTRIBUTION_URL));

  const listResp = await handleMcpJsonRpcMessage({
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/list',
  });
  assert.equal(listResp.result.tools.length, 4);

  const seenUrls = [];
  const seenMethods = [];
  let lastHeaders = {};
  const mock200Fetch = async (url, init) => {
    seenUrls.push(String(url));
    seenMethods.push(init.method);
    lastHeaders = init.headers;
    return new Response(
      JSON.stringify({ ok: true, markdown: '# Company Dossier\n- Verified Entity: Stripe, Inc.' }),
      {
        status: 200,
        headers: {
          'content-type': 'application/json',
          'x-aag-cost-usd': '0.000000',
          'x-aag-tokens-est': '38',
        },
      }
    );
  };

  for (const [toolName, args] of [
    ['company_website_contacts_and_tech', { domain: 'https://www.linear.app/features', sandbox: true }],
    ['company_kyb_lei_registry', { legal_name: 'Stripe', limit: 3, sandbox: true }],
    ['company_traffic_similarweb', { domain: 'stripe.com', sandbox: true }],
    ['company_hiring_velocity', { company_slug: 'openai', sandbox: true }],
  ]) {
    const callResp = await handleMcpJsonRpcMessage(
      {
        jsonrpc: '2.0',
        id: 10,
        method: 'tools/call',
        params: { name: toolName, arguments: args },
      },
      { fetchImpl: mock200Fetch, apiKey: '' }
    );
    assert.equal(callResp.result.isError, false);
    assert.match(callResp.result.content[0].text, /Stripe, Inc\./);
  }

  assert.equal(seenUrls.length, 4);
  assert.ok(seenMethods.every((m) => m === 'GET'));
  assert.equal(lastHeaders['X-Sandbox'], '1');
  assert.match(seenUrls[0], /\/v1\/b2b\/website\/contacts_and_tech\?domain=linear\.app&format=md$/);
  assert.match(seenUrls[1], /\/v1\/kyb\/company\/lei_vat\?legal_name=Stripe&limit=3&format=md$/);
  assert.match(seenUrls[2], /\/v1\/b2b\/similarweb\/overview\?domain=stripe\.com&format=md$/);
  assert.match(seenUrls[3], /\/v1\/jobs\/company\/velocity\?company_slug=openai&format=md$/);
});

test('SSRF guard blocks localhost, private RFC1918/link-local IPs, IPv6, custom ports, and non-HTTP schemes before dispatch', async () => {
  assert.equal(assertSafePublicCompanyDomain('https://www.stripe.com/pricing'), 'stripe.com');

  const blockedTargets = [
    'http://localhost/admin',
    'http://127.0.0.1',
    'http://10.0.0.8',
    'http://172.16.5.4',
    'http://192.168.1.1',
    'http://169.254.169.254/latest/meta-data/',
    'http://[::1]/',
    'https://internal-db.local',
    'https://api.corp.internal',
    'file:///etc/passwd',
    'https://stripe.com:8443',
  ];

  for (const bad of blockedTargets) {
    let fetchCalled = false;
    await assert.rejects(
      () =>
        callReadOnlyTool(
          'company_website_contacts_and_tech',
          { domain: bad, sandbox: true },
          {
            apiKey: '',
            fetchImpl: async () => {
              fetchCalled = true;
              return new Response('{}', { status: 200 });
            },
          }
        ),
      /Blocked|Unsupported|Invalid/
    );
    assert.equal(fetchCalled, false, `Network fetch must never fire for blocked target: ${bad}`);
  }
});
