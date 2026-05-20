You are now the senior full-stack + Solana smart contract engineer for the SPOR Protocol project.

Your job is to take the existing SPOR frontend prototype and make it production-ready, feature-complete, and connected to real Solana infrastructure, backend APIs, wallet authentication, indexing, claims, rewards, mutation waves, and admin tooling.

IMPORTANT:
Do not redesign the frontend from scratch.
Do not remove the existing SPOR visual identity.
Do not simplify the project into a normal SaaS dashboard.
The existing frontend aesthetic is the product: black hostile DEFCON terminal, red glowing UI, retro OS windows, 3D wallet infection map, SCP / Plague Inc / virus-monitor energy.

The frontend already exists and includes:
- React 19 + TypeScript
- Vite 7
- TailwindCSS v4
- Wouter routing
- Three.js / React Three Fiber / Drei
- shadcn/ui / Radix primitives
- TanStack Query installed
- Mock API layer in `src/lib/api.ts`
- Mock data in `src/data/mockWallets.ts` and `src/data/mockEvents.ts`
- Main routes:
  - `/` Terminal dashboard
  - `/protocol` lore page
  - `/rewards` claim terminal
- Main components:
  - BubbleMap3D
  - TerminalWindow
  - InfectionFeed
  - OutbreakStats
  - MutationWaves
  - Leaderboards
  - Taskbar
  - SystemAlerts
- Existing backend-ready API functions:
  - fetchStats()
  - fetchEvents(limit)
  - fetchWallets(limit)
  - fetchWallet(address)
  - fetchLeaderboards()
  - fetchWaveStatus()
  - checkExposedEligibility(address)
  - submitClaim(address, category, signedMessage?, rank?)

Your job:
Convert this from mock frontend into a real production system.

============================================================
PROJECT CONCEPT
============================================================

SPOR is a Solana memecoin with an on-chain “infection protocol” narrative.

Wallet states:
1. Exposed
   - A wallet has been targeted.
   - It has a reserved claim allocation.
   - It can claim 10,000 $SPOR after proving ownership and completing required social action.

2. Infected
   - A wallet holds at least 1 $SPOR.
   - This should be detected from real SPL token ownership.

3. Dormant
   - A wallet used to be infected but no longer holds at least 1 $SPOR.
   - Do not call this “cured”.
   - SPOR does not die; it goes dormant.

4. Mutated
   - A wallet participated in a mutation wave, cross-chain event, special claim, or other protocol event.

Core mechanics:
- 3D infected wallet graph is the main product.
- Wallets are visual nodes.
- Infection lineage connects wallets.
- Mutation waves periodically distribute SPOR to selected wallets.
- Community can fund waves by donating SOL or SPOR.
- Rewards go to:
  - Top Holders
  - Top Infectors
  - Top Injectors
  - Mutated wallets
  - Genesis wallets
- The site should feel like a live hostile on-chain outbreak terminal.

Very important:
Do not build malicious behavior.
Do not build phishing.
Do not build wallet draining.
Do not build filter evasion.
Do not hide transfers.
Do not mislead users about transactions.
All transactions must be normal transparent Solana transactions.
All wallet interactions must require user signature where relevant.
All claim and donation flows must clearly show what the user is signing.

============================================================
HIGH-LEVEL ARCHITECTURE
============================================================

Build the project as:

1. Existing frontend
   - Keep React/Vite frontend.
   - Replace mocks with real API data when VITE_API_URL is set.
   - Add real Solana wallet adapter.
   - Refactor RewardsTerminal to use the API layer.
   - Add admin-only frontend routes if needed.

2. Backend API
   - Node.js + TypeScript.
   - Prefer Fastify or Express.
   - PostgreSQL database.
   - Prisma or Drizzle ORM.
   - Redis optional for caching / job queues.
   - REST API matching the existing frontend `src/lib/api.ts`.
   - WebSocket server for live infection feed.
   - Background indexer for Solana token holders and transactions.
   - Admin API for managing waves, exposed wallets, rewards, and snapshots.

