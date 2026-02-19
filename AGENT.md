# AGENT.md — Klarna OpenAI Product API CLI for AI Agents

This document explains how to use the Klarna OpenAI Product API CLI as an AI agent.

## Overview

The `klarnacomopenai` CLI provides access to Klarna's product search and shopping API. Use it to search products, get recommendations, and manage shopping sessions.

## Prerequisites

The CLI must be configured with an API key before use:

```bash
klarnacomopenai config set --api-key <key>
```

## All Commands

### Config

```bash
klarnacomopenai config set --api-key <key>
klarnacomopenai config set --region <region>
klarnacomopenai config show
```

### Products

```bash
# Search products
klarnacomopenai products search --query "keyword"
klarnacomopenai products search --query "laptop" --size 20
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

# Add to cart
klarnacomopenai shopping add-to-cart <session-id> --product <product-id> --quantity 2
```

### Recommendations

```bash
# Get recommendations based on products
klarnacomopenai recommendations get --product-ids "id1,id2,id3" --limit 10

# Get trending products
klarnacomopenai recommendations trending --category electronics --limit 10

# Get similar products
klarnacomopenai recommendations similar <product-id> --limit 5
```

## JSON Output

All commands support `--json` for structured output. Always use `--json` when parsing results programmatically:

```bash
klarnacomopenai products search --query "laptop" --json
klarnacomopenai products get <id> --json
klarnacomopenai recommendations trending --json
```

## Example Workflows

### Search and filter products

```bash
# Search for laptops under $1000
klarnacomopenai products search --query "laptop" --max-price 1000 --json

# Get product details
klarnacomopenai products get <product-id> --json
```

### Get product recommendations

```bash
# Get trending electronics
klarnacomopenai recommendations trending --category electronics --json

# Get similar products
klarnacomopenai recommendations similar <product-id> --json
```

### Create shopping session

```bash
# Create session
SESSION_ID=$(klarnacomopenai shopping create --json | jq -r '.id')

# Add products
klarnacomopenai shopping add-to-cart $SESSION_ID --product "prod-123" --quantity 1 --json
```

## Tips for Agents

1. Always use `--json` when you need to extract specific fields
2. Use product search with filters to narrow down results
3. The API supports various categories - use `products categories` to discover them
4. Shopping sessions can be used to group products together
5. Recommendations are AI-powered and context-aware
