# `company-enrichment-skill`

**100% Read-Only B2B Company Contacts & Tech Stack, GLEIF KYB/LEI Verification, SimilarWeb Traffic Overview & Live ATS Hiring Velocity `SKILL.md` + MCP Bridge** for Claude Code, Cursor, OpenAI Codex, Windsurf, and OpenClaw.

- **Zero Runtime Dependencies**: Lightweight ESM package (`Node.js >= 18`), works instantly via `npx`.
- **100% Strictly Read-Only (`readOnlyHint: true`, `destructiveHint: false`)**: Exposes 4 read-only B2B due-diligence tools (`company_website_contacts_and_tech`, `company_kyb_lei_registry`, `company_traffic_similarweb`, `company_hiring_velocity`) with built-in local SSRF & private-network blocking. Zero write, outreach, post, or state-mutating operations.
- **Full 4-Call B2B Due-Diligence Pass for `$0.0055`**: Enrich a company's website contacts & tech stack (`$0.0010`), legal entity LEI status (`$0.0010`), SimilarWeb traffic ranks (`$0.0030`), and ATS hiring velocity (`$0.0005`) in compact LLM Markdown (`format=md`).
- **`$0/mo` Non-Expiring PAYG + `$0.00` Zero-Key Sandbox**: Test immediately with `--sandbox` (`$0.00`), or claim `$0.25` free trial credits at **[AgentAPIGate.ai](https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_company-enrichment-skill)**.

---

## Quick Start

### 1. Install `SKILL.md` into Claude Code, Cursor, Codex, or Antigravity

Using the open `skills` CLI (`skills.sh` compatible):
```bash
npx skills add agentapigate-dev/company-enrichment-skill
```

Or install directly via `npx` into `.agents/skills/` and `.claude/skills/`:
```bash
npx -y company-enrichment-skill install-skill
```

### 2. Instant `$0.00` Zero-Key Sandbox Test
```bash
npx -y company-enrichment-skill contacts "linear.app" --sandbox
npx -y company-enrichment-skill kyb "Stripe" --sandbox
npx -y company-enrichment-skill traffic "stripe.com" --sandbox
npx -y company-enrichment-skill hiring "openai" --sandbox
```

### 3. Get Your Read-Only API Key (`$0.25` Free Trial Credit)
1. Sign in at **[https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_company-enrichment-skill](https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_company-enrichment-skill)** to receive `$0.25` in free live trial credits (`$0/month` subscription; `$0.00` charged on empty or failed requests).
2. Recommended safety best practice: mint a scoped `aag_agent_*` sub-key locked to `read_only=true` and a daily USD cap (e.g. `$2.00/day`).
3. Export your key:
```bash
export AGENTAPIGATE_API_KEY="aag_agent_your_read_only_key"
```

---

## Mounting as an MCP Server

### Claude Code CLI (1 Command)
```bash
claude mcp add company-enrichment -e AGENTAPIGATE_API_KEY=$AGENTAPIGATE_API_KEY -- npx -y company-enrichment-skill mcp
```

Or connect directly over stateless Streamable HTTP with zero local process:
```bash
claude mcp add --transport http b2b-jobs \
  "https://mcp.agentapigate.ai/mcp/b2b-jobs-mcp" \
  --header "Authorization: Bearer $AGENTAPIGATE_API_KEY"
```

### Cursor / Claude Desktop / Windsurf (`mcp.json`)
```json
{
  "mcpServers": {
    "company-enrichment": {
      "command": "npx",
      "args": ["-y", "company-enrichment-skill", "mcp"],
      "env": {
        "AGENTAPIGATE_API_KEY": "aag_agent_your_read_only_key"
      }
    }
  }
}
```

---

## Exposed Read-Only Tools

| Tool Name | Underlying Endpoint | Price (PAYG) | Description |
| :--- | :--- | :---: | :--- |
| `company_website_contacts_and_tech` | `GET /v1/b2b/website/contacts_and_tech` | `$0.0010 / call` | SSRF-guarded public domain contacts, social profiles, and tech stack fingerprints. |
| `company_kyb_lei_registry` | `GET /v1/kyb/company/lei_vat` | `$0.0010 / call` | Official GLEIF Legal Entity Identifier (LEI), registered HQ, jurisdiction, and status. |
| `company_traffic_similarweb` | `GET /v1/b2b/similarweb/overview` | `$0.0030 / call` | SimilarWeb global/country/category traffic ranks, monthly visits, and channel breakdown. |
| `company_hiring_velocity` | `GET /v1/jobs/company/velocity` | `$0.0005 / call` | Live ATS open roles count, remote ratio, 14-day hiring velocity, and department mix. |

Empty result sets, HTTP 4xx/5xx upstream errors, and `sandbox: true` calls always settle at **`$0.0000`**.

---

## License

MIT © `agentapigate-dev`