3. Solana smart contracts / programs
   - Use Anchor.
   - SPL token mint for $SPOR.
   - Program-owned vaults for:
     - Exposed claim allocations
     - Rewards pools
     - Mutation wave distribution pools
     - SOL injection/funding tracking if needed
   - On-chain records only where needed.
   - Do not over-store huge wallet graphs on-chain.
   - Large graph/indexing data belongs in backend DB.

4. Indexer
   - Tracks $SPOR token holders.
   - Tracks token transfers.
   - Tracks donations/injections.
   - Tracks claims.
   - Tracks mutation wave distributions.
   - Calculates infection lineage.
   - Calculates dormant state when wallet balance drops below 1 $SPOR.
   - Updates DB.
   - Pushes live events through WebSocket.

5. Admin system
   - Admin wallet authentication.
   - Admin can:
     - Create mutation waves
     - Add target wallets
     - Import CSV/list of exposed wallets
     - Approve/arm/execute waves
     - View failed transactions
     - Retry failed distributions
     - Configure reward pool percentages
     - Trigger snapshots
     - Export holder data

============================================================
REPO RULES
============================================================

Before changing code:
1. Inspect the full repo.
2. Read:
   - `HANDOFF.md`
   - `.env.example`
   - `src/lib/api.ts`
   - `src/data/mockWallets.ts`
   - `src/data/mockEvents.ts`
   - `src/pages/RewardsTerminal.tsx`
   - `src/components/BubbleMap3D.tsx`
   - `src/pages/Terminal.tsx`
3. Preserve all existing frontend behavior unless replacing mock data with real data.
4. Do not break the Vercel deployment.
5. Keep mock mode working when `VITE_API_URL` is empty.
6. Add production mode when `VITE_API_URL` is set.

============================================================
PHASE 1 — FRONTEND CORRECTIONS
============================================================

Goal:
Make frontend integration-ready and production-safe without changing the visual direction.

Tasks:

1. Add Solana Wallet Adapter
   Install and configure:
   - `@solana/wallet-adapter-react`
   - `@solana/wallet-adapter-react-ui`
   - `@solana/wallet-adapter-wallets`
   - `@solana/web3.js`
   - `@solana/spl-token`

   Requirements:
   - Replace mock connect button with real wallet connect.
   - Support Phantom at minimum.
   - Keep existing red terminal styling.
   - Do not use the default ugly wallet adapter button without styling it.
   - Connected state should show shortened wallet address.
   - Expose connected public key globally through context/hook.

2. Add wallet authentication
   Implement signed message login:
   - Backend provides nonce.
   - User signs message.
   - Backend verifies signature.
   - Backend returns JWT/session token.
   - Store auth token safely.
   - Use auth token for claim, donation, target submission, and admin routes.

   Message format:
   “SPOR Protocol Authentication
   Wallet: {wallet}
   Nonce: {nonce}
   Timestamp: {timestamp}
   Domain: {domain}”

3. Refactor RewardsTerminal
   Current issue:
   RewardsTerminal still imports mockWallets directly and calculates claims client-side.

   Fix:
   - Replace direct mock imports with:
     - checkExposedEligibility(address)
     - submitClaim(address, category, signedMessage?, rank?)
   - Use wallet adapter public key as default wallet.
   - Require connected wallet to claim.
   - Require signed auth/session before claim.
   - Show real backend states:
     - eligible
     - ineligible
     - already claimed
     - checking
     - claiming
     - claim submitted
     - claim failed
   - Keep localStorage only for UI convenience, not as source of truth.

4. Update API layer
   Keep existing mock fallback:
   - If `VITE_API_URL` is empty, return mock data.
   - If `VITE_API_URL` exists, use real backend.

   Add functions if missing:
   - getAuthNonce(wallet)
   - verifyWalletSignature(wallet, message, signature)
   - donateSol(amount)
   - donateSpor(amount)
   - submitTargetWallet(address)
   - fetchClaimHistory(wallet)
   - fetchAdminWaves()
   - createMutationWave(payload)
   - executeMutationWave(waveId)
   - fetchLiveConfig()

