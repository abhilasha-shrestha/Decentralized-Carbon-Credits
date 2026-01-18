# Frontend Integration Guide

This guide explains how to integrate the backend API with your existing frontend.

## Backend Server

The backend is now running on `http://localhost:5000`

## Integration Steps

### Option 1: Replace Smart Contract Calls (Recommended for Testing)

You can modify your frontend to use the backend API instead of smart contract calls. This is useful for testing the UI without deploying smart contracts.

### Option 2: Hybrid Approach

Use both the backend and smart contracts:
- Backend stores data for quick retrieval and analytics
- Smart contracts handle the actual blockchain transactions
- Backend acts as a cache/indexer

## API Client Example

Create a new file `frontend/src/services/api.js`:

\`\`\`javascript
const API_BASE_URL = 'http://localhost:5000/api';

class CarbonCreditAPI {
    // Register Project
    async registerProject(projectName, co2Reduction, ownerAddress) {
        const response = await fetch(\`\${API_BASE_URL}/register/project\`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                projectName,
                co2Reduction,
                ownerAddress
            })
        });
        return response.json();
    }

    // Register Auditor
    async registerAuditor(auditorAddress) {
        const response = await fetch(\`\${API_BASE_URL}/register/auditor\`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ auditorAddress })
        });
        return response.json();
    }

    // Submit Claim
    async submitClaim(projectId, co2Reductions, startOfPeriod, endOfPeriod, referenceDocument, claimerAddress) {
        const response = await fetch(\`\${API_BASE_URL}/claim\`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                projectId,
                co2Reductions,
                startOfPeriod,
                endOfPeriod,
                referenceDocument,
                claimerAddress
            })
        });
        return response.json();
    }

    // Audit Claim
    async auditClaim(claimId, auditorAddress, auditedReportHash) {
        const response = await fetch(\`\${API_BASE_URL}/audit\`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                claimId,
                auditorAddress,
                auditedReportHash
            })
        });
        return response.json();
    }

    // Get All Projects
    async getAllProjects() {
        const response = await fetch(\`\${API_BASE_URL}/projects\`);
        return response.json();
    }

    // Get Project by ID
    async getProjectById(id) {
        const response = await fetch(\`\${API_BASE_URL}/projects/\${id}\`);
        return response.json();
    }

    // Get All Claims
    async getAllClaims() {
        const response = await fetch(\`\${API_BASE_URL}/claims\`);
        return response.json();
    }

    // Get Pending Claims
    async getPendingClaims() {
        const response = await fetch(\`\${API_BASE_URL}/claims/pending\`);
        return response.json();
    }

    // Get Claim by ID
    async getClaimById(id) {
        const response = await fetch(\`\${API_BASE_URL}/claims/\${id}\`);
        return response.json();
    }

    // Get All Audits
    async getAllAudits() {
        const response = await fetch(\`\${API_BASE_URL}/audits\`);
        return response.json();
    }

    // Get All Auditors
    async getAllAuditors() {
        const response = await fetch(\`\${API_BASE_URL}/auditors\`);
        return response.json();
    }

    // Check if Address is Auditor
    async isAuditor(address) {
        const response = await fetch(\`\${API_BASE_URL}/auditors/check/\${address}\`);
        const data = await response.json();
        return data.isAuditor;
    }

    // Verify Blockchain Integrity
    async verifyChain(table) {
        const response = await fetch(\`\${API_BASE_URL}/verify/\${table}\`);
        return response.json();
    }
}

export default new CarbonCreditAPI();
\`\`\`

## Modified Register.jsx Example

Here's how to modify your Register component to use the backend:

\`\`\`javascript
import api from '../services/api';

const registerProject = async (e) => {
    e.preventDefault();
    try {
        setLoading(true);
        
        // Call backend API
        const result = await api.registerProject(
            projectName,
            parseFloat(co2Emissions),
            account // from Web3Context
        );
        
        if (result.success) {
            setSuccess("Project registered successfully!");
            setProjectName('');
            setCo2Emissions('');
            console.log('Project ID:', result.data.id);
        } else {
            alert("Registration failed: " + result.error);
        }
    } catch (error) {
        console.error(error);
        alert("Registration failed");
    } finally {
        setLoading(false);
    }
};
\`\`\`

## Modified Claim.jsx Example

\`\`\`javascript
import api from '../services/api';

const submitClaim = async (e) => {
    e.preventDefault();
    try {
        setLoading(true);
        
        const startTimestamp = new Date(formData.startOfPeriod).getTime();
        const endTimestamp = new Date(formData.endOfPeriod).getTime();

        const result = await api.submitClaim(
            parseInt(formData.projectId),
            parseFloat(formData.co2Reductions),
            startTimestamp,
            endTimestamp,
            formData.referenceDocument,
            account // from Web3Context
        );
        
        if (result.success) {
            alert("Claim submitted successfully!");
            console.log('Claim ID:', result.data.id);
        } else {
            alert("Claim submission failed: " + result.error);
        }
    } catch (error) {
        console.error(error);
        alert("Claim submission failed");
    } finally {
        setLoading(false);
    }
};
\`\`\`

## Modified Audit.jsx Example

\`\`\`javascript
import api from '../services/api';

// Check auditor status
useEffect(() => {
    const checkAuditorStatus = async () => {
        if (!account) return;
        
        try {
            const isAuditorStatus = await api.isAuditor(account);
            setIsAuditor(isAuditorStatus);
        } catch (error) {
            console.error("Error checking auditor status:", error);
        }
    };

    checkAuditorStatus();
}, [account]);

// Fetch claim data
useEffect(() => {
    const fetchClaimData = async () => {
        if (!claimId) {
            setClaimData(null);
            return;
        }

        try {
            const result = await api.getClaimById(claimId);
            
            if (result.success) {
                setClaimData({
                    projectId: result.data.project_id,
                    projectName: result.data.project_name,
                    projectOwner: result.data.project_owner,
                    co2Reductions: result.data.co2_reductions,
                    startOfPeriod: new Date(result.data.start_of_period).toLocaleDateString(),
                    endOfPeriod: new Date(result.data.end_of_period).toLocaleDateString(),
                    referenceDocument: result.data.reference_document
                });
                setError('');
            } else {
                setClaimData(null);
                setError('Claim not found');
            }
        } catch (error) {
            console.error("Error fetching claim:", error);
            setClaimData(null);
            setError('Claim not found');
        }
    };

    fetchClaimData();
}, [claimId]);

// Handle audit
const handleAudit = async (e) => {
    e.preventDefault();

    if (!isAuditor) {
        alert("You are not registered as an auditor!");
        return;
    }

    try {
        setLoading(true);
        setError('');

        const result = await api.auditClaim(
            parseInt(claimId),
            account,
            reportHash
        );

        if (result.success) {
            alert("Claim audited and NFT issued successfully!");
            setClaimId('');
            setReportHash('');
            setClaimData(null);
        } else {
            alert("Audit failed: " + result.error);
            setError(result.error);
        }
    } catch (error) {
        console.error("Audit error:", error);
        alert("Audit failed");
        setError(error.message);
    } finally {
        setLoading(false);
    }
};
\`\`\`

## CORS Configuration

The backend already has CORS enabled, so you can make requests from your frontend running on a different port (e.g., `http://localhost:3000` or `http://localhost:5173`).

