# SPOR — Backend Handoff Document

> **Classification:** Internal — Engineering  
> **Frontend status:** Complete, fully mock-backed. Replace `VITE_API_URL` to activate live data.  
> **Single integration file:** [`src/lib/api.ts`](src/lib/api.ts) — every function has a `TODO:BACKEND` comment marking the exact swap point.

---

## 1. Architecture Overview

```
Browser
  └── React Frontend (Vite + TailwindCSS v4 + React Three Fiber)
        └── src/lib/api.ts  ←── ALL backend calls go through here
              ├── REST  →  VITE_API_URL (HTTP/JSON)
              └── WS    →  VITE_WS_URL  (live feed & wave countdown)
```

The frontend is **100% functional on mock data** when `VITE_API_URL` is unset.  
Setting `VITE_API_URL` activates real backend calls — no other code changes needed.

---

## 2. Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | No (mock fallback) | REST API base URL, e.g. `https://api.spor.xyz` |
| `VITE_WS_URL` | No (polling fallback) | WebSocket URL, e.g. `wss://api.spor.xyz/ws` |
| `VITE_SOLANA_RPC` | No | Solana RPC endpoint (defaults to mainnet public) |
| `VITE_SOLANA_NETWORK` | No | `mainnet-beta` \| `devnet` \| `testnet` |
| `VITE_SPOR_MINT` | No | $SPOR token mint address |
| `VITE_CREATOR_FEE_WALLET` | No | Creator fee wallet for reward pool reads |
| `PORT` | No (default 5173) | Dev server port |
| `BASE_PATH` | No (default `/`) | Vite base path for subdirectory deploys |

---

## 3. REST API Contract

Base: `VITE_API_URL`  
All responses: `Content-Type: application/json`  
All errors: `{ "error": true, "message": "...", "code": "..." }`

---

### 3.1 `GET /api/stats`

Returns current outbreak statistics. **Public — no auth.**

**Response:**
```json
{
  "totalInfected": 4892,
  "exposed": 1247,
  "dormant": 632,
  "mutated": 341,
  "mutationWavesCompleted": 3,
  "currentWave": "WAVE-04",
  "totalSpor": "284,000,000",
  "infectionVelocity": "+47/hr",
  "hostsOnline": 2841,
  "nextWaveCountdown": "18:42:07",
  "waveProgress": 68,
  "targetQueue": ["3xB7...K2M", "9pL4...F1A"]
}
```

---

### 3.2 `GET /api/events?limit=50`

Live infection event feed, descending by timestamp. **Public — no auth.**

**Query params:**
- `limit` — integer, default 50, max 200
- `after` — ISO timestamp, for polling incremental updates

**Response:**
```json
[
  {
    "id": "evt-abc123",
    "type": "infection",
    "message": "WALLET 3XB7... INFECTED BY WAVE-03",
    "timestamp": "2025-01-15T14:23:11Z",
    "wave": "WAVE-03"
  }
]
```

**`type` enum:** `"infection" | "exposure" | "dormancy" | "mutation" | "alert"`

> **TODO:BACKEND** — Replace polling with WebSocket push. Frontend comment: `// TODO:BACKEND — replace with WebSocket` in `InfectionFeed.tsx`.

---

### 3.3 `GET /api/wallets?limit=60`

Wallet node data for the 3D BubbleMap. **Public — no auth.**

**Response:**
```json
[
  {
    "id": "abc123",
    "address": "7xA9...F2B3kR2M4Nabc",
    "shortAddress": "7xA9...F2B",
    "status": "Infected",
    "sporBalance": 48200000,
    "infectionGen": 1,
    "infectedBy": "GENESIS",
    "infectedById": "",
    "timestamp": "2025-01-10T08:00:00Z",
    "x": 12.4, "y": -5.1, "z": 8.9,
    "connections": ["def456", "ghi789"]
  }
]
```

**`status` enum:** `"Infected" | "Exposed" | "Dormant" | "Mutated"`

---