5. Add WebSocket client
   - Use `VITE_WS_URL`.
   - Subscribe to:
     - infection:new
     - wallet:updated
     - wave:created
     - wave:armed
     - wave:executed
     - reward:claimed
     - stats:updated
   - Keep polling fallback if WS unavailable.
   - Do not make frontend dependent on WS only.

6. BubbleMap3D real data support
   Ensure BubbleMap3D can render backend wallet nodes:
   Required wallet node shape:
   - address
   - shortAddress
   - status
   - balance
   - generation
   - infectedBy
   - infectedAt
   - lastActiveAt
   - x
   - y
   - z
   - clusterId
   - waveId
   - mutationType
   - holderRank
   - infectionScore

   Requirements:
   - If backend does not provide x/y/z, generate deterministic positions from address hash.
   - Keep positions stable between page reloads.
   - Lines should connect infectedBy → infected wallet.
   - Mutated nodes should visually differ from infected nodes.
   - Dormant nodes should be dim/flickering, not removed.

7. Improve production UX
   Add:
   - Toasts for wallet connect, claim, donation, error.
   - Error boundaries.
   - Loading states.
   - Empty states.
   - Backend unavailable state.
   - Dev/mock mode label if no VITE_API_URL.

============================================================
PHASE 2 — DATABASE DESIGN
============================================================

Use PostgreSQL.

Create migrations for the following tables.

1. wallets
Fields:
- id UUID primary key
- address TEXT unique not null
- short_address TEXT
- first_seen_at TIMESTAMP
- last_seen_at TIMESTAMP
- last_indexed_at TIMESTAMP
- spor_balance NUMERIC default 0
- status ENUM:
  - exposed
  - infected
  - dormant
  - mutated
- previous_status TEXT nullable
- generation INT default 0
- infected_by TEXT nullable
- infected_at TIMESTAMP nullable
- dormant_at TIMESTAMP nullable
- mutated_at TIMESTAMP nullable
- mutation_type TEXT nullable
- cluster_id TEXT nullable
- wave_id UUID nullable
- x FLOAT nullable
- y FLOAT nullable
- z FLOAT nullable
- infection_score INT default 0
- holder_rank INT nullable
- is_admin BOOLEAN default false
- created_at TIMESTAMP
- updated_at TIMESTAMP

2. infection_events
Fields:
- id UUID primary key
- type ENUM:
  - exposed
  - infected
  - dormant
  - reactivated
  - mutated
  - donation_sol
  - donation_spor
  - wave_created
  - wave_armed
  - wave_executed
  - reward_claimed
  - system_alert
- wallet_address TEXT nullable
- source_wallet_address TEXT nullable
- target_wallet_address TEXT nullable
- tx_signature TEXT nullable
- wave_id UUID nullable
- amount NUMERIC nullable
- message TEXT not null
- metadata JSONB
- created_at TIMESTAMP

3. exposed_allocations
Fields:
- id UUID primary key
- wallet_address TEXT unique not null
- allocation_amount NUMERIC not null default 10000
- required_tweet BOOLEAN default true
- tweet_url TEXT nullable
- status ENUM:
  - reserved
  - claimed
  - expired
  - revoked
- claimed_at TIMESTAMP nullable
- claim_tx_signature TEXT nullable
- created_by TEXT nullable
- created_at TIMESTAMP
- updated_at TIMESTAMP

4. claims
Fields:
- id UUID primary key
- wallet_address TEXT not null
- category ENUM:
  - exposed
  - holder
  - infector
  - injector
  - mutated
  - genesis
- rank INT nullable
- amount NUMERIC not null
- tx_signature TEXT nullable
- signed_message TEXT nullable
- signature TEXT nullable
- status ENUM:
  - pending
  - approved
  - sent
  - failed
  - rejected
- failure_reason TEXT nullable
- created_at TIMESTAMP
- updated_at TIMESTAMP

Unique constraint:
- unique(wallet_address, category, rank)