## Testing the Integration

1. **Start the backend**:
   \`\`\`bash
   cd backend
   npm start
   \`\`\`

2. **Start the frontend**:
   \`\`\`bash
   cd frontend
   npm run dev
   \`\`\`

3. **Test the flow**:
   - Register a project on the Register page
   - Submit a claim on the Claim page
   - Register an auditor on the Register page
   - Audit the claim on the Audit page

## Hybrid Approach (Backend + Smart Contracts)

If you want to use both:

\`\`\`javascript
const registerProject = async (e) => {
    e.preventDefault();
    try {
        setLoading(true);
        
        // 1. Register on blockchain
        const emissionsWei = ethers.parseEther(co2Emissions);
        const tx = await contracts.factory.registerProject(projectName, emissionsWei);
        await tx.wait();
        
        // 2. Also store in backend for quick access
        await api.registerProject(projectName, parseFloat(co2Emissions), account);
        
        setSuccess("Project registered successfully!");
    } catch (error) {
        console.error(error);
        alert("Registration failed");
    } finally {
        setLoading(false);
    }
};
\`\`\`

## Environment Variables

Create a `.env` file in your frontend:

\`\`\`
VITE_API_BASE_URL=http://localhost:5000/api
\`\`\`

Then use it in your API client:

\`\`\`javascript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
\`\`\`

## Next Steps

1. Create the `api.js` service file
2. Update your components to use the API
3. Test each page (Register, Claim, Audit)
4. Verify data is being stored in the database
5. Check blockchain integrity using `/api/verify/:table` endpoints

## Troubleshooting

- **CORS errors**: Make sure the backend is running on port 5000
- **Connection refused**: Check if the backend server is running
- **404 errors**: Verify the API endpoint URLs
- **Data not showing**: Check the browser console for errors

## Database Inspection

You can inspect the SQLite database using:
- DB Browser for SQLite (GUI tool)
- SQLite CLI: \`sqlite3 backend/carbon_credits.db\`
- VS Code SQLite extension

Example queries:
\`\`\`sql
SELECT * FROM projects;
SELECT * FROM claims;
SELECT * FROM audits;
SELECT * FROM auditors;
\`\`\`
