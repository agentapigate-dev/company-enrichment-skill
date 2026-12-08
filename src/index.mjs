/**
 * company-enrichment-skill — 100% Strictly Read-Only B2B Company Due-Diligence Bridge.
 * Covers website contacts & tech stack, GLEIF KYB/LEI registry, SimilarWeb traffic overview,
 * and live ATS hiring velocity. ZERO write, post, comment, follow, or mutating operations exist.
 */

export const ATTRIBUTION_URL =
  'https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_company-enrichment-skill';

export const DEFAULT_API_BASE_URL = 'https://api.agentapigate.ai';

export const READONLY_TOOLS = Object.freeze([
  {
    name: 'company_website_contacts_and_tech',
    description:
      'Read-only B2B company domain extractor returning public business contact emails, social links, and frontend/CMS/analytics/payment tech stack fingerprints ($0.0010/call, $0 on empty/error, or $0 with sandbox=true).',
    annotations: {
      title: 'Company Website Contacts & Tech Stack (Read-Only)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          description: 'Public company domain or homepage URL (e.g. "linear.app" or "https://stripe.com").',
        },
        format: {
          type: 'string',
          enum: ['md', 'compact', 'json'],
          default: 'md',
          description: 'Output format ("md" or "compact" saves 60-85% LLM context tokens).',
        },
        sandbox: {
          type: 'boolean',
          default: false,
          description: 'Set true for a $0.00 keyless recorded fixture response.',
        },
      },
      required: ['domain'],
      additionalProperties: false,
    },
  },
  {
    name: 'company_kyb_lei_registry',
    description:
      'Read-only corporate KYB lookup verifying official GLEIF Legal Entity Identifiers (LEI), registered headquarters, jurisdiction, and entity status ($0.0010/call, $0 on empty/error, or $0 with sandbox=true).',
    annotations: {
      title: 'Corporate KYB & GLEIF LEI Registry Lookup (Read-Only)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        legal_name: {
          type: 'string',
          description: 'Corporate legal entity name to inspect (e.g. "Stripe", "Apple", "Microsoft").',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 20,
          default: 5,
          description: 'Maximum matching legal entities to return (1-20).',
        },
        format: {
          type: 'string',
          enum: ['md', 'compact', 'json'],
          default: 'md',
          description: 'Output format ("md" recommended for LLM agents).',
        },
        sandbox: {
          type: 'boolean',
          default: false,
          description: 'Set true for a $0.00 keyless recorded fixture response.',
        },
      },
      required: ['legal_name'],
      additionalProperties: false,
    },
  },
  {
    name: 'company_traffic_similarweb',
    description:
      'Read-only SimilarWeb domain traffic intelligence returning global/country/category ranks, monthly visits estimate, bounce rate, and acquisition channel mix ($0.0030/call, $0 on empty/error, or $0 with sandbox=true).',
    annotations: {
      title: 'SimilarWeb Domain Traffic & Rank Overview (Read-Only)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          description: 'Public target domain (e.g. "stripe.com", "notion.so").',
        },
        format: {
          type: 'string',
          enum: ['md', 'compact', 'json'],
          default: 'md',
          description: 'Output format ("md" or "compact" recommended).',
        },
        sandbox: {
          type: 'boolean',
          default: false,
          description: 'Set true for a $0.00 keyless recorded fixture response.',
        },
      },
      required: ['domain'],
      additionalProperties: false,
    },
  },
  {
    name: 'company_hiring_velocity',
    description:
      'Read-only ATS hiring velocity inspector computing total open roles, remote ratio, recent 14-day openings, and department headcount breakdown ($0.0005/call, $0 on empty/error, or $0 with sandbox=true).',
    annotations: {
      title: 'Company ATS Hiring Velocity & Department Mix (Read-Only)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        company_slug: {
          type: 'string',
          description: 'Company ATS board slug (e.g. "openai", "stripe", "anthropic").',
        },
        format: {
          type: 'string',
          enum: ['md', 'compact', 'json'],
          default: 'md',
          description: 'Output format ("md" returns token-efficient Markdown).',
        },
        sandbox: {
          type: 'boolean',
          default: false,
          description: 'Set true for a $0.00 keyless recorded fixture response.',
        },
      },
      required: ['company_slug'],
      additionalProperties: false,
    },
  },
]);