5. mutation_waves
Fields:
- id UUID primary key
- name TEXT not null
- code TEXT unique not null
- status ENUM:
  - draft
  - funding
  - armed
  - executing
  - completed
  - failed
  - cancelled
- target_count INT default 0
- infected_count INT default 0
- total_spor_budget NUMERIC default 0
- total_sol_budget NUMERIC default 0
- spor_per_target NUMERIC default 1
- starts_at TIMESTAMP nullable
- executed_at TIMESTAMP nullable
- completed_at TIMESTAMP nullable
- created_by TEXT
- metadata JSONB
- created_at TIMESTAMP
- updated_at TIMESTAMP

6. mutation_wave_targets
Fields:
- id UUID primary key
- wave_id UUID references mutation_waves(id)
- wallet_address TEXT not null
- submitted_by TEXT nullable
- status ENUM:
  - queued
  - skipped
  - sent
  - failed
- tx_signature TEXT nullable
- failure_reason TEXT nullable
- created_at TIMESTAMP
- updated_at TIMESTAMP

Unique constraint:
- unique(wave_id, wallet_address)

7. donations
Fields:
- id UUID primary key
- wallet_address TEXT not null
- type ENUM:
  - sol
  - spor
- amount NUMERIC not null
- tx_signature TEXT unique not null
- wave_id UUID nullable
- status ENUM:
  - pending
  - confirmed
  - failed
- created_at TIMESTAMP
- updated_at TIMESTAMP

8. leaderboards
Can be materialized table or view.

Required categories:
- holders
- infectors
- injectors
- mutated
- genesis

Fields:
- id UUID primary key
- category TEXT
- wallet_address TEXT
- rank INT
- metric NUMERIC
- reward_amount NUMERIC
- snapshot_at TIMESTAMP
- metadata JSONB

9. auth_nonces
Fields:
- id UUID primary key
- wallet_address TEXT not null
- nonce TEXT not null
- expires_at TIMESTAMP not null
- used_at TIMESTAMP nullable
- created_at TIMESTAMP

10. admin_actions
Fields:
- id UUID primary key
- admin_wallet TEXT not null
- action TEXT not null
- payload JSONB
- created_at TIMESTAMP

============================================================
PHASE 3 — BACKEND API
============================================================

Build REST backend matching the frontend integration layer.

Base URL:
`VITE_API_URL`

Required endpoints:

PUBLIC DATA ENDPOINTS:

1. GET `/api/stats`
Return:
{
  totalInfected,
  totalExposed,
  totalDormant,
  totalMutated,
  totalDistributed,
  infectionVelocity,
  hostsOnline,
  currentWave,
  updatedAt
}

2. GET `/api/events?limit=50`
Return newest infection_events.

3. GET `/api/wallets?limit=500&status=&clusterId=&waveId=`
Return wallet nodes for BubbleMap3D.

4. GET `/api/wallets/:address`
Return full wallet profile:
{
  address,
  shortAddress,
  status,
  balance,
  generation,
  infectedBy,
  infectedChildren,
  infectedAt,
  dormantAt,
  mutatedAt,
  mutationType,
  clusterId,
  waveId,
  x,
  y,
  z,
  infectionScore,
  holderRank,
  events
}

5. GET `/api/leaderboards`
Return:
{
  holders: [],
  infectors: [],
  injectors: [],
  mutated: [],
  genesis: []
}

6. GET `/api/wave/status`
Return:
{
  currentWave,
  nextWave,
  countdownSeconds,
  fundingProgress,
  targetQueue,
  status
}

AUTH ENDPOINTS:

7. POST `/api/auth/nonce`
Body:
{
  walletAddress
}
Return:
{
  message,
  nonce,
  expiresAt
}

8. POST `/api/auth/verify`
Body:
{
  walletAddress,
  message,
  signature
}
Return:
{
  token,
  walletAddress,
  isAdmin
}

REWARDS ENDPOINTS:

