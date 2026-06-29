# BLAIEXS — NFT Campaign Platform

Local full-stack demo: React frontend (port **3624**) + Express API (port **7645**), with JSON file storage under `server/data/`.

No `.env` files are required — `yarn start` sets the API URL and ports for you.

---

## Prerequisites

- **Node.js 20+** — [nodejs.org](https://nodejs.org/)
- **Yarn** (this repo uses Yarn, not npm)

```bash
npm install -g yarn
```

---

## Quick start

```bash
yarn install
yarn seed
yarn start
```

| Service | URL |
|---------|-----|
| Web app | http://localhost:3624 |
| API | http://localhost:7645 |

`yarn seed` creates demo users, a live campaign (`demo-drop`), and a linked NFT. Re-run it anytime to refresh demo data.

---

## Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Superadmin | `admin@blaiexs.local` | `Admin123!@#` |
| Brand | `brand@blaiexs.local` | `Brand123!@#` |
| Consumer | `consumer@blaiexs.local` | `Consumer123!@#` |

Sign in at http://localhost:3624/auth/login

---

## What to try

### Brand

1. Sign in as **brand@blaiexs.local**
2. Create an NFT and a campaign under **Dashboard**
3. Submit for approval, then go **live** (or use admin approval below)
4. Share the campaign registration URL:  
   `http://localhost:3624/auth/register/campaign/<slug>`

### Admin

1. Sign in as **admin@blaiexs.local**
2. Open **Campaigns** — approve or **Approve & go live**
3. Browse **Brands**, **Leads**, **Reports** as needed

### Consumer

| Action | URL |
|--------|-----|
| Register for demo campaign | http://localhost:3624/auth/register/campaign/demo-drop |
| Wallet dashboard | http://localhost:3624/wallet |
| Claim demo NFT (after login) | Run `yarn seed` and copy the **Claim** URL from the terminal output |

**Wallet connect:** use a browser extension (e.g. [MetaMask](https://metamask.io/)) on `/auth/register/wallet` or `/dashboard/my-wallet`. Approve the extension popup when prompted.

---

## Campaign status (registration & claim)

| Status | Public registration | Claim NFT |
|--------|---------------------|-----------|
| `adminApproval` | Closed | No |
| `adminApproved` | Open (waitlist) | After brand sets **live** |
| `live` | Open | Yes |

---

## Scripts

| Command | Description |
|---------|-------------|
| `yarn install` | Install dependencies (use `yarn.lock`) |
| `yarn seed` | Seed demo users, campaign, and NFT |
| `yarn start` | Start API + frontend together |
| `yarn build` | Production build of the frontend |

Slow network:

```bash
yarn install --network-timeout 600000 --concurrency 1
```

---

## Project layout

```
src/           React app (pages, components, hooks)
server/        Express API + JSON stores in server/data/
scripts/       seed.js, path helpers for yarn on Windows
```

Auth and domain data persist in `server/data/*.json` (gitignored store files are created on first run/seed).

---

## Troubleshooting

**`command not found: yarn`**  
Install globally: `npm install -g yarn`

**Use Yarn, not npm**  
Run `yarn install`, not `npm install`, to match `yarn.lock`.

**Port 3624 or 7645 in use**  
Stop the other process or change ports in `package.json` (`start-front` / `start-server`).

**API / “Cannot reach the API”**  
Restart with `yarn start` so the frontend gets `REACT_APP_API=http://localhost:7645`.

**Module not found**  
Delete `node_modules` and run `yarn install` again.

**MetaMask overlay on login**  
Login uses email/password only; ignore extension errors on auth pages, or use wallet connect only on wallet pages.