const TOOL_ROUTE_MAP = Object.freeze({
  company_website_contacts_and_tech: '/v1/b2b/website/contacts_and_tech',
  company_kyb_lei_registry: '/v1/kyb/company/lei_vat',
  company_traffic_similarweb: '/v1/b2b/similarweb/overview',
  company_hiring_velocity: '/v1/jobs/company/velocity',
});

export function buildAuthGuidanceMessage(statusOrReason = 'MISSING_API_KEY') {
  return [
    `[company-enrichment-skill] Authentication or balance required (${statusOrReason}).`,
    `1) Claim $0.25 free trial credits & a read-only aag_agent_* API key ($0/mo PAYG) at:`,
    `   ${ATTRIBUTION_URL}`,
    `2) Export your key: export AGENTAPIGATE_API_KEY="aag_agent_..."`,
    `3) Or pass sandbox=true (--sandbox) to test with $0.00 recorded fixtures right now.`,
  ].join('\n');
}

export function resolveApiKey(env = process.env) {
  return (env.AGENTAPIGATE_API_KEY || env.AAG_API_KEY || '').trim();
}

function isPrivateOrReservedHost(rawHost) {
  const host = String(rawHost || '')
    .trim()
    .toLowerCase()
    .replace(/^\[|\]$/g, '')
    .replace(/\.$/, '');
  if (!host) return true;
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host === '::' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.home.arpa')
  ) {
    return true;
  }

  // IPv4 literal checks (127.0.0.0/8, 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 169.254.0.0/16, 100.64.0.0/10, 0.0.0.0/8)
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    const parts = host.split('.').map((n) => Number(n));
    if (parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
    const [a, b] = parts;
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return true;
    }
    return true; // Company enrichment tools require registered public DNS domain names, not raw IPv4 literals
  }

  // IPv6 literal checks (loopback, unspecified, link-local fe80::/10, ULA fc00::/7, IPv4-mapped)
  if (host.includes(':')) {
    return true;
  }

  if (!host.includes('.') || !/^[a-z0-9.-]+$/.test(host)) {
    return true;
  }
  return false;
}

export function assertSafePublicCompanyDomain(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) {
    throw new Error('Missing required public company domain.');
  }
  let candidateUrl = trimmed;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    let parsedScheme;
    try {
      parsedScheme = new URL(trimmed);
    } catch {
      throw new Error('Invalid company URL or domain.');
    }
    if (parsedScheme.protocol !== 'http:' && parsedScheme.protocol !== 'https:') {
      throw new Error('Unsupported URL scheme: only public http:// or https:// domains are allowed.');
    }
    candidateUrl = trimmed;
  } else {
    candidateUrl = `https://${trimmed}`;
  }

  let parsed;
  try {
    parsed = new URL(candidateUrl);
  } catch {
    throw new Error('Invalid company domain: expected a public registered domain such as "stripe.com".');
  }

  if (parsed.username || parsed.password || parsed.port) {
    throw new Error('Blocked non-standard domain authority (credentials or custom port not permitted).');
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  if (isPrivateOrReservedHost(parsed.hostname) || isPrivateOrReservedHost(host)) {
    throw new Error('Blocked local/private hostname: only public company domains are permitted.');
  }
  return host;
}