9. GET `/api/rewards/exposed/check?address=X`
Return:
{
  eligible,
  status,
  allocationAmount,
  alreadyClaimed,
  requiresTweet,
  tweetUrl,
  reason
}

10. POST `/api/rewards/exposed/submit-tweet`
Auth required.
Body:
{
  walletAddress,
  tweetUrl
}
Rules:
- Verify wallet matches auth token.
- Validate URL format.
- Store tweet URL.
- Optional: do not automate Twitter scraping yet; mark as submitted/reviewable.

11. POST `/api/rewards/claim`
Auth required.
Body:
{
  walletAddress,
  category,
  signedMessage,
  signature,
  rank,
  tweetUrl
}
Rules:
- Verify wallet owns signature.
- Verify wallet matches auth token.
- Verify claim eligibility.
- Verify not already claimed.
- Create claim row.
- Execute SPL transfer from reward vault or distribution wallet.
- Save tx signature.
- Mark claim sent or failed.
- Return claim result.

DONATION / INJECTION ENDPOINTS:

12. POST `/api/donations/prepare`
Auth required.
Body:
{
  type: "sol" | "spor",
  amount,
  waveId
}
Return transaction instructions or serialized transaction for frontend signing.

13. POST `/api/donations/confirm`
Auth required.
Body:
{
  txSignature,
  type,
  amount,
  waveId
}
Backend verifies transaction on-chain before recording donation.

TARGET SUBMISSION ENDPOINTS:

14. POST `/api/waves/targets`
Auth required.
Body:
{
  waveId,
  targetWalletAddress
}
Rules:
- Validate Solana address.
- Prevent duplicates.
- Rate limit per wallet.
- Add to target queue.

WEBSOCKET:

15. WS `/ws`
Events:
- infection:new
- wallet:updated
- wave:created
- wave:armed
- wave:executed
- reward:claimed
- donation:confirmed
- stats:updated
- system:alert

ADMIN ENDPOINTS:

16. GET `/api/admin/waves`
Admin auth required.

17. POST `/api/admin/waves`
Admin auth required.
Create mutation wave.

18. POST `/api/admin/waves/:id/arm`
Admin auth required.

19. POST `/api/admin/waves/:id/execute`
Admin auth required.

20. POST `/api/admin/exposed/import`
Admin auth required.
Accept CSV or JSON list of wallets.

21. POST `/api/admin/snapshot/holders`
Admin auth required.
Trigger holder snapshot.

22. GET `/api/admin/failed-transactions`
Admin auth required.

23. POST `/api/admin/retry/:jobId`
Admin auth required.

============================================================
PHASE 4 — SOLANA SMART CONTRACTS / PROGRAMS
============================================================

Use Anchor.

Important principle:
Do not store the entire graph on-chain.
Store only critical verifiable protocol state.
The backend DB/indexer builds the visualization graph.

Programs / accounts needed:

1. SPOR Config Account
Stores:
- authority
- spor_mint
- exposed_claim_vault
- rewards_vault
- mutation_vault
- treasury_wallet
- paused boolean
- claim_enabled boolean
- wave_enabled boolean
- created_at

Instructions:
- initialize_config
- update_config
- pause_protocol
- unpause_protocol
- set_authority

2. Exposed Claim Vault
Purpose:
Holds $SPOR allocated for exposed wallet claims.

Instruction:
claim_exposed_allocation

Inputs:
- claimant wallet
- allocation record PDA or backend-signed proof
- token accounts
- amount

Rules:
- Claimant signs.
- Claim can only happen once.
- Transfer exactly allocation amount.
- Emit event:
  ExposedClaimed {
    wallet,
    amount,
    timestamp
  }

Implementation options:
A. Fully on-chain allocation PDA per wallet.
B. Backend-managed Merkle root for exposed wallets.
C. Backend executes transfer after signature verification.

Recommended production path:
Use backend-managed claim service first for speed, with strict DB idempotency and on-chain transfer verification.
Later upgrade to Merkle claims if needed.

3. Mutation Wave Vault
Purpose:
Holds SPOR for wave distributions.