### 3.4 `GET /api/wallets/:address`

Single wallet lookup. **Public — no auth.**

**404 response:** `{ "error": true, "message": "Wallet not found", "code": "NOT_FOUND" }`

---

### 3.5 `GET /api/leaderboards`

All three leaderboard categories in one call. **Public — no auth.**

**Response:**
```json
{
  "topHolders": [
    { "address": "7xA9...F2B", "balance": 48200000, "status": "Mutated" }
  ],
  "topInfectors": [
    { "address": "7xA9...F2B", "infectionCount": 847, "wave": "WAVE-01" }
  ],
  "topInjectors": [
    { "address": "5nQ8...P3C", "injected": "18.4 SOL", "times": 12 }
  ]
}
```

---

### 3.6 `GET /api/wave/status`

Current mutation wave state. **Public — no auth.**

**Response:**
```json
{
  "current": "WAVE-04",
  "armedAt": null,
  "executedWaves": 3,
  "nextWaveTarget": 8000,
  "hostsTargeted": 5400,
  "countdown": "18:42:07",
  "progress": 68
}
```

---

### 3.7 `GET /api/rewards/exposed/check?address=<ADDRESS>`

Check if a wallet is eligible for the one-time Exposed wallet claim. **Public — no auth.**

**Response:**
```json
{
  "address": "7xA9...F2B...",
  "eligible": true,
  "claimed": false,
  "allocationSpor": 10000,
  "reason": null
}
```

**`reason`** is set when `eligible: false` — e.g. `"Address not in exposed registry"`, `"Already claimed"`.

---

### 3.8 `POST /api/rewards/claim`

Submit a reward claim. Requires **wallet signature proof of ownership**.

**Request body:**
```json
{
  "address": "7xA9...full...address",
  "category": "exposed",
  "rank": null,
  "signedMessage": "<base58-encoded Solana signature>",
  "message": "SPOR CLAIM: exposed:0 at 1705329600"
}
```

**`category` enum:** `"exposed" | "infector" | "injector" | "mutated" | "genesis"`  
**`rank`** — required for leaderboard categories (1-based integer)  
**`signedMessage`** — wallet signs `message` using Solana `signMessage()`. Backend verifies with `nacl.sign.detached.verify`.

**Success response:**
```json
{
  "success": true,
  "txSignature": "5KtH...abc"
}
```

**Error response:**
```json
{
  "success": false,
  "error": "Already claimed"
}
```

**Backend must:**
1. Verify `signedMessage` matches `message` signed by `address`
2. Check `address` is eligible for `category` (+ `rank` if leaderboard)
3. Check claim not already recorded in DB
4. Execute SPL token transfer from creator fee wallet
5. Record claim with `txSignature` in DB
6. Return `txSignature`

---

## 4. WebSocket Contract

URL: `VITE_WS_URL`

The frontend currently polls REST — switch to WebSocket for real-time UX.

### Message format (server → client)

```json
{ "type": "event", "data": { ...InfectionEvent } }
{ "type": "stats", "data": { ...OutbreakStats } }
{ "type": "wave",  "data": { ...WaveStatus } }
```

### Integration points

| File | Comment tag | Action |
|---|---|---|
| `InfectionFeed.tsx` | `TODO:BACKEND — replace with WebSocket` | Replace `setInterval` poll with `ws.onmessage` |
| `OutbreakStats.tsx` | `TODO:BACKEND — replace with WebSocket` | Replace `setInterval` poll with `ws.onmessage` |
| `MutationWaves.tsx` | `TODO:BACKEND — replace with WebSocket` | Replace `setInterval` poll + drive live countdown |

---

## 5. Wallet / Auth Flow

The frontend has a **mock connect/disconnect** button in all headers. Wire it to a real Solana wallet adapter.

