# n8n-nodes-neocore

An [n8n](https://n8n.io) community node for [NeoCore](https://aiforge.uk/neocore/). NeoCore is a memory of your past AI chats. With this node your workflows and AI agents can search that memory, open what they find, and save new notes to it.

NeoCore remembers the chats you have in Claude Code, Codex and other AI apps. ChatGPT, Claude and Grok can read the same memory through one link. This node gives n8n the same memory, so a workflow or an n8n AI Agent can find what was decided, said or learnt before.

[Installation](#installation) · [Operations](#operations) · [Credentials](#credentials) · [Use it as an AI Agent tool](#use-it-as-an-ai-agent-tool) · [Example workflows](#example-workflows) · [Compatibility](#compatibility) · [Resources](#resources)

## Installation

Follow the [community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n docs. The package name is `n8n-nodes-neocore`.

## Operations

Resource **Memory**:

| Operation | What it does |
| --- | --- |
| Search | Searches past chats, facts and chat cards by meaning or by exact words. Options: project, AI app, since, until, limit. |
| Remember | Saves a note as a fact, so any connected AI can find it later. Options: holds from, holds until, project. |
| Open | Opens a search hit or fact in full by its ID (such as `fact_…`), a chat by its key or title, or a thread by its name. |
| Get Profile | Gets the profile NeoCore keeps about you. |
| Get Facts | Lists settled facts and lessons, newest first. Filters: words, project, AI app, since, until, as of, limit. |
| Get Chats | Lists recent chats with their summary cards. Filters: words, AI app, since, until, limit. |
| Get Timeline | Shows what was said over a period, in order. Filters: project, AI app, since, until, limit. |

Each operation returns one item with `operation` and `text`, the answer NeoCore gave. Search results carry IDs you can pass to **Open**.

## Credentials

You need a NeoCore Cloud account and a device key.

1. Sign in at [cloud.aiforge.uk/account](https://cloud.aiforge.uk/account).
2. Under **Devices**, give the new device a name (for example `n8n`) and press **Request a new device key**.
3. Copy the key. It is shown once.
4. In n8n, create a **NeoCore API** credential and paste the key into **Device Key**. Leave **Base URL** as `https://cloud.aiforge.uk` unless you run NeoCore Cloud yourself.

The key is sent as a Bearer token to NeoCore's REST API (`POST https://cloud.aiforge.uk/v1/memory/<operation>`), and only to the Base URL you set. Each device key can be revoked on the account page at any time, which cuts n8n off at once.

### The REST API

The node uses NeoCore's REST API, which you can also call from any HTTP client:

```bash
curl -X POST https://cloud.aiforge.uk/v1/memory/search \
  -H "Authorization: Bearer $NEOCORE_KEY" -H "Content-Type: application/json" \
  -d '{"query": "what did we decide about the launch date"}'
```

The routes are `search`, `remember`, `open`, `profile`, `facts`, `chats` and `timeline`, all `POST` with a JSON object body (`{}` when there is nothing to send). The answer is `{"operation": "...", "text": "..."}`. A bad argument gets HTTP 400 with `{"error": "..."}`; a read-only key gets 403 on `remember`.

## Use it as an AI Agent tool

The node can be used as a tool by n8n's **AI Agent**. Add it from the agent's **Tool** connector and choose an operation. For Search, set **Query** to `{{ $fromAI('query', 'what to look for in the memory') }}` so the agent writes its own search. A good system message line is: *Before you answer, search NeoCore for anything the user has said or decided about this before.*

On self-hosted n8n, using a community node as an AI tool needs the environment variable `N8N_COMMUNITY_PACKAGES_ALLOW_TOOL_USAGE=true`.

### Or use n8n's MCP Client

NeoCore Cloud is also an MCP server, so n8n's built-in **MCP Client** and **MCP Client Tool** nodes can reach it without this package: set the endpoint to `https://cloud.aiforge.uk/mcp` (HTTP Streamable), choose **Bearer Auth**, and paste the same device key as the token.

## Example workflows

**Chat agent with long-term memory (tutorial).** Chat Trigger → AI Agent (any chat model) with short-term memory for the current chat and two NeoCore tools: *Search* (query from AI) and *Remember* (text from AI). The agent looks things up before it answers and saves what the user asks it to remember; numbered sticky notes explain each step, with a "Try it" walkthrough. Ready to import: [examples/ai-agent-with-neocore-memory.json](examples/ai-agent-with-neocore-memory.json).

**Morning brief.** Schedule Trigger (every weekday, 8:00) → NeoCore *Get Timeline* (since: yesterday) → a chat model that writes a short summary → Email, Slack or Telegram.

**Save decisions from a form or a ticket.** Form Trigger or a helpdesk trigger → NeoCore *Remember* with the decision text → every AI connected to the same memory can find it later.

## Compatibility

Built and tested with n8n 2.50 on Node.js 24, as a workflow node and as a tool of the AI Agent node (versions 2.2 and 3.1). It has no runtime dependencies.

## Resources

- [NeoCore](https://aiforge.uk/neocore/) and [NeoCore Cloud](https://aiforge.uk/cloud/)
- [NeoCore on GitHub](https://github.com/VincentPorquet777/neocore) (the open-source memory)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)

## Licence

[MIT](LICENSE.md)