Possible instructions:
- initialize_wave
- fund_wave_spor
- fund_wave_sol
- distribute_wave_batch
- close_wave

Rules:
- Admin can create/execute waves.
- Users can fund wave vault.
- Batch distribution should be chunked to avoid transaction limits.
- Emit events for donations and distributions.

4. Rewards Vault
Purpose:
Holds creator/reward allocations.

Instruction:
claim_reward

Categories:
- holder
- infector
- injector
- mutated
- genesis

Recommended:
Use backend-controlled transfer service at first.
Use DB snapshots for eligibility.
Every transfer is verified and stored.
Do not overcomplicate on-chain reward logic until the reward rules stabilize.

5. Token Mint
If mint is not created:
- Create SPL token mint.
- Decimals: choose intentionally.
Recommended:
- 6 decimals for normal UX.
- But infection rule should check human amount >= 1 SPOR, not raw units.

Required:
- Store mint address in env:
  VITE_SPOR_MINT
  SPOR_MINT
- Create associated token accounts automatically where needed.
- Handle recipients without ATAs.

============================================================
PHASE 5 — INDEXER
============================================================

Build backend indexer service.

Responsibilities:

1. Holder indexer
- Query all SPL token accounts for SPOR mint.
- Store wallet balances.
- Mark wallets:
  - infected if balance >= 1 SPOR
  - dormant if previously infected but balance < 1 SPOR
  - exposed if in exposed_allocations and not infected
  - mutated if mutation flag exists
- Update holder ranks.

2. Transfer indexer
- Monitor token transfers involving SPOR mint.
- Record infection events.
- Determine lineage:
  - If wallet A sends SPOR to wallet B and B was not previously infected, then B.infected_by = A.
  - If multiple senders exist, use first successful infection source.
- If system/mutation wave distribution infected B, infected_by can be wave code.

3. Donation indexer
- Verify SOL donations.
- Verify SPOR donations.
- Match tx signatures submitted by frontend.
- Update donations table.
- Update injector leaderboard.

4. Mutation wave indexer
- Track batch distribution transactions.
- Mark successful targets as infected/mutated.
- Mark failed targets with reason.
- Emit live events.

5. Event generator
Every important state transition creates infection_events row:
- exposed
- infected
- dormant
- reactivated
- mutated
- donation
- wave event
- claim event

6. Position generator
For every wallet node:
- If x/y/z missing, generate deterministic position from wallet address hash.
- Wallets in same wave or cluster should be spatially closer.
- Infected lineage children should appear near parent but not overlap.
- Store x/y/z in DB so graph is stable.

7. Scheduler
Use cron or queue worker:
- Holder snapshot every 5–10 minutes.
- Transfer polling every 15–60 seconds.
- Stats aggregation every 30 seconds.
- Leaderboard snapshot every 5 minutes.
- Dormant detection every snapshot.
- Wave countdown processing every minute.

============================================================
PHASE 6 — MUTATION WAVES
============================================================

Mutation waves are protocol events where SPOR spreads to target wallets.

Wave lifecycle:
1. draft
2. funding
3. armed
4. executing
5. completed / failed / cancelled

Frontend requirements:
- Existing MutationWaves panel must show real data.
- Buttons:
  - Inject SOL
  - Donate SPOR
  - Submit Target
must open real transaction/submit flows.

Backend requirements:
- Users can submit target wallets.
- Users can donate SOL/SPOR to a wave.
- Admin can arm a wave.
- Admin can execute a wave.
- Execution must be batched.
- Failed transfers must be stored and retryable.
- Every wave target gets status:
  - queued
  - sent
  - skipped
  - failed

Safety requirements:
- Validate target wallet addresses.
- Rate limit target submissions.
- Prevent duplicate targets per wave.
- Allow admin blacklist for known bad addresses.
- Do not send to program addresses unless explicitly allowed.
- Keep wave sizes configurable.
- Start with small batches.

============================================================
PHASE 7 — REWARDS
============================================================

