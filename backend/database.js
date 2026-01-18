const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const crypto = require('crypto');

class Database {
    constructor() {
        this.db = new sqlite3.Database(path.join(__dirname, 'carbon_credits.db'), (err) => {
            if (err) {
                console.error('Error opening database:', err);
            } else {
                console.log('✅ Connected to SQLite database');
                this.initializeTables();
            }
        });
    }

    initializeTables() {
        // Projects table - stores registered projects
        this.db.run(`
            CREATE TABLE IF NOT EXISTS projects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_name TEXT NOT NULL,
                estimated_co2_reduction REAL NOT NULL,
                owner_address TEXT NOT NULL,
                registration_timestamp INTEGER NOT NULL,
                block_hash TEXT NOT NULL,
                previous_hash TEXT,
                status TEXT DEFAULT 'active'
            )
        `);

        // Auditors table - stores registered auditors
        this.db.run(`
            CREATE TABLE IF NOT EXISTS auditors (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                auditor_address TEXT UNIQUE NOT NULL,
                registration_timestamp INTEGER NOT NULL,
                block_hash TEXT NOT NULL,
                previous_hash TEXT,
                status TEXT DEFAULT 'active'
            )
        `);

        // Claims table - stores CO2 reduction claims
        this.db.run(`
            CREATE TABLE IF NOT EXISTS claims (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id INTEGER NOT NULL,
                co2_reductions REAL NOT NULL,
                start_of_period INTEGER NOT NULL,
                end_of_period INTEGER NOT NULL,
                reference_document TEXT NOT NULL,
                claimer_address TEXT NOT NULL,
                claim_timestamp INTEGER NOT NULL,
                block_hash TEXT NOT NULL,
                previous_hash TEXT,
                status TEXT DEFAULT 'pending',
                FOREIGN KEY (project_id) REFERENCES projects(id)
            )
        `);

        // Audits table - stores audit records
        this.db.run(`
            CREATE TABLE IF NOT EXISTS audits (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                claim_id INTEGER NOT NULL,
                auditor_address TEXT NOT NULL,
                audited_report_hash TEXT NOT NULL,
                audit_timestamp INTEGER NOT NULL,
                block_hash TEXT NOT NULL,
                previous_hash TEXT,
                nft_issued BOOLEAN DEFAULT 1,
                FOREIGN KEY (claim_id) REFERENCES claims(id)
            )
        `, (err) => {
            if (!err) {
                console.log('✅ Database tables initialized');
            }
        });
    }

    // Blockchain-like hash generation
    generateHash(data) {
        return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
    }

    // Get the last block hash from a table
    getLastHash(table, callback) {
        this.db.get(
            `SELECT block_hash FROM ${table} ORDER BY id DESC LIMIT 1`,
            (err, row) => {
                if (err) {
                    callback(err, null);
                } else {
                    callback(null, row ? row.block_hash : '0');
                }
            }
        );
    }

