---
name: company-enrichment-skill
description: Read-only B2B company enrichment, website business contacts & tech stack, official GLEIF KYB/LEI entity verification, SimilarWeb domain traffic intelligence, and live ATS hiring velocity for AI research and GTM due-diligence agents. Strictly read-only — zero write or outreach actions.
---

# B2B Company Enrichment & Due-Diligence Skill (100% Read-Only)

Use this skill whenever the user or task needs **B2B company due diligence**, **public website contact emails & tech stack fingerprints**, **corporate KYB / GLEIF LEI verification**, **SimilarWeb traffic & rank estimates**, or **live ATS hiring velocity signals**.

## Safety & Read-Only Contract
- **100% Read-Only**: Executes strictly read-only HTTP `GET` queries (`b2b.website.contacts_and_tech`, `kyb.company.lei_vat`, `b2b.similarweb.overview`, `jobs.company.velocity`). Contains **zero** write, email-sending, form-submission, post, follow, or mutating capabilities, and blocks private/localhost/IP literals locally via SSRF validation.
- **Token-Efficient Output**: Always request `format=md` or `format=compact` so company dossiers stay compact (`~400–900` tokens) instead of raw HTML/JSON dumps.
- **Scoped Budget Key Recommended**: Authenticate via `AGENTAPIGATE_API_KEY` (or `AAG_API_KEY`) using a read-only `aag_agent_*` sub-key configured with a daily USD ceiling (e.g. `$1–$5/day`).
- **Get an API Key ($0.25 Free Trial Credit, $0/mo PAYG)**: [https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_company-enrichment-skill](https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_company-enrichment-skill)

## Zero-Key `$0.00` Sandbox Smoke Test
Verify connectivity or inspect real response schemas before setting `AGENTAPIGATE_API_KEY` by passing `--sandbox` (or header `X-Sandbox: 1`):

```bash
npx -y company-enrichment-skill contacts "linear.app" --sandbox
```

## Standard 4-Step B2B Due-Diligence Workflow (`$0.0055` Total)

### 1. Website Business Contacts, Social Profiles & Tech Stack (`$0.0010/call`)
```bash
npx -y company-enrichment-skill contacts "linear.app" --format md
```

Direct REST equivalent:
```bash
curl -sS "https://api.agentapigate.ai/v1/b2b/website/contacts_and_tech?domain=linear.app&format=md" \
  -H "Authorization: Bearer $AGENTAPIGATE_API_KEY" \
  -H "X-AAG-Max-Cost: 0.0050"
```

### 2. Corporate KYB & Official GLEIF LEI Verification (`$0.0010/call`)
```bash
npx -y company-enrichment-skill kyb "Stripe" --limit 5 --format md
```

### 3. SimilarWeb Domain Traffic, Ranks & Channel Overview (`$0.0030/call`)
```bash
npx -y company-enrichment-skill traffic "stripe.com" --format md
```

### 4. Live ATS Hiring Velocity & Department Breakdown (`$0.0005/call`)
```bash
npx -y company-enrichment-skill hiring "openai" --format md
```

## Mounting as an MCP Server (Stdio or Stateless Streamable HTTP)

### Option A: Local `npx` Stdio Bridge
```json
{
  "mcpServers": {
    "company-enrichment": {
      "command": "npx",
      "args": ["-y", "company-enrichment-skill", "mcp"],
      "env": {
        "AGENTAPIGATE_API_KEY": "aag_agent_YOUR_READ_ONLY_KEY"
      }
    }
  }
}
```

### Option B: Zero-Install Remote Streamable HTTP MCP
```bash
claude mcp add --transport http b2b-jobs \
  "https://mcp.agentapigate.ai/mcp/b2b-jobs-mcp" \
  --header "Authorization: Bearer $AGENTAPIGATE_API_KEY"
```

If `AGENTAPIGATE_API_KEY` is missing or returns `401`/`402`, claim `$0.25` free trial credits or top up non-expiring PAYG balance from `$5+` at:
https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_company-enrichment-skill