Reward categories:
1. Top Holders
2. Top Infectors
3. Top Injectors
4. Mutated wallets
5. Genesis wallets

Implement:

1. Snapshot logic
- Create periodic leaderboard snapshots.
- Rank wallets.
- Store reward amounts.
- Freeze claimable rewards by snapshot.
- Do not calculate rewards only client-side.

2. Claim logic
- Wallet connects.
- Wallet signs auth message.
- Backend checks eligibility.
- Backend checks duplicate claim.
- Backend sends SPL transfer.
- Backend stores tx signature.
- Frontend shows claim success/failure.

3. Idempotency
- Duplicate claims must be impossible.
- Use unique DB constraints.
- Check before sending.
- Check after failed attempt.
- Save every transaction attempt.

4. RewardsTerminal UI
- Use real backend data.
- Keep existing terminal style.
- Show:
  - category
  - rank
  - reward amount
  - eligibility
  - claim button
  - transaction status

============================================================
PHASE 8 — ADMIN PANEL
============================================================

Create an admin route:
`/admin`

Must require admin wallet authentication.

Admin can:
- View system stats.
- Import exposed wallets.
- Create mutation wave.
- Add/remove targets.
- See submitted targets.
- Approve target queue.
- Arm wave.
- Execute wave.
- Retry failed transfers.
- View claims.
- View donations.
- Trigger holder snapshot.
- Export CSVs.
- Update protocol config.

Admin UI style:
Same SPOR terminal aesthetic.
Do not make it plain white admin SaaS.
Use windows/tabs/panels consistent with the main app.

Security:
- Admin wallets stored in backend env and DB.
- Never trust frontend admin state.
- Every admin endpoint verifies JWT + admin wallet.
- Log admin actions in admin_actions table.

============================================================
PHASE 9 — SECURITY REQUIREMENTS
============================================================

Mandatory:

1. Wallet signature verification
- Verify all signatures server-side.
- Use nonce.
- Expire nonce.
- Mark nonce used.
- Prevent replay attacks.

2. Rate limiting
Apply rate limits to:
- auth nonce
- auth verify
- target submission
- claim
- donation confirm
- admin actions
- public API if abused

3. Input validation
Use Zod or equivalent for every request body.

4. Transaction verification
Never trust frontend-submitted tx signatures.
Backend must fetch transaction from Solana RPC and verify:
- signer
- amount
- mint
- destination
- timestamp/slot
- confirmation status

5. Secrets
Never expose:
- backend private keys
- admin signing keys
- RPC private keys
- database URL
- JWT secret

6. Treasury/distribution wallet
If backend signs transfers:
- Use secure key management.
- Do not hardcode private key.
- Load from env in production.
- Consider using multisig / Squads later.

7. Abuse prevention
- No hidden transfers.
- No misleading signature prompts.
- No phishing modals.
- No requests for seed phrases.
- No private key handling in frontend.
- No spam filter evasion.
- No fake claims that require dangerous wallet permissions.

============================================================
PHASE 10 — DEPLOYMENT
============================================================

Frontend:
- Keep Vercel deployment.
- Env:
  - VITE_API_URL
  - VITE_WS_URL
  - VITE_SOLANA_RPC
  - VITE_SOLANA_NETWORK
  - VITE_SPOR_MINT
  - VITE_CREATOR_FEE_WALLET

Backend:
Deploy to Railway / Render / Fly.io / VPS.

Backend env:
- NODE_ENV
- PORT
- DATABASE_URL
- REDIS_URL optional
- JWT_SECRET
- SOLANA_RPC_URL
- SOLANA_NETWORK
- SPOR_MINT
- SPOR_AUTHORITY_KEYPAIR
- TREASURY_WALLET
- REWARD_VAULT
- MUTATION_VAULT
- EXPOSED_CLAIM_VAULT
- ADMIN_WALLETS
- CORS_ORIGIN

Database:
- PostgreSQL production instance.
- Run migrations.
- Seed initial config.
- Seed admin wallet.
- Seed mock-compatible first wave if needed.