**Recommended:** [`@solana/wallet-adapter-react`](https://github.com/solana-labs/wallet-adapter)

Integration points:
- `Terminal.tsx` — wallet connect button (line ~120)
- `Protocol.tsx` — no wallet needed (read-only)
- `RewardsTerminal.tsx` — wallet required for `POST /api/rewards/claim`

**Claim signature flow:**
```ts
const message = `SPOR CLAIM: ${category}:${rank ?? 0} at ${Math.floor(Date.now() / 1000)}`;
const encoded = new TextEncoder().encode(message);
const signed = await wallet.signMessage(encoded);
const signedMessage = bs58.encode(signed);
await submitClaim(address, category, signedMessage, rank);
```

---

## 6. Solana On-Chain Notes

| Item | Detail |
|---|---|
| Network | Solana Mainnet-Beta |
| Token standard | SPL Token (fungible) |
| Reward disbursement | SPL transfer from `VITE_CREATOR_FEE_WALLET` to claimant |
| Claim idempotency | Record `(address, category, rank)` in DB; reject duplicates before issuing tx |
| Exposed registry | Stored on-chain as a Solana account list OR off-chain in DB seeded from snapshot |
| Wave funding pool | Read from escrow PDA or off-chain tally |

---

## 7. Data Stores

### 7.1 Claims (persistent)

```
claims (
  id           UUID PRIMARY KEY,
  address      TEXT NOT NULL,
  category     TEXT NOT NULL,  -- exposed | infector | injector | mutated | genesis
  rank         INT,
  tx_signature TEXT NOT NULL,
  claimed_at   TIMESTAMPTZ DEFAULT now()
)
UNIQUE (address, category, rank)
```

### 7.2 Wallet Registry (persistent)

Seeded from on-chain snapshot. Updated by indexer.

```
wallets (
  address        TEXT PRIMARY KEY,
  status         TEXT NOT NULL,
  spor_balance   BIGINT,
  infection_gen  INT,
  infected_by    TEXT,
  first_seen     TIMESTAMPTZ,
  x FLOAT, y FLOAT, z FLOAT,  -- layout coords for 3D map
  connections    TEXT[]        -- peer address list
)
```

### 7.3 Events (append-only)

```
events (
  id        TEXT PRIMARY KEY,
  type      TEXT NOT NULL,
  message   TEXT NOT NULL,
  wave      TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT now()
)
```

---

## 8. Frontend File Map

| File | Purpose | Backend dependency |
|---|---|---|
| `src/lib/api.ts` | **Single integration point** — all API calls | Wire `VITE_API_URL` |
| `src/data/mockEvents.ts` | Mock events + stats + leaderboards | Keep as fallback |
| `src/data/mockWallets.ts` | Mock wallet nodes | Keep as fallback |
| `src/pages/Terminal.tsx` | Main dashboard (BubbleMap + panels) | `fetchWallets`, `fetchStats`, `fetchEvents` |
| `src/pages/Protocol.tsx` | Static lore page | None |
| `src/pages/RewardsTerminal.tsx` | Claim UI | `checkExposedEligibility`, `submitClaim` |
| `src/components/OutbreakStats.tsx` | Stats panel | `fetchStats` (30s poll → WS) |
| `src/components/InfectionFeed.tsx` | Live event feed | `fetchEvents` (3s poll → WS) |
| `src/components/MutationWaves.tsx` | Wave countdown + actions | `fetchWaveStatus` (30s poll → WS) |
| `src/components/Leaderboards.tsx` | Leaderboard tabs | `fetchLeaderboards` (60s poll) |
| `src/components/BubbleMap3D.tsx` | 3D wallet graph | `fetchWallets` (one-time load) |

---

## 9. Local Dev

```bash
# No env vars needed — runs on mock data
npm run dev

# With backend
VITE_API_URL=http://localhost:4000 npm run dev

# Type-check
npm run typecheck

# Production build
npm run build
# Output: dist/public/
```

---

## 10. Search Tags for Backend Dev

All integration points in the frontend are tagged. Run:

```bash
grep -r "TODO:BACKEND" src/
```

This lists every line that needs a real implementation wired in.
