# Klarna OpenAI Product API CLI

> "Six months ago, everyone was talking about MCPs. And I was like, screw MCPs. Every MCP would be better as a CLI."
>
> — [Peter Steinberger](https://twitter.com/steipete), Founder of OpenClaw
> [Watch on YouTube (~2:39:00)](https://www.youtube.com/@lexfridman) | [Lex Fridman Podcast #491](https://lexfridman.com/peter-steinberger/)

A production-ready command-line interface for the Klarna OpenAI Product API. Search products, manage shopping sessions, and get AI-powered recommendations directly from your terminal.

> **Disclaimer**: This is an unofficial CLI tool and is not affiliated with, endorsed by, or supported by Klarna.

## Features

- **Product Search** — Search Klarna's product catalog with filters
- **Product Details** — Get detailed information about specific products
- **Categories** — Browse product categories
- **Shopping Sessions** — Create and manage shopping sessions
- **Recommendations** — Get AI-powered product recommendations
- **Trending Products** — Discover what's trending
- **Similar Products** — Find similar items
- **JSON output** — All commands support `--json` for scripting

## Why CLI > MCP

MCP servers are complex, stateful, and require a running server process. A CLI is:

- **Simpler** — Just a binary you call directly
- **Composable** — Pipe output to `jq`, `grep`, `awk`, and other tools
- **Scriptable** — Use in shell scripts, CI/CD pipelines, cron jobs
- **Debuggable** — See exactly what's happening with `--json` flag
- **AI-friendly** — AI agents can call CLIs just as easily as MCPs, with less overhead

## Installation

```bash
npm install -g @ktmcp-cli/klarnacomopenai
```

## Authentication Setup

Configure your Klarna API key:

```bash
klarnacomopenai config set --api-key YOUR_API_KEY
```

Set region (optional):

```bash
klarnacomopenai config set --region us
```

## Commands

### Configuration

```bash
# Set API key
klarnacomopenai config set --api-key <key>

# Set region
klarnacomopenai config set --region <region>

# Show current config
klarnacomopenai config show
```

### Products

```bash
# Search products
klarnacomopenai products search --query "laptop"
klarnacomopenai products search --query "shoes" --min-price 50 --max-price 200

# Get product details
klarnacomopenai products get <product-id>

# List categories
klarnacomopenai products categories
```

### Shopping

```bash
# Create shopping session
klarnacomopenai shopping create --locale en-US

# Get session details
klarnacomopenai shopping session <session-id>

# Add product to cart
klarnacomopenai shopping add-to-cart <session-id> --product <product-id> --quantity 2
```

### Recommendations

```bash
# Get recommendations
klarnacomopenai recommendations get --product-ids "id1,id2,id3"

# Get trending products
klarnacomopenai recommendations trending --category electronics --limit 10

# Get similar products
klarnacomopenai recommendations similar <product-id> --limit 5
```

## JSON Output

All commands support `--json` for machine-readable output:

```bash
# Search products as JSON
klarnacomopenai products search --query "laptop" --json

# Pipe to jq for filtering
klarnacomopenai products search --query "laptop" --json | jq '.[] | select(.price < 1000)'

# Get trending as JSON
klarnacomopenai recommendations trending --json
```

## Examples

### Find affordable laptops

```bash
klarnacomopenai products search \
  --query "laptop" \
  --min-price 500 \
  --max-price 1200 \
  --size 20
```

### Get product recommendations

```bash
# Get recommendations based on products
klarnacomopenai recommendations get --product-ids "abc123,def456" --limit 10
```

### Create a shopping session

```bash
# Create session
SESSION_ID=$(klarnacomopenai shopping create --json | jq -r '.id')

# Add products to cart
klarnacomopenai shopping add-to-cart $SESSION_ID --product "product-123" --quantity 1
```

## Contributing

Issues and pull requests are welcome at [github.com/ktmcp-cli/klarnacomopenai](https://github.com/ktmcp-cli/klarnacomopenai).

## License

MIT — see [LICENSE](LICENSE) for details.

---

Part of the [KTMCP CLI](https://killthemcp.com) project — replacing MCPs with simple, composable CLIs.
