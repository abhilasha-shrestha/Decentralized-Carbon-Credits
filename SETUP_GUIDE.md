# 🚀 Blockchain Setup & Deployment Guide

## Prerequisites
- Node.js installed
- Ganache CLI or Ganache GUI
- MetaMask browser extension
- Truffle installed globally (`npm install -g truffle`)

## Step 1: Start Ganache Blockchain

### Option A: Using Ganache CLI (Recommended)
```powershell
# Install Ganache CLI if not already installed
npm install -g ganache-cli

# Start Ganache on port 8545 with deterministic accounts
ganache-cli --port 8545 --networkId 1337 --deterministic --verbose
```

### Option B: Using Ganache GUI
1. Open Ganache GUI
2. Create a new workspace or quickstart
3. Set port to `8545`
4. Set network ID to `1337`
5. Click "Start"

**Important:** Keep this terminal/window open! The blockchain must keep running.

---

## Step 2: Deploy Smart Contracts

Open a **NEW** terminal/PowerShell window:

```powershell
# Navigate to smart-contract directory
cd smart-contract

# Install dependencies (if not already done)
npm install

# Compile contracts
truffle compile --all

# Deploy to local network
truffle migrate --reset --network local
```

**Expected Output:**
```
Deploying 'CarbonCreditToken'
   > transaction hash:    0x...
   > contract address:    0x...
   ✓ Deployed successfully

Deploying 'GreenNFTData'
   > transaction hash:    0x...
   > contract address:    0x...
   ✓ Deployed successfully

Deploying 'GreenNFTMarketPlace'
   > transaction hash:    0x...
   > contract address:    0x...
   ✓ Deployed successfully

Deploying 'GreenNFTFactory'
   > transaction hash:    0x...
   > contract address:    0x...
   ✓ Deployed successfully
```

---

## Step 3: Copy Contract ABIs to Frontend

```powershell
# From the root directory
Copy-Item -Path "smart-contract\build\contracts\*.json" -Destination "frontend\src\contracts\" -Force
```

Or manually:
1. Go to `smart-contract/build/contracts/`
2. Copy these files:
   - `GreenNFTFactory.json`
   - `GreenNFTMarketplace.json`
   - `GreenNFTData.json`
   - `CarbonCreditToken.json`
3. Paste them into `frontend/src/contracts/`

---

## Step 4: Configure MetaMask

### Add Localhost Network
1. Open MetaMask
2. Click network dropdown (top center)
3. Click "Add Network" → "Add a network manually"
4. Enter these details:
   - **Network Name:** Localhost 8545
   - **RPC URL:** http://127.0.0.1:8545
   - **Chain ID:** 1337
   - **Currency Symbol:** ETH
5. Click "Save"

### Import Ganache Account
1. In Ganache, copy the **Private Key** of the first account
2. In MetaMask, click account icon → "Import Account"
3. Paste the private key
4. Click "Import"

**Tip:** Import at least 2 accounts - one for project owner, one for auditor

---

## Step 5: Start Frontend

Open a **NEW** terminal/PowerShell window:

```powershell
# Navigate to frontend directory
cd frontend

# Install dependencies (if not already done)
npm install

# Start development server
npm run dev
```

**Expected Output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

---

## Step 6: Connect & Test

### 6.1 Connect Wallet
1. Open http://localhost:5173 in your browser
2. Click "Connect Wallet"
3. MetaMask will pop up - click "Next" → "Connect"
4. Ensure you're on "Localhost 8545" network

### 6.2 Register Auditor
Open browser console (F12) and run:

```javascript
// Get contracts from Web3Context
const { contracts, account } = window; // Assuming you expose these

// Register current account as auditor
const tx = await contracts.factory.registerAuditor(account);
await tx.wait();
console.log("✅ Auditor registered!");
```

**Alternative:** Create a helper script in `frontend/src/utils/registerAuditor.js`

### 6.3 Test Full Flow

#### A. Register Project
1. Go to "Register" page
2. Fill in:
   - Project Name: "Solar Farm Test"
   - CO2 Emissions: 1000000
3. Click "Register Project"
4. Approve transaction in MetaMask
5. Wait for confirmation