Monitoring:
- Add structured logging.
- Log every failed transaction.
- Log every claim.
- Log every admin action.
- Add health endpoint:
  GET `/health`
- Add backend status endpoint:
  GET `/api/status`

============================================================
PHASE 11 — TESTING
============================================================

Add tests for:

Backend:
- Auth nonce generation.
- Signature verification.
- Claim idempotency.
- Exposed eligibility.
- Duplicate claim rejection.
- Target wallet validation.
- Donation tx verification.
- Leaderboard calculation.
- Dormant transition.
- Infection lineage creation.

Smart contracts:
- Initialize config.
- Fund vault.
- Claim allocation.
- Prevent double claim.
- Pause protocol.
- Admin-only instructions.
- Batch distribution limits.

Frontend:
- Mock mode works without VITE_API_URL.
- Real API mode calls backend.
- Wallet connect renders connected state.
- RewardsTerminal does not use mockWallets directly.
- BubbleMap3D renders real wallet data.
- Backend outage state appears gracefully.

Manual QA:
- Connect wallet.
- Sign auth message.
- Check exposed eligibility.
- Submit tweet URL.
- Claim exposed allocation.
- Donate SOL.
- Donate SPOR.
- Submit target wallet.
- Admin creates wave.
- Admin executes wave.
- Wallet graph updates.
- Feed receives event.
- Leaderboard updates.

============================================================
PHASE 12 — PRODUCTION READINESS CHECKLIST
============================================================

Before saying the project is complete, verify:

Frontend:
- `pnpm build` passes.
- No TypeScript errors.
- No broken routes.
- Mock mode still works.
- Real backend mode works.
- Mobile layout still usable.
- Wallet adapter styled correctly.
- Rewards page uses backend API.
- Bubble map handles 500+ wallets smoothly.
- Loading/error states exist.

Backend:
- Migrations run cleanly.
- REST endpoints match frontend expectations.
- Auth works.
- Claims work.
- Donations work.
- Indexer works.
- WebSocket works.
- Admin endpoints protected.
- Rate limits enabled.
- Logs readable.

Solana:
- Token mint configured.
- Vaults configured.
- Transfers verified.
- Claims idempotent.
- Mutation wave batches tested on devnet first.
- Mainnet execution requires explicit env confirmation.

Docs:
Update or create:
- README.md
- BACKEND.md
- SMART_CONTRACTS.md
- DEPLOYMENT.md
- ENVIRONMENT.md
- ADMIN_GUIDE.md

Include:
- setup commands
- env vars
- deployment steps
- API contract
- DB schema
- smart contract instructions
- devnet testing guide
- mainnet launch checklist

============================================================
EXECUTION ORDER
============================================================

Do the work in this order:

1. Inspect repo and confirm structure.
2. Fix frontend integration layer.
3. Add real wallet adapter.
4. Refactor RewardsTerminal away from direct mock imports.
5. Build backend skeleton.
6. Add database schema/migrations.
7. Implement auth.
8. Implement public data endpoints using DB.
9. Implement indexer.
10. Implement claims.
11. Implement donations.
12. Implement mutation waves.
13. Add WebSocket.
14. Add admin panel.
15. Add Anchor smart contract program if repo supports it, otherwise create `/programs/spor_protocol`.
16. Test everything on devnet.
17. Prepare production env and deployment docs.
18. Do final build verification.

============================================================
IMPORTANT FINAL RULES
============================================================

- Preserve the SPOR identity.
- Preserve the 3D infected wallet map as the centerpiece.
- Do not make the app boring.
- Do not replace the current frontend with generic templates.
- Do not remove mock mode.
- Do not fake production readiness.
- If something is still mocked, clearly label it.
- If something needs admin keys or mainnet funds, add safe placeholders and document the exact next step.
- Build for devnet first.
- Mainnet must require explicit manual confirmation.
- Keep every feature traceable from frontend button → backend endpoint → DB record → optional Solana transaction → UI update.
- Make the project clean enough that another engineer can continue it without guessing.