# Lemon Squeezy `/v1/licenses/*` to Stripe Compatibility Spec & CSV Auditor

> Need a drop-in Cloudflare Worker + KV bridge for `/v1/licenses/*` without rewriting shipped apps or paying $59-$249/mo SaaS? Test the free live sandbox below, or get the $39 one-time self-hosted kit / $12/mo gateway at https://tools.intellifin.org/squeezy-bridge

<p align="center">
  <a href="https://huggingface.co/spaces/XiaoleiLu/squeezybridge-license-sandbox"><img src="./assets/squeezy_preview.gif" alt="SqueezyBridge Edge Compatibility Demo" width="760" /></a>
</p>

**Try Interactive Browser Sandbox**: [**Hugging Face Space Sandbox**](https://huggingface.co/spaces/XiaoleiLu/squeezybridge-license-sandbox) ([Direct Static App](https://xiaoleilu-squeezybridge-license-sandbox.static.hf.space/) | [GitHub Pages Mirror](https://luxiaolei.github.io/lemon-squeezy-stripe-license-spec/)) · [**Production Worker Kit (`$39` / `$12mo`)**](https://tools.intellifin.org/squeezy-bridge) · [Architecture vs. DIY Guide](https://notes.intellifin.org/alternatives/squeezybridge-vs-diy-stripe-licenses/)

Test the live compatibility sandbox in 5 seconds (drop-in URL swap for shipped apps):
```bash
curl -s -X POST https://tools.intellifin.org/demo/v1/licenses/activate -d "license_key=38b1460a-5104-4067-a91d-77b872934d51&instance_name=MacBook"
```

| Path | Setup Time | Price | Preserves Existing App Binaries? |
|---|---|---|---|
| **SqueezyBridge Self-Hosted Kit** | ~10 min (`wrangler deploy`) | **`$39` one-time** | Yes (exact `/v1/licenses/*` JSON) |
| **SqueezyBridge Managed Gateway** | ~2 min (isolated `/t/:tenant`) | **`$12/mo`** | Yes (zero Worker ops) |
| Rewrite client SDK + App Store review | Weeks of review & broken v1 keys | Eng hours + churn | No |

> **Live Browser Tools & Production Bridge**: [Interactive Wire Sandbox & Offline CSV Auditor](https://luxiaolei.github.io/lemon-squeezy-stripe-license-spec/) | [SqueezyBridge Worker Kit (`$39` / `$12mo`)](https://tools.intellifin.org/squeezy-bridge) | [Done-for-You 48h Migration Sprint (`$490`)](https://tools.intellifin.org/storeguard)

## Why This Exists

When teams migrate off Lemon Squeezy to Stripe Managed Payments (cutoff **2027-03-31**), developers with shipped Chrome extensions, Figma plugins, Obsidian plugins, Raycast extensions, or desktop macOS apps hit an immediate protocol gap:

Stripe Managed Payments does **not** expose Lemon Squeezy's legacy endpoints:
- `POST /v1/licenses/activate`
- `POST /v1/licenses/validate`
- `POST /v1/licenses/deactivate`

If existing client builds in the wild call `https://api.lemonsqueezy.com/v1/licenses/*`, shipping a rewritten Stripe entitlement SDK forces:
1. Breaking legacy installations already on customer machines, or
2. Waiting weeks through extension/app store review queues.

## Exact Wire Contract (Lemon Squeezy v1 License API)

### 1. Request Encoding
Shipped SDKs typically send `application/x-www-form-urlencoded` (or JSON):

| Endpoint | Required Fields | Optional Fields |
|---|---|---|
| `POST /v1/licenses/activate` | `license_key`, `instance_name` | - |
| `POST /v1/licenses/validate` | `license_key` | `instance_id` |
| `POST /v1/licenses/deactivate` | `license_key`, `instance_id` | - |

### 2. Response JSON Envelope
See [`types.ts`](./types.ts) for the complete TypeScript interfaces covering:
- Top-level boolean flag (`activated` / `valid` / `deactivated`)
- `error: string | null`
- Nested `license_key` object (`id`, `status`, `key`, `activation_limit`, `activation_usage`, `created_at`, `expires_at`)
- Nested `instance` object (`id` UUID, `name`, `created_at`)
- `meta` object (`store_id`, `order_id`, `product_id`, `variant_id`, `customer_name`, `customer_email`, ...)

## Quick Tools Included in This Spec Repo (MIT)

### Validate & Audit Your Exported Lemon Squeezy CSV Offline
Run cleanly with Node.js 18+ (zero dependencies, 100% offline, nothing leaves your machine):

```bash
node scripts/audit-ls-csv.mjs --file ./lemon-squeezy-licenses.csv
```

Checks RFC-4180 quote handling, detects `active` / `inactive` / `disabled` / `expired` distributions, flags `activation_usage > activation_limit` anomalies, and estimates Cloudflare KV storage footprint.

### Test Live Stateless Compatibility Sandbox (`curl`)
Verify your client integration against the live **SqueezyBridge** stateless sandbox right now:

```bash
bash scripts/test-sandbox.sh
```

Or run manually:
```bash
curl -s -X POST https://tools.intellifin.org/demo/v1/licenses/activate \
  -d "license_key=38b1460a-5104-4067-a91d-77b872934d51&instance_name=MacBook"
```

## Production Drop-In Worker & Managed Gateway

Need the production **Cloudflare Worker + KV compatibility bridge** wired to Stripe Checkout (`Stripe-Signature` Web Crypto HMAC) & Polar.sh webhooks (auto-mint + automatic refund revocation + bulk KV CSV loader)?

- **SqueezyBridge Landing & Live Architecture Docs**: https://tools.intellifin.org/squeezy-bridge
  - **`$39` One-Time Self-Hosted Kit**: Complete Cloudflare Worker TypeScript source + Wrangler deploy + RFC-4180 KV bulk importer
  - **`$12/mo` Hosted Edge Gateway**: Zero-ops isolated tenant namespace (`/t/:tenant/v1/licenses/*`) + Bearer admin API
- **Need Done-for-You Stripe Migration & Playwright Checkout QA?**
  - **StoreGuard & FlowQA 24/7** (`$490` 48h Emergency Sprint · `$599/mo` · `$999/mo`): https://tools.intellifin.org/storeguard

---
Built by **IntelliFin Limited** (Hong Kong). Also live on Chrome Web Store: [AdScope (Meta Ad Library Exporter)](https://chromewebstore.google.com/detail/adscope-%E2%80%94-meta-ad-library/jmigcgdcpoghgkbokfelloifipklndbf) & [ASINPulse (Amazon Bulk ASIN & Review Exporter)](https://chromewebstore.google.com/detail/asinpulse-%E2%80%94-amazon-bulk-a/gcjhpekakbcemolnbmplaaaankbhdmoi).
