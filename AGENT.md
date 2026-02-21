# AGENT.md — Open AI Klarna product Api CLI for AI Agents

This document explains how to use the Open AI Klarna product Api CLI as an AI agent.

## Overview

The `klarnacomopenai` CLI provides access to the Open AI Klarna product Api API.

## Prerequisites

```bash
klarnacomopenai config set --api-key <key>
```

## All Commands

### Config

```bash
klarnacomopenai config set --api-key <key>
klarnacomopenai config set --base-url <url>
klarnacomopenai config show
```

### API Calls

```bash
klarnacomopenai call            # Make API call
klarnacomopenai call --json     # JSON output for parsing
```

## Tips for Agents

1. Always use `--json` when parsing results programmatically
2. Check `klarnacomopenai --help` for all available commands
3. Configure API key before making calls
