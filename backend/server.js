const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const Database = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Initialize database
const db = new Database();

// Logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// ==================== REGISTRATION ENDPOINTS ====================

// Register a new project
app.post('/api/register/project', (req, res) => {
    const { projectName, co2Reduction, ownerAddress } = req.body;

    if (!projectName || !co2Reduction || !ownerAddress) {
        return res.status(400).json({
            success: false,
            error: 'Missing required fields: projectName, co2Reduction, ownerAddress'
        });
    }

    db.registerProject(projectName, parseFloat(co2Reduction), ownerAddress, (err, result) => {
        if (err) {
            console.error('Error registering project:', err);
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({
            success: true,
            message: 'Project registered successfully',
            data: result
        });
    });
});

// Register a new auditor
app.post('/api/register/auditor', (req, res) => {
    const { auditorAddress } = req.body;

    if (!auditorAddress) {
        return res.status(400).json({
            success: false,
            error: 'Missing required field: auditorAddress'
        });
    }

    db.registerAuditor(auditorAddress, (err, result) => {
        if (err) {
            console.error('Error registering auditor:', err);
            if (err.message.includes('UNIQUE constraint')) {
                return res.status(400).json({
                    success: false,
                    error: 'Auditor already registered'
                });
            }
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({
            success: true,
            message: 'Auditor registered successfully',
            data: result
        });
    });
});

// ==================== CLAIM ENDPOINTS ====================

// Submit a CO2 reduction claim
app.post('/api/claim', (req, res) => {
    const { projectId, co2Reductions, startOfPeriod, endOfPeriod, referenceDocument, claimerAddress } = req.body;

    if (!projectId || !co2Reductions || !startOfPeriod || !endOfPeriod || !referenceDocument || !claimerAddress) {
        return res.status(400).json({
            success: false,
            error: 'Missing required fields'
        });
    }

    db.submitClaim(
        parseInt(projectId),
        parseFloat(co2Reductions),
        parseInt(startOfPeriod),
        parseInt(endOfPeriod),
        referenceDocument,
        claimerAddress,
        (err, result) => {
            if (err) {
                console.error('Error submitting claim:', err);
                return res.status(500).json({ success: false, error: err.message });
            }
            res.json({
                success: true,
                message: 'Claim submitted successfully',
                data: result
            });
        }
    );
});

// Get all claims
app.get('/api/claims', (req, res) => {
    db.getAllClaims((err, claims) => {
        if (err) {
            console.error('Error fetching claims:', err);
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true, data: claims });
    });
});

// Get pending claims
app.get('/api/claims/pending', (req, res) => {
    db.getPendingClaims((err, claims) => {
        if (err) {
            console.error('Error fetching pending claims:', err);
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true, data: claims });
    });
});

// Get claim by ID
app.get('/api/claims/:id', (req, res) => {
    const claimId = parseInt(req.params.id);

    db.getClaimById(claimId, (err, claim) => {
        if (err) {
            console.error('Error fetching claim:', err);
            return res.status(500).json({ success: false, error: err.message });
        }
        if (!claim) {
            return res.status(404).json({ success: false, error: 'Claim not found' });
        }
        res.json({ success: true, data: claim });
    });
});

// ==================== AUDIT ENDPOINTS ====================

// Audit a claim
app.post('/api/audit', (req, res) => {
    const { claimId, auditorAddress, auditedReportHash } = req.body;

    if (!claimId || !auditorAddress || !auditedReportHash) {
        return res.status(400).json({
            success: false,
            error: 'Missing required fields: claimId, auditorAddress, auditedReportHash'
        });
    }

    db.auditClaim(parseInt(claimId), auditorAddress, auditedReportHash, (err, result) => {
        if (err) {
            console.error('Error auditing claim:', err);
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({
            success: true,
            message: 'Claim audited successfully and NFT issued',
            data: result
        });
    });
});

// Get all audits
app.get('/api/audits', (req, res) => {
    db.getAllAudits((err, audits) => {
        if (err) {
            console.error('Error fetching audits:', err);
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true, data: audits });
    });
});

// ==================== PROJECT ENDPOINTS ====================

// Get all projects
app.get('/api/projects', (req, res) => {
    db.getAllProjects((err, projects) => {
        if (err) {
            console.error('Error fetching projects:', err);
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true, data: projects });
    });
});

// Get project by ID
app.get('/api/projects/:id', (req, res) => {
    const projectId = parseInt(req.params.id);

    db.getProjectById(projectId, (err, project) => {
        if (err) {
            console.error('Error fetching project:', err);
            return res.status(500).json({ success: false, error: err.message });
        }
        if (!project) {
            return res.status(404).json({ success: false, error: 'Project not found' });
        }
        res.json({ success: true, data: project });
    });
});

// ==================== AUDITOR ENDPOINTS ====================

// Get all auditors
app.get('/api/auditors', (req, res) => {
    db.getAllAuditors((err, auditors) => {
        if (err) {
            console.error('Error fetching auditors:', err);
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true, data: auditors });
    });
});

// Check if an address is an auditor
app.get('/api/auditors/check/:address', (req, res) => {
    const address = req.params.address;

    db.isAuditor(address, (err, isAuditor) => {
        if (err) {
            console.error('Error checking auditor status:', err);
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true, isAuditor });
    });
});

// ==================== BLOCKCHAIN VERIFICATION ====================

// Verify blockchain integrity
app.get('/api/verify/:table', (req, res) => {
    const table = req.params.table;
    const validTables = ['projects', 'auditors', 'claims', 'audits'];

    if (!validTables.includes(table)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid table. Valid tables: projects, auditors, claims, audits'
        });
    }

    db.verifyChainIntegrity(table, (err, isValid, message) => {
        if (err) {
            console.error('Error verifying chain:', err);
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({
            success: true,
            isValid,
            message,
            table
        });
    });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Carbon Credit Backend is running',
        timestamp: new Date().toISOString()
    });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Carbon Credit Marketplace Backend API',
        version: '1.0.0',
        endpoints: {
            registration: {
                'POST /api/register/project': 'Register a new project',
                'POST /api/register/auditor': 'Register a new auditor'
            },
            claims: {
                'POST /api/claim': 'Submit a CO2 reduction claim',
                'GET /api/claims': 'Get all claims',
                'GET /api/claims/pending': 'Get pending claims',
                'GET /api/claims/:id': 'Get claim by ID'
            },
            audits: {
                'POST /api/audit': 'Audit a claim',
                'GET /api/audits': 'Get all audits'
            },
            projects: {
                'GET /api/projects': 'Get all projects',
                'GET /api/projects/:id': 'Get project by ID'
            },
            auditors: {
                'GET /api/auditors': 'Get all auditors',
                'GET /api/auditors/check/:address': 'Check if address is an auditor'
            },
            verification: {
                'GET /api/verify/:table': 'Verify blockchain integrity (projects|auditors|claims|audits)'
            }
        }
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: err.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Carbon Credit Backend Server running on port ${PORT}`);
    console.log(`📡 API available at http://localhost:${PORT}`);
    console.log(`🔗 Blockchain-like data integrity enabled\n`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    db.close();
    process.exit(0);
});
