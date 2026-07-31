# nextjs-provider-resolution-starter

A minimal Next.js 15 starter that demonstrates the full [Orita Provider Resolution API](https://orita.online) workflow in a browser UI.

## What it shows

1. **Resolution** — enter customer constraints (service, language, modality, date range) and call `POST /api/v1/resolutions`
2. **Options** — browse ranked provider-time options with scores, matched constraints, and plain-language reasons
3. **Confirmation** — select a provider and confirm the booking with customer details

## Quick start

```bash
git clone https://github.com/Alkilo-do/nextjs-provider-resolution-starter
cd nextjs-provider-resolution-starter
cp .env.example .env.local
# Add your ORITA_API_KEY to .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Get an API key

1. Sign up at [orita.online/sign-up](https://orita.online/sign-up)
2. Go to Settings → API Keys
3. Copy the key into `.env.local`

## API routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/resolve` | POST | Proxy to `POST /api/v1/resolutions` |
| `/api/confirm` | POST | Proxy to `POST /api/v1/resolutions/:id/confirm` |

The API key stays on the server. It is never sent to the browser.

## Key concepts

### Creating a resolution does not create a booking

```typescript
// Step 1: resolve — returns ranked options
const resolution = await orita.resolveScheduling({ ... });

// Step 2: confirm — creates the booking (requires customer approval)
const booking = await orita.confirmResolution(resolution.resolutionId, {
  optionId: resolution.options[0].optionId,
  customer: { name, email },
});
```

### Hard constraints vs preferences

```typescript
constraints: {
  languageCodes: { anyOf: ["es"] },   // hard — provider must speak Spanish
  acceptsNewClients: true,             // hard — excluded if not accepting
},
preferences: {
  dayParts: ["afternoon"],             // soft — affects ranking only
  earliestAvailable: true,
},
```

## Resources

- [Orita Developer docs](https://orita.online/developers)
- [API Reference](https://orita.online/developers/reference)
- [Node SDK](https://github.com/Alkilo-do/orita-node)
- [Python SDK](https://github.com/Alkilo-do/orita-python)
- [MCP server](https://github.com/Alkilo-do/orita-mcp)
- [OpenAPI spec](https://github.com/Alkilo-do/orita-openapi)
- 📬 Test every endpoint in Postman: [Run collection →](https://app.getpostman.com/run-collection/57030177-e887c847-4113-482a-a4c5-34609ec90ac6)