#### B. Submit Claim
1. Go to "Claim" page
2. Fill in:
   - Project ID: 1
   - CO2 Reduced: 5.5
   - Start Period: (select a date)
   - End Period: (select a future date)
   - Reference Document: QmTestHash123
3. Click "Submit for Audit"
4. Approve transaction in MetaMask
5. Wait for confirmation

#### C. Audit Claim
1. Switch to auditor account in MetaMask
2. Go to "Audit" page
3. You should see "Registered Auditor" badge
4. Enter:
   - Claim ID: 1
   - Audited Report: QmAuditHash456
5. Click "Approve & Issue NFT"
6. Approve transaction in MetaMask
7. Wait for confirmation
8. Check console for events

---

## Step 7: Verify Everything Works

### Check in Browser Console:

```javascript
// Check project
const project = await contracts.data.getProject(1);
console.log("Project:", project);

// Check claim
const claim = await contracts.data.getClaim(1);
console.log("Claim:", claim);

// Check NFT metadata (after audit)
const metadata = await contracts.data.getGreenNFTMetadata(1);
console.log("NFT Metadata:", metadata);

// Check token balance
const balance = await contracts.token.balanceOf(project.projectOwner);
console.log("Token Balance:", ethers.formatEther(balance), "CCT");
```

---

## Troubleshooting

### Issue: "Contract not loaded!"
**Solution:**
1. Ensure Ganache is running on port 8545
2. Redeploy contracts: `truffle migrate --reset --network local`
3. Copy ABIs to frontend
4. Refresh browser and reconnect wallet

### Issue: "Nonce too high"
**Solution:**
1. In MetaMask: Settings → Advanced → Clear activity tab data
2. Refresh page

### Issue: "Transaction underpriced"
**Solution:**
Add gas parameters to transaction:
```javascript
const tx = await contracts.factory.auditClaim(claimId, reportHash, {
    gasLimit: 3000000,
    gasPrice: ethers.parseUnits('5', 'gwei')
});
```

### Issue: "Caller must be a registered auditor"
**Solution:**
1. Register auditor first (see Step 6.2)
2. Ensure you're using the registered auditor account in MetaMask

### Issue: Frontend shows stale data
**Solution:**
1. The contracts have been updated to auto-save metadata
2. Redeploy contracts: `truffle migrate --reset --network local`
3. Refresh browser

### Issue: Port 8545 already in use
**Solution:**
```powershell
# Find process using port 8545
netstat -ano | findstr :8545

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Restart Ganache
ganache-cli --port 8545 --networkId 1337 --deterministic --verbose
```

---

## Quick Reset (Start Fresh)

If you want to completely reset everything:

```powershell
# 1. Stop Ganache (Ctrl+C in Ganache terminal)

# 2. Restart Ganache
ganache-cli --port 8545 --networkId 1337 --deterministic --verbose

# 3. In a new terminal, redeploy contracts
cd smart-contract
truffle migrate --reset --network local

# 4. Copy ABIs
cd ..
Copy-Item -Path "smart-contract\build\contracts\*.json" -Destination "frontend\src\contracts\" -Force

# 5. In MetaMask: Settings → Advanced → Clear activity tab data

# 6. Refresh browser and reconnect wallet
```

---

## Useful Commands

### Check Ganache is Running
```powershell
curl http://127.0.0.1:8545
```

### Check Network ID
```powershell
node check_network.js
```

### Run Truffle Console
```powershell
cd smart-contract
truffle console --network local
```

Then in console:
```javascript
// Get deployed factory
const factory = await GreenNFTFactory.deployed();

// Get auditors
const auditors = await factory.greenNFTData.getAuditors();
console.log("Auditors:", auditors);

// Get project
const data = await GreenNFTData.deployed();
const project = await data.getProject(1);
console.log("Project:", project);
```

---

## Next Steps

1. ✅ Follow this guide step-by-step
2. ✅ Test the full claim → audit flow
3. ✅ Check the debug guide (`CLAIM_AUDIT_DEBUG_GUIDE.md`) for detailed explanations
4. ✅ Implement additional features (marketplace, etc.)

**Good luck! 🚀**
