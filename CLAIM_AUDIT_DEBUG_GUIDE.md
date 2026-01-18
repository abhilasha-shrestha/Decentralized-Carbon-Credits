# 🔍 COMPLETE CLAIM & AUDIT FLOW DEBUG GUIDE

## 📋 Table of Contents
1. [Claim Flow Analysis](#1-claim-flow-analysis)
2. [Audit Flow Analysis](#2-audit-flow-analysis)
3. [On-Chain State Updates](#3-on-chain-state-updates)
4. [Frontend ↔ Contract Sync Issues](#4-frontend--contract-sync-issues)
5. [Transaction & Gas Debugging](#5-transaction--gas-debugging)
6. [Common Bugs & Fixes](#6-common-bugs--fixes)
7. [Testing Checklist](#7-testing-checklist)

---

## 1️⃣ CLAIM FLOW ANALYSIS

### **Frontend → Contract → Storage Chain**

```
User (Claim.jsx) 
  → contracts.factory.claimCO2Reductions()
    → GreenNFTFactory.claimCO2Reductions()
      → GreenNFTData.saveClaim()
        → claims[] array (storage)
```

### **Step-by-Step Breakdown**

#### **A. Frontend Trigger (Claim.jsx)**
```javascript
// Location: frontend/src/pages/Claim.jsx, line 19-44
const submitClaim = async (e) => {
    e.preventDefault();
    
    // ⚠️ CRITICAL CHECK #1: Contract loaded?
    if (!contracts.factory) return alert("Contract not loaded!");

    try {
        setLoading(true);
        
        // ⚠️ CRITICAL CHECK #2: Data conversion
        const reductionsWei = ethers.parseEther(formData.co2Reductions);
        const startTimestamp = Math.floor(new Date(formData.startOfPeriod).getTime() / 1000);
        const endTimestamp = Math.floor(new Date(formData.endOfPeriod).getTime() / 1000);

        // ⚠️ CRITICAL CHECK #3: Transaction call
        const tx = await contracts.factory.claimCO2Reductions(
            formData.projectId,      // uint
            reductionsWei,           // uint (in wei)
            startTimestamp,          // uint (unix timestamp)
            endTimestamp,            // uint (unix timestamp)
            formData.referenceDocument // string (IPFS hash)
        );
        
        // ⚠️ CRITICAL CHECK #4: Wait for confirmation
        await tx.wait();
        alert("Claim submitted successfully!");
    } catch (error) {
        console.error(error);
        alert("Claim submission failed");
    }
};
```

**Required Parameters:**
- `projectId`: Must be valid (exists in `projects[]` array)
- `co2Reductions`: Converted to Wei (1 ton = 1e18 wei)
- `startOfPeriod`: Unix timestamp (seconds)
- `endOfPeriod`: Unix timestamp (seconds)
- `referenceDocument`: IPFS hash string

#### **B. Smart Contract Function (GreenNFTFactory.sol)**
```solidity
// Location: GreenNFTFactory.sol, line 74-81
function claimCO2Reductions(
    uint projectId, 
    uint co2Reductions, 
    uint startOfPeriod, 
    uint endOfPeriod, 
    string memory referenceDocument
) public returns (bool) {
    // ⚠️ AUTHORIZATION CHECK
    GreenNFTData.Project memory project = greenNFTData.getProject(projectId);
    address _projectOwner = project.projectOwner;
    require(msg.sender == _projectOwner, "Caller must be a project owner");
    
    // ✅ Save claim to storage
    greenNFTData.saveClaim(projectId, co2Reductions, startOfPeriod, endOfPeriod, referenceDocument);
}
```

**🚨 FAILURE POINTS:**
1. **Invalid projectId**: If `projectId` doesn't exist or is 0
2. **Wrong caller**: If `msg.sender` is not the project owner
3. **Array index error**: `projectId - 1` could underflow if projectId = 0

#### **C. Storage Update (GreenNFTData.sol)**
```solidity
// Location: GreenNFTData.sol, line 54-70
function saveClaim(
    uint _projectId,
    uint _co2Reductions,
    uint _startOfPeriod, 
    uint _endOfPeriod,
    string memory _referenceDocument
) public returns (bool) {
    currentClaimId++;  // ⚠️ Increments BEFORE creating claim
    
    Claim memory claim = Claim({
        projectId: _projectId,
        startOfPeriod: _startOfPeriod,
        endOfPeriod: _endOfPeriod,
        co2Reductions: _co2Reductions,
        referenceDocument: _referenceDocument
    });
    
    claims.push(claim);  // ✅ Stored in claims[] array
}
```

**Storage Variables Updated:**
- `currentClaimId` (incremented)
- `claims[]` array (new Claim struct pushed)

**🔑 KEY INSIGHT:**
- `claimId` = `currentClaimId` (1-indexed)
- Array index = `claimId - 1` (0-indexed)

---

## 2️⃣ AUDIT FLOW ANALYSIS

### **Frontend → Contract → NFT Minting Chain**

```
Auditor (Audit.jsx)
  → contracts.factory.auditClaim()
    → GreenNFTFactory.auditClaim()
      → GreenNFTFactory._createNewGreenNFT()
        → new GreenNFT() deployed
        → CarbonCreditToken.transfer()
      → (Manual call needed) saveGreenNFTData()
```

### **Step-by-Step Breakdown**

#### **A. Frontend Trigger (Audit.jsx)**
```javascript
// Location: frontend/src/pages/Audit.jsx, line 12-29
const handleAudit = async (e) => {
    e.preventDefault();
    
    // ⚠️ CRITICAL CHECK #1: Contract loaded?
    if (!contracts.factory) return alert("Contract not loaded!");

    try {
        setLoading(true);
        
        // ⚠️ CRITICAL CHECK #2: Transaction call
        const tx = await contracts.factory.auditClaim(claimId, reportHash);
        
        // ⚠️ CRITICAL CHECK #3: Wait for confirmation
        await tx.wait();
        
        alert("Claim audited and NFT issued!");
        setClaimId('');
        setReportHash('');
    } catch (error) {
        console.error(error);
        alert("Audit failed. Are you a registered auditor?");
    }
};
```

#### **B. Smart Contract Function (GreenNFTFactory.sol)**
```solidity
// Location: GreenNFTFactory.sol, line 87-105
function auditClaim(uint claimId, string memory auditedReport) 
    public 
    onlyAuditor  // ⚠️ CRITICAL MODIFIER
    returns (bool) 
{
    // ⚠️ DOUBLE AUDITOR CHECK (redundant but safe)
    address auditor;
    address[] memory auditors = greenNFTData.getAuditors();
    for (uint i=0; i < auditors.length; i++) {
        if (msg.sender == greenNFTData.getAuditor(i)) {
            auditor = greenNFTData.getAuditor(i);
        }
    }
    require(msg.sender == auditor, "Caller must be an auditor");

    // ✅ Get claim data
    GreenNFTData.Claim memory claim = greenNFTData.getClaim(claimId);
    uint _projectId = claim.projectId;
    uint _co2Reductions = claim.co2Reductions;
    string memory _referenceDocument = claim.referenceDocument;
    
    // ✅ Emit event
    emit ClaimAudited(_projectId, claimId, _co2Reductions, _referenceDocument);

    // ✅ Create NFT and mint tokens
    _createNewGreenNFT(_projectId, claimId, _co2Reductions, auditedReport);
}
```

**🚨 CRITICAL BUG IN `onlyAuditor` MODIFIER:**
```solidity
// Location: GreenNFTFactory.sol, line 43-52
modifier onlyAuditor() {
    address auditor;
    address[] memory auditors = greenNFTData.getAuditors();
    
    // ⚠️ BUG: This loop only keeps the LAST auditor
    for (uint i=0; i < auditors.length; i++) {
        auditor = auditors[i];  // Overwrites on each iteration
    }

    // ⚠️ Only checks against the LAST auditor in the array
    require(msg.sender == auditor, "Caller should be the auditor");
    _;
}
```

**🔧 FIX NEEDED:**
```solidity
modifier onlyAuditor() {
    address[] memory auditors = greenNFTData.getAuditors();
    bool isAuditor = false;
    
    for (uint i=0; i < auditors.length; i++) {
        if (msg.sender == auditors[i]) {
            isAuditor = true;
            break;
        }
    }
    
    require(isAuditor, "Caller must be a registered auditor");
    _;
}
```

#### **C. NFT Creation (GreenNFTFactory.sol)**
```solidity
// Location: GreenNFTFactory.sol, line 110-132
function _createNewGreenNFT(
    uint projectId, 
    uint claimId,
    uint co2Reductions,
    string memory auditedReport
) internal returns (bool) {
    // ✅ Get project data
    GreenNFTData.Project memory project = greenNFTData.getProject(projectId);
    address _projectOwner = project.projectOwner;
    string memory _projectName = project.projectName;
    string memory projectSymbol = "GREEN_NFT";
    string memory tokenURI = getTokenURI(auditedReport);  // IPFS URL

    // ✅ Deploy new NFT contract
    GreenNFT greenNFT = new GreenNFT(_projectOwner, _projectName, projectSymbol, tokenURI);

    // ✅ Calculate carbon credits (1:1 with co2Reductions)
    uint carbonCredits = co2Reductions;

    // ✅ Emit event
    emit GreenNFTCreated(projectId, claimId, greenNFT, carbonCredits);

    // ✅ Transfer tokens to project owner
    carbonCreditToken.transfer(_projectOwner, carbonCredits);
}
```

**🚨 CRITICAL ISSUE: Metadata Not Saved Automatically!**

The `auditClaim()` function does NOT call `saveGreenNFTData()`. This means:
- NFT is created ✅
- Tokens are minted ✅
- **Metadata is NOT saved** ❌
- **Frontend cannot query NFT data** ❌

#### **D. Missing Step: Save Metadata**

You need to manually call `saveGreenNFTData()` after `auditClaim()`:

```solidity
// Location: GreenNFTFactory.sol, line 137-155
function saveGreenNFTData(
    uint claimId,
    GreenNFT greenNFT,
    address auditor,
    uint carbonCredits,
    string memory auditedReport
) public returns (bool) {
    GreenNFTData.Claim memory claim = greenNFTData.getClaim(claimId);
    uint _projectId = claim.projectId;
    uint _startOfPeriod = claim.startOfPeriod;
    uint _endOfPeriod = claim.endOfPeriod;
    uint _co2Reductions = claim.co2Reductions;

    GreenNFTData.Project memory project = greenNFTData.getProject(_projectId);

    _saveGreenNFTMetadata(_projectId, claimId, greenNFT, project.projectOwner, auditor, _startOfPeriod, _endOfPeriod, auditedReport);
    _saveGreenNFTEmissonData(project.co2Emissions, _co2Reductions, carbonCredits);
}
```

---

## 3️⃣ ON-CHAIN STATE UPDATES

### **State Transition Diagram**

```
┌─────────────────┐
│  Project        │
│  Registered     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Claim          │
│  Submitted      │  ← claims[] array updated
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Audit          │
│  Performed      │  ← GreenNFT deployed, tokens minted
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Metadata       │
│  Saved          │  ← greenNFTMetadatas[] & greenNFTEmissonDatas[] updated
│  (MANUAL CALL)  │
└─────────────────┘
```

### **Storage Variables**

| Contract | Variable | Type | Updated By |
|----------|----------|------|------------|
| GreenNFTData | `currentProjectId` | uint | `saveProject()` |
| GreenNFTData | `projects[]` | Project[] | `saveProject()` |
| GreenNFTData | `currentClaimId` | uint | `saveClaim()` |
| GreenNFTData | `claims[]` | Claim[] | `saveClaim()` |
| GreenNFTData | `currentGreenNFTMetadataId` | uint | `saveGreenNFTMetadata()` |
| GreenNFTData | `greenNFTMetadatas[]` | GreenNFTMetadata[] | `saveGreenNFTMetadata()` |
| GreenNFTData | `greenNFTEmissonDatas[]` | GreenNFTEmissonData[] | `saveGreenNFTEmissonData()` |
| GreenNFTData | `greenNFTAddresses[]` | address[] | `saveGreenNFTMetadata()` |
| GreenNFTData | `auditors[]` | address[] | `addAuditor()` |

### **Index Handling (CRITICAL)**

```solidity
// ⚠️ IDs are 1-indexed, arrays are 0-indexed

// Saving (ID increments BEFORE push)
currentProjectId++;  // Now = 1
projects.push(project);  // Index = 0

// Retrieving
function getProject(uint projectId) public view returns (Project memory) {
    uint index = projectId.sub(1);  // 1 - 1 = 0 ✅
    return projects[index];
}
```

**🚨 OFF-BY-ONE ERROR RISK:**
- If `projectId = 0`, then `index = 0 - 1` = **UNDERFLOW** (SafeMath will revert)
- Always ensure IDs start from 1

---

## 4️⃣ FRONTEND ↔ CONTRACT SYNC ISSUES

### **Common Problems**

#### **A. Contract Not Loaded**
```javascript
// Location: Web3Context.jsx, line 27-82
const loadContracts = useCallback(async (signerOrProvider, networkId) => {
    try {
        console.log("📡 Loading contracts for network:", networkId.toString());
        
        // ⚠️ Check if contracts are deployed on this network
        const factoryData = GreenNFTFactory.networks?.[networkId.toString()];
        
        if (!factoryData) {
            throw new Error(`Contracts not deployed on network ${networkId}`);
        }
        
        // ✅ Create contract instances
        const factory = new ethers.Contract(
            factoryData.address, 
            GreenNFTFactory.abi, 
            signerOrProvider
        );
        
        setContracts({ factory, marketplace, data, token });
    } catch (error) {
        console.error("❌ Error loading contracts:", error);
        setContracts({ factory: null, marketplace: null, data: null, token: null });
    }
}, []);
```

**Debug Steps:**
1. Check `networkId` in console
2. Check `GreenNFTFactory.networks` object
3. Ensure contracts are deployed on the correct network

#### **B. Network ID Mismatch**

```javascript
// Check network.js uses port 8546, but truffle-config.js uses 8545
// Location: check_network.js, line 4
const web3 = new Web3('http://127.0.0.1:8546');  // ⚠️ Port mismatch!

// Location: truffle-config.js, line 30-36
local: {
    host: '127.0.0.1',
    port: 8545,  // ⚠️ Different port!
    network_id: '*',
}
```

**🔧 FIX:** Ensure all components use the same port (8545 or 8546)

#### **C. ABI Mismatch**

**Symptoms:**
- Function calls fail with "function does not exist"
- Parameters don't match

**Solution:**
1. Recompile contracts: `truffle compile --all`
2. Copy ABIs to frontend: `cp -r build/contracts/*.json frontend/src/contracts/`
3. Restart frontend

#### **D. Events Not Emitted/Listened**

```solidity
// Events emitted in GreenNFTFactory.sol
event ClaimAudited(uint projectId, uint claimId, uint co2Reductions, string referenceDocument);
event GreenNFTCreated(uint projectId, uint claimId, GreenNFT greenNFT, uint carbonCredits);
```

**Frontend Listener (MISSING - NEEDS TO BE ADDED):**
```javascript
// Add to Audit.jsx or Web3Context.jsx
useEffect(() => {
    if (!contracts.factory) return;
    
    // Listen for ClaimAudited event
    const filter = contracts.factory.filters.ClaimAudited();
    
    contracts.factory.on(filter, (projectId, claimId, co2Reductions, referenceDocument) => {
        console.log("✅ Claim audited:", { projectId, claimId, co2Reductions });
        // Refresh UI or fetch updated data
    });
    
    return () => {
        contracts.factory.removeAllListeners(filter);
    };
}, [contracts.factory]);
```

---

## 5️⃣ TRANSACTION & GAS DEBUGGING

### **A. Detecting Reverted Transactions**

```javascript
try {
    const tx = await contracts.factory.auditClaim(claimId, reportHash);
    console.log("📤 Transaction sent:", tx.hash);
    
    const receipt = await tx.wait();
    console.log("✅ Transaction confirmed:", receipt);
    
    // Check status
    if (receipt.status === 0) {
        console.error("❌ Transaction reverted!");
    }
} catch (error) {
    console.error("❌ Transaction failed:", error);
    
    // Parse error message
    if (error.reason) {
        console.error("Reason:", error.reason);
    }
    
    if (error.data) {
        console.error("Data:", error.data);
    }
}
```

### **B. Reading Ganache Logs**

**Start Ganache with verbose logging:**
```bash
ganache-cli --port 8545 --networkId 1337 --verbose
```

**Look for:**
- `eth_sendTransaction` - Transaction sent
- `eth_getTransactionReceipt` - Transaction confirmed
- `Revert` - Transaction reverted with reason

### **C. Common Silent Failures**

| Issue | Symptom | Solution |
|-------|---------|----------|
| Gas limit too low | Transaction pending forever | Increase gas limit |
| Nonce mismatch | "nonce too low" error | Reset MetaMask account |
| Insufficient funds | "insufficient funds" error | Fund account with ETH |
| Contract not deployed | "code=CALL_EXCEPTION" | Deploy contracts first |

### **D. Wrap Calls in Try/Catch**

```javascript
const safeContractCall = async (contractMethod, ...args) => {
    try {
        console.log("📞 Calling:", contractMethod.name, "with args:", args);
        
        const tx = await contractMethod(...args);
        console.log("📤 TX sent:", tx.hash);
        
        const receipt = await tx.wait();
        console.log("✅ TX confirmed:", receipt.transactionHash);
        
        return { success: true, receipt };
    } catch (error) {
        console.error("❌ TX failed:", error);
        
        let errorMessage = "Transaction failed";
        
        if (error.reason) {
            errorMessage = error.reason;
        } else if (error.data?.message) {
            errorMessage = error.data.message;
        } else if (error.message) {
            errorMessage = error.message;
        }
        
        return { success: false, error: errorMessage };
    }
};

// Usage
const result = await safeContractCall(
    contracts.factory.auditClaim,
    claimId,
    reportHash
);

if (result.success) {
    alert("Audit successful!");
} else {
    alert(`Audit failed: ${result.error}`);
}
```

---

## 6️⃣ COMMON BUGS & FIXES

### **Bug #1: "Contract not loaded!"**

**Cause:** Contracts not deployed on current network

**Fix:**
1. Check network ID: `await provider.getNetwork()`
2. Deploy contracts: `truffle migrate --reset --network local`
3. Copy ABIs to frontend
4. Reconnect wallet

### **Bug #2: "Caller must be a project owner"**

**Cause:** Wrong account trying to submit claim

**Fix:**
1. Ensure MetaMask is on the correct account
2. Check project owner: `await contracts.data.getProject(projectId)`
3. Switch to project owner account

### **Bug #3: "Caller should be the auditor"**

**Cause:** 
- Not registered as auditor
- Bug in `onlyAuditor` modifier (only checks last auditor)

**Fix:**
1. Register auditor: `await contracts.factory.registerAuditor(auditorAddress)`
2. Fix modifier (see section 2B)
3. Ensure you're the last registered auditor (temporary workaround)

### **Bug #4: Frontend shows empty/stale data**

**Cause:** Metadata not saved after audit

**Fix:**
1. After `auditClaim()`, manually call `saveGreenNFTData()`
2. Or modify `_createNewGreenNFT()` to auto-save metadata

**Recommended Fix (Modify GreenNFTFactory.sol):**
```solidity
function _createNewGreenNFT(
    uint projectId, 
    uint claimId,
    uint co2Reductions,
    string memory auditedReport
) internal returns (bool) {
    // ... existing code ...
    
    GreenNFT greenNFT = new GreenNFT(_projectOwner, _projectName, projectSymbol, tokenURI);
    uint carbonCredits = co2Reductions;
    
    emit GreenNFTCreated(projectId, claimId, greenNFT, carbonCredits);
    carbonCreditToken.transfer(_projectOwner, carbonCredits);
    
    // ✅ ADD THIS: Auto-save metadata
    saveGreenNFTData(claimId, greenNFT, msg.sender, carbonCredits, auditedReport);
}
```

### **Bug #5: "Transaction underpriced"**

**Cause:** Gas price too low

**Fix:**
```javascript
const tx = await contracts.factory.auditClaim(claimId, reportHash, {
    gasLimit: 3000000,
    gasPrice: ethers.parseUnits('5', 'gwei')
});
```

---

## 7️⃣ TESTING CHECKLIST

### **Manual Testing Steps**

#### **Step 1: Setup**
- [ ] Start Ganache on port 8545
- [ ] Deploy contracts: `truffle migrate --reset --network local`
- [ ] Copy ABIs to frontend
- [ ] Start frontend: `npm run dev`
- [ ] Connect MetaMask to localhost:8545

#### **Step 2: Register Auditor**
```javascript
// In browser console
const factory = contracts.factory;
const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
const auditor = accounts[0];

const tx = await factory.registerAuditor(auditor);
await tx.wait();
console.log("✅ Auditor registered:", auditor);
```

#### **Step 3: Register Project**
- [ ] Go to Register page
- [ ] Fill in project details
- [ ] Submit form
- [ ] Check console for transaction hash
- [ ] Verify project saved: `await contracts.data.getProject(1)`

#### **Step 4: Submit Claim**
- [ ] Go to Claim page
- [ ] Enter project ID (1)
- [ ] Enter CO2 reductions (e.g., 5.5)
- [ ] Select date range
- [ ] Enter IPFS hash (e.g., "QmTest123")
- [ ] Submit form
- [ ] Check console for transaction hash
- [ ] Verify claim saved: `await contracts.data.getClaim(1)`

#### **Step 5: Audit Claim**
- [ ] Switch to auditor account in MetaMask
- [ ] Go to Audit page
- [ ] Enter claim ID (1)
- [ ] Enter audited report hash (e.g., "QmAudit456")
- [ ] Submit form
- [ ] Check console for events
- [ ] Verify NFT created (check GreenNFTCreated event)
- [ ] Verify tokens transferred (check project owner balance)

#### **Step 6: Verify State**
```javascript
// Check claim
const claim = await contracts.data.getClaim(1);
console.log("Claim:", claim);

// Check project
const project = await contracts.data.getProject(1);
console.log("Project:", project);

// Check metadata (if saved)
const metadata = await contracts.data.getGreenNFTMetadata(1);
console.log("Metadata:", metadata);

// Check token balance
const balance = await contracts.token.balanceOf(project.projectOwner);
console.log("Token balance:", ethers.formatEther(balance));
```

### **Automated Testing (Truffle Tests)**

Create `test/GreenNFTFactory.test.js`:

```javascript
const GreenNFTFactory = artifacts.require("GreenNFTFactory");
const GreenNFTData = artifacts.require("GreenNFTData");
const CarbonCreditToken = artifacts.require("CarbonCreditToken");

contract("GreenNFTFactory", accounts => {
    let factory, data, token;
    const owner = accounts[0];
    const projectOwner = accounts[1];
    const auditor = accounts[2];
    
    before(async () => {
        data = await GreenNFTData.deployed();
        token = await CarbonCreditToken.deployed();
        factory = await GreenNFTFactory.deployed();
    });
    
    it("should register an auditor", async () => {
        await factory.registerAuditor(auditor);
        const auditors = await data.getAuditors();
        assert.equal(auditors[0], auditor);
    });
    
    it("should register a project", async () => {
        await factory.registerProject("Solar Farm", 1000000, { from: projectOwner });
        const project = await data.getProject(1);
        assert.equal(project.projectOwner, projectOwner);
        assert.equal(project.projectName, "Solar Farm");
    });
    
    it("should submit a claim", async () => {
        const co2Reductions = web3.utils.toWei("5.5", "ether");
        const start = Math.floor(Date.now() / 1000);
        const end = start + 86400 * 365;
        
        await factory.claimCO2Reductions(1, co2Reductions, start, end, "QmTest", { from: projectOwner });
        
        const claim = await data.getClaim(1);
        assert.equal(claim.projectId.toString(), "1");
        assert.equal(claim.co2Reductions.toString(), co2Reductions);
    });
    
    it("should audit a claim", async () => {
        const result = await factory.auditClaim(1, "QmAudit", { from: auditor });
        
        // Check events
        assert.equal(result.logs[0].event, "ClaimAudited");
        assert.equal(result.logs[1].event, "GreenNFTCreated");
        
        // Check token balance
        const balance = await token.balanceOf(projectOwner);
        assert(balance.toString() !== "0");
    });
});
```

Run tests:
```bash
truffle test
```

---

## 🔁 HOW TO RE-SYNC FRONTEND AFTER AUDIT

### **Option 1: Event Listeners (Recommended)**

```javascript
// Add to Web3Context.jsx or create a useAuditEvents hook
useEffect(() => {
    if (!contracts.factory) return;
    
    const handleClaimAudited = (projectId, claimId, co2Reductions, referenceDocument) => {
        console.log("🎉 Claim audited!", { projectId, claimId });
        
        // Trigger UI refresh
        setRefreshKey(prev => prev + 1);
    };
    
    const handleNFTCreated = (projectId, claimId, greenNFT, carbonCredits) => {
        console.log("🎉 NFT created!", { greenNFT, carbonCredits });
        
        // Fetch and display NFT data
        fetchNFTData(greenNFT);
    };
    
    contracts.factory.on("ClaimAudited", handleClaimAudited);
    contracts.factory.on("GreenNFTCreated", handleNFTCreated);
    
    return () => {
        contracts.factory.removeAllListeners("ClaimAudited");
        contracts.factory.removeAllListeners("GreenNFTCreated");
    };
}, [contracts.factory]);
```

### **Option 2: Polling (Simple but less efficient)**

```javascript
// In Audit.jsx
const [claims, setClaims] = useState([]);

useEffect(() => {
    if (!contracts.data) return;
    
    const fetchClaims = async () => {
        try {
            // Fetch all claims (you'll need to add a getter function)
            const claimCount = await contracts.data.currentClaimId();
            const claimsData = [];
            
            for (let i = 1; i <= claimCount; i++) {
                const claim = await contracts.data.getClaim(i);
                claimsData.push({ id: i, ...claim });
            }
            
            setClaims(claimsData);
        } catch (error) {
            console.error("Error fetching claims:", error);
        }
    };
    
    fetchClaims();
    
    // Poll every 10 seconds
    const interval = setInterval(fetchClaims, 10000);
    
    return () => clearInterval(interval);
}, [contracts.data]);
```

### **Option 3: Manual Refresh Button**

```javascript
// In Audit.jsx
const [refreshKey, setRefreshKey] = useState(0);

const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
};

useEffect(() => {
    // Fetch data when refreshKey changes
    fetchClaimsData();
}, [refreshKey]);

return (
    <div>
        <button onClick={handleRefresh}>🔄 Refresh</button>
        {/* ... rest of UI ... */}
    </div>
);
```

---

## 🎯 SUMMARY

### **Critical Fixes Needed:**

1. **Fix `onlyAuditor` modifier** - Currently only checks last auditor
2. **Auto-save metadata after audit** - Add `saveGreenNFTData()` call in `_createNewGreenNFT()`
3. **Fix port mismatch** - Ensure all components use same port (8545 or 8546)
4. **Add event listeners** - Frontend should listen for `ClaimAudited` and `GreenNFTCreated` events
5. **Add error handling** - Wrap all contract calls in try/catch with detailed logging

### **Testing Priority:**

1. ✅ Register auditor
2. ✅ Register project
3. ✅ Submit claim
4. ✅ Audit claim
5. ✅ Verify NFT created
6. ✅ Verify tokens minted
7. ✅ Verify metadata saved
8. ✅ Frontend displays updated state

---

**Good luck with your debugging! 🚀**