    // Register a new project
    registerProject(projectName, co2Reduction, ownerAddress, callback) {
        this.getLastHash('projects', (err, previousHash) => {
            if (err) return callback(err);

            const timestamp = Date.now();
            const blockData = {
                projectName,
                co2Reduction,
                ownerAddress,
                timestamp,
                previousHash
            };
            const blockHash = this.generateHash(blockData);

            this.db.run(
                `INSERT INTO projects (project_name, estimated_co2_reduction, owner_address, 
                 registration_timestamp, block_hash, previous_hash) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [projectName, co2Reduction, ownerAddress, timestamp, blockHash, previousHash],
                function (err) {
                    if (err) {
                        callback(err);
                    } else {
                        callback(null, {
                            id: this.lastID,
                            projectName,
                            co2Reduction,
                            ownerAddress,
                            timestamp,
                            blockHash
                        });
                    }
                }
            );
        });
    }

    // Register a new auditor
    registerAuditor(auditorAddress, callback) {
        this.getLastHash('auditors', (err, previousHash) => {
            if (err) return callback(err);

            const timestamp = Date.now();
            const blockData = {
                auditorAddress,
                timestamp,
                previousHash
            };
            const blockHash = this.generateHash(blockData);

            this.db.run(
                `INSERT INTO auditors (auditor_address, registration_timestamp, block_hash, previous_hash) 
                 VALUES (?, ?, ?, ?)`,
                [auditorAddress, timestamp, blockHash, previousHash],
                function (err) {
                    if (err) {
                        callback(err);
                    } else {
                        callback(null, {
                            id: this.lastID,
                            auditorAddress,
                            timestamp,
                            blockHash
                        });
                    }
                }
            );
        });
    }

    // Submit a CO2 reduction claim
    submitClaim(projectId, co2Reductions, startOfPeriod, endOfPeriod, referenceDocument, claimerAddress, callback) {
        // First verify the project exists
        this.db.get('SELECT * FROM projects WHERE id = ?', [projectId], (err, project) => {
            if (err) return callback(err);
            if (!project) return callback(new Error('Project not found'));

            this.getLastHash('claims', (err, previousHash) => {
                if (err) return callback(err);

                const timestamp = Date.now();
                const blockData = {
                    projectId,
                    co2Reductions,
                    startOfPeriod,
                    endOfPeriod,
                    referenceDocument,
                    claimerAddress,
                    timestamp,
                    previousHash
                };
                const blockHash = this.generateHash(blockData);

                this.db.run(
                    `INSERT INTO claims (project_id, co2_reductions, start_of_period, end_of_period, 
                     reference_document, claimer_address, claim_timestamp, block_hash, previous_hash, status) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
                    [projectId, co2Reductions, startOfPeriod, endOfPeriod, referenceDocument,
                        claimerAddress, timestamp, blockHash, previousHash],
                    function (err) {
                        if (err) {
                            callback(err);
                        } else {
                            callback(null, {
                                id: this.lastID,
                                projectId,
                                co2Reductions,
                                startOfPeriod,
                                endOfPeriod,
                                referenceDocument,
                                claimerAddress,
                                timestamp,
                                blockHash,
                                status: 'pending'
                            });
                        }
                    }
                );
            });
        });
    }

    // Audit a claim
    auditClaim(claimId, auditorAddress, auditedReportHash, callback) {
        // First verify the auditor is registered
        this.db.get('SELECT * FROM auditors WHERE auditor_address = ?', [auditorAddress], (err, auditor) => {
            if (err) return callback(err);
            if (!auditor) return callback(new Error('Auditor not registered'));

            // Verify the claim exists and is pending
            this.db.get('SELECT * FROM claims WHERE id = ?', [claimId], (err, claim) => {
                if (err) return callback(err);
                if (!claim) return callback(new Error('Claim not found'));
                if (claim.status !== 'pending') return callback(new Error('Claim already audited'));

                this.getLastHash('audits', (err, previousHash) => {
                    if (err) return callback(err);

                    const timestamp = Date.now();
                    const blockData = {
                        claimId,
                        auditorAddress,
                        auditedReportHash,
                        timestamp,
                        previousHash
                    };
                    const blockHash = this.generateHash(blockData);

                    const self = this; // Capture Database instance

                    // Insert audit record
                    this.db.run(
                        `INSERT INTO audits (claim_id, auditor_address, audited_report_hash, 
                         audit_timestamp, block_hash, previous_hash, nft_issued) 
                         VALUES (?, ?, ?, ?, ?, ?, 1)`,
                        [claimId, auditorAddress, auditedReportHash, timestamp, blockHash, previousHash],
                        function (err) {
                            if (err) {
                                callback(err);
                            } else {
                                const auditId = this.lastID; // Capture ID from RunResult

                                // Update claim status to audited using captured 'self'
                                self.db.run(
                                    'UPDATE claims SET status = ? WHERE id = ?',
                                    ['audited', claimId],
                                    (updateErr) => {
                                        if (updateErr) {
                                            callback(updateErr);
                                        } else {
                                            callback(null, {
                                                auditId: auditId,
                                                claimId,
                                                auditorAddress,
                                                auditedReportHash,
                                                timestamp,
                                                blockHash,
                                                nftIssued: true
                                            });
                                        }
                                    }
                                );
                            }
                        }
                    );
                });
            });
        });
    }

    // Get all projects
    getAllProjects(callback) {
        this.db.all('SELECT * FROM projects ORDER BY id DESC', callback);
    }

    // Get project by ID
    getProjectById(id, callback) {
        this.db.get('SELECT * FROM projects WHERE id = ?', [id], callback);
    }

    // Get all auditors
    getAllAuditors(callback) {
        this.db.all('SELECT * FROM auditors ORDER BY id DESC', callback);
    }

    // Check if address is an auditor
    isAuditor(address, callback) {
        this.db.get(
            'SELECT * FROM auditors WHERE auditor_address = ? AND status = ?',
            [address, 'active'],
            (err, row) => {
                callback(err, !!row);
            }
        );
    }

    // Get all claims
    getAllClaims(callback) {
        this.db.all(`
            SELECT c.*, p.project_name 
            FROM claims c 
            LEFT JOIN projects p ON c.project_id = p.id 
            ORDER BY c.id DESC
        `, callback);
    }

    // Get claim by ID
    getClaimById(id, callback) {
        this.db.get(`
            SELECT c.*, p.project_name, p.owner_address as project_owner
            FROM claims c 
            LEFT JOIN projects p ON c.project_id = p.id 
            WHERE c.id = ?
        `, [id], callback);
    }

    // Get pending claims
    getPendingClaims(callback) {
        this.db.all(`
            SELECT c.*, p.project_name 
            FROM claims c 
            LEFT JOIN projects p ON c.project_id = p.id 
            WHERE c.status = 'pending'
            ORDER BY c.id DESC
        `, callback);
    }

    // Get all audits
    getAllAudits(callback) {
        this.db.all(`
            SELECT a.*, c.project_id, c.co2_reductions, p.project_name
            FROM audits a
            LEFT JOIN claims c ON a.claim_id = c.id
            LEFT JOIN projects p ON c.project_id = p.id
            ORDER BY a.id DESC
        `, callback);
    }

    // Verify blockchain integrity
    verifyChainIntegrity(table, callback) {
        this.db.all(`SELECT * FROM ${table} ORDER BY id ASC`, (err, rows) => {
            if (err) return callback(err, false);

            for (let i = 1; i < rows.length; i++) {
                if (rows[i].previous_hash !== rows[i - 1].block_hash) {
                    return callback(null, false, `Integrity breach at ${table} record ${rows[i].id}`);
                }
            }
            callback(null, true, `${table} chain is valid`);
        });
    }

    close() {
        this.db.close();
    }
}

module.exports = Database;
