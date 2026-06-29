# Assignment Tasks — Wallet Network Helpers

**Time:** 40–50 minutes  
**Stack:** React 18, EIP-1193 (`window.ethereum`)  
**Primary file:** `src/utils/ethereum.js`

---

## Background

After MetaMask connects, `ConnectWalletButton` shows the wallet address but not which **blockchain network** the user is on. Wrong-network connections are a common NFT support issue.

The app already has:

- `src/utils/ethereum.js` — `getInjectedProvider`, `connectInjectedWallet`, `formatWalletAddress`
- `src/components/Wallet/ConnectWalletButton.js` — connect UI used on `/dashboard/my-wallet`
- `src/constants.js` — `NETWORKS` object mapping `chainId` → `name` (e.g. `mainnet` = 1, `matic` = 137)

Your job is to add **two functions** for reading the chain, then show the network in the connect button.

---

## Task

### Step 1 — Add functions to `src/utils/ethereum.js`

Implement and export:

#### `getChainId()`

- **Async function** — returns `Promise<number | null>`
- Uses `getInjectedProvider()`; if no provider, return `null`
- Calls `provider.request({ method: 'eth_chainId' })`
- Parses hex result (`"0x1"` → `1`)
- On failure, return `null` (do not throw — same pattern as `connectInjectedWallet`)

#### `getNetworkLabel(chainId)`

- **Sync function** — returns `string`
- Look up `chainId` in `NETWORKS` from `src/constants.js` (import it)
- If found → return `network.name` (e.g. `"mainnet"`, `"matic"`)
- If not found → return `` `Unknown network (${chainId})` ``

### Step 2 — Use in `ConnectWalletButton.js`

When the user has a connected address (`displayAddress` is set):

1. On mount / when `displayAddress` changes, call `getChainId()` and store the result in component state
2. Render one extra line under the address, e.g.  
   **`Network: mainnet`** using `getNetworkLabel(chainId)`
3. If `chainId` is `null`, omit the network line (no error UI needed)

Keep existing connect / switch-wallet behavior unchanged.

---

## Acceptance criteria

| # | Criterion |
|---|-----------|
| 1 | `getChainId` and `getNetworkLabel` exist in `ethereum.js` and are exported |
| 2 | After connect on `/dashboard/my-wallet`, address **and** network label are visible |
| 3 | Ethereum Mainnet in MetaMask shows `mainnet` (or the name from `NETWORKS`) |
| 4 | Unknown chain shows `Unknown network (<id>)` |
| 5 | Before connect, no network line and no console errors |
| 6 | No new npm packages added |

---

## How to test

```bash
yarn seed
yarn start
```

1. Sign in: `brand@blaiexs.local` / `Brand123!@#`
2. Open http://localhost:3624/dashboard/my-wallet
3. Click **Connect Wallet** → approve in MetaMask
4. Confirm network label matches MetaMask’s selected network
5. Optional: switch network in MetaMask, click **Switch wallet** and reconnect — label should update on reconnect

---

## Files you will touch

| File | Action |
|------|--------|
| `src/utils/ethereum.js` | **Edit** — add 2 exported functions |
| `src/components/Wallet/ConnectWalletButton.js` | **Edit** — fetch chainId, display label |

---

## Out of scope

- Backend / API changes
- `chainChanged` event listener (reconnect-only refresh is fine)
- Other pages (`BrandWallet`, wallet sidebar)
- `wallet_switchEthereumChain` prompts

---

## What we evaluate

- Correct `eth_chainId` hex parsing
- `getNetworkLabel` uses existing `NETWORKS` constant
- Functions are reusable (not only inline in JSX)
- UI matches existing Tailwind / component patterns

---

## Hints

- `eth_chainId` returns a hex string: `parseInt(value, 16)` works for positive chain IDs
- Import `NETWORKS` from `../constants` inside `ethereum.js`
- `getInjectedProvider()` is already exported from the same file

---

## Submission

1. Fork this repo, complete the task on a branch, and **open a PR from your fork**.
2. **PR title** (replace `your-github-username` with yours):

   ```
   frontend + your-github-username: implement Wallet Network Helpers
   ```

Include in the PR description: what you changed and how you tested it.

**Do not merge your PR** — we will review it and update you ASAP.