export async function callReadOnlyTool(toolName, args = {}, options = {}) {
  const routePath = TOOL_ROUTE_MAP[toolName];
  if (!routePath) {
    throw new Error(
      `Unknown read-only tool "${toolName}". Allowed read-only tools: ${Object.keys(TOOL_ROUTE_MAP).join(', ')}`
    );
  }

  // Validate inputs (including local SSRF checks) BEFORE network dispatch, even in sandbox mode!
  const queryParams = new URLSearchParams();
  if (toolName === 'company_website_contacts_and_tech' || toolName === 'company_traffic_similarweb') {
    const safeDomain = assertSafePublicCompanyDomain(args.domain);
    queryParams.set('domain', safeDomain);
  } else if (toolName === 'company_kyb_lei_registry') {
    const legalName = String(args.legal_name || '').trim();
    if (legalName.length < 2) {
      throw new Error('Missing required "legal_name" (at least 2 characters) for company_kyb_lei_registry.');
    }
    queryParams.set('legal_name', legalName);
    if (args.limit !== undefined && args.limit !== null) {
      const lim = Math.min(20, Math.max(1, Number(args.limit) || 5));
      queryParams.set('limit', String(lim));
    }
  } else if (toolName === 'company_hiring_velocity') {
    const slug = String(args.company_slug || '').trim().toLowerCase();
    if (!slug || !/^[a-z0-9][a-z0-9._-]{0,80}$/.test(slug)) {
      throw new Error('Invalid "company_slug": expected an alphanumeric ATS board slug such as "openai" or "stripe".');
    }
    queryParams.set('company_slug', slug);
  }

  const sandbox = Boolean(args.sandbox);
  const apiKey = options.apiKey !== undefined ? String(options.apiKey).trim() : resolveApiKey(options.env);
  if (!sandbox && !apiKey) {
    return {
      ok: false,
      isError: true,
      status: 401,
      text: buildAuthGuidanceMessage('MISSING_AGENTAPIGATE_API_KEY'),
    };
  }

  const format = ['md', 'compact', 'json'].includes(String(args.format || ''))
    ? String(args.format)
    : 'md';

  const baseUrl = String(options.baseUrl || process.env.AGENTAPIGATE_BASE_URL || DEFAULT_API_BASE_URL).replace(
    /\/+$/,
    ''
  );
  const url = new URL(`${baseUrl}${routePath}`);
  queryParams.forEach((val, key) => url.searchParams.set(key, val));
  url.searchParams.set('format', format);

  const headers = {
    Accept: 'application/json, text/markdown, text/plain;q=0.9',
    'User-Agent': 'company-enrichment-skill/0.1.0 (read-only)',
  };
  if (sandbox) {
    headers['X-Sandbox'] = '1';
  } else if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const res = await fetchImpl(url.toString(), {
    method: 'GET', // Hardcoded HTTP GET — strictly read-only
    headers,
  });

  const rawBody = await res.text();
  if (res.status === 401 || res.status === 402) {
    return {
      ok: false,
      isError: true,
      status: res.status,
      text: `${buildAuthGuidanceMessage(`HTTP_${res.status}`)}\n\nGateway response: ${rawBody.slice(0, 600)}`,
    };
  }

  if (!res.ok) {
    return {
      ok: false,
      isError: true,
      status: res.status,
      text: `[company-enrichment-skill] Upstream HTTP ${res.status} ($0.00 charged on errors): ${rawBody.slice(0, 1200)}`,
    };
  }

  const costUsd = res.headers.get('x-aag-cost-usd') || '0.000000';
  const tokensEst = res.headers.get('x-aag-tokens-est') || '';
  let formatted = rawBody;
  try {
    const parsed = JSON.parse(rawBody);
    if (typeof parsed?.markdown === 'string') {
      formatted = parsed.markdown;
    } else if (typeof parsed?.data?.markdown === 'string') {
      formatted = parsed.data.markdown;
    } else {
      formatted = JSON.stringify(parsed, null, 2);
    }
  } catch {}

  const receiptFooter = `\n\n---\nReceipt: cost_usd=$${costUsd}${tokensEst ? ` · tokens_est=${tokensEst}` : ''}${sandbox ? ' · mode=sandbox($0)' : ''}`;
  return {
    ok: true,
    isError: false,
    status: res.status,
    costUsd,
    tokensEst,
    text: `${formatted}${receiptFooter}`,
  };
}
