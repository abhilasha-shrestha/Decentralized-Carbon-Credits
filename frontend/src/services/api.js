/**
 * Carbon Credit Backend API Client
 * 
 * This service provides methods to interact with the backend API.
 * It can be used as an alternative to or alongside smart contract calls.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class CarbonCreditAPI {
    /**
     * Helper method to handle API responses
     */
    async handleResponse(response) {
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'API request failed');
        }
        return data;
    }

    // ==================== REGISTRATION ====================

    /**
     * Register a new project
     * @param {string} projectName - Name of the project
     * @param {number} co2Reduction - Estimated CO2 reduction in tons
     * @param {string} ownerAddress - Wallet address of the project owner
     * @returns {Promise<Object>} Response with project data
     */
    async registerProject(projectName, co2Reduction, ownerAddress) {
        const response = await fetch(`${API_BASE_URL}/register/project`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                projectName,
                co2Reduction,
                ownerAddress
            })
        });
        return this.handleResponse(response);
    }

    /**
     * Register a new auditor
     * @param {string} auditorAddress - Wallet address of the auditor
     * @returns {Promise<Object>} Response with auditor data
     */
    async registerAuditor(auditorAddress) {
        const response = await fetch(`${API_BASE_URL}/register/auditor`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ auditorAddress })
        });
        return this.handleResponse(response);
    }

    // ==================== CLAIMS ====================

    /**
     * Submit a CO2 reduction claim
     * @param {number} projectId - ID of the project
     * @param {number} co2Reductions - Actual CO2 reduced in tons
     * @param {number} startOfPeriod - Start timestamp (milliseconds)
     * @param {number} endOfPeriod - End timestamp (milliseconds)
     * @param {string} referenceDocument - IPFS hash or URL
     * @param {string} claimerAddress - Wallet address of the claimer
     * @returns {Promise<Object>} Response with claim data
     */
    async submitClaim(projectId, co2Reductions, startOfPeriod, endOfPeriod, referenceDocument, claimerAddress) {
        const response = await fetch(`${API_BASE_URL}/claim`, {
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
        return this.handleResponse(response);
    }

    /**
     * Get all claims
     * @returns {Promise<Object>} Response with array of claims
     */
    async getAllClaims() {
        const response = await fetch(`${API_BASE_URL}/claims`);
        return this.handleResponse(response);
    }

    /**
     * Get pending claims
     * @returns {Promise<Object>} Response with array of pending claims
     */
    async getPendingClaims() {
        const response = await fetch(`${API_BASE_URL}/claims/pending`);
        return this.handleResponse(response);
    }

    /**
     * Get claim by ID
     * @param {number} id - Claim ID
     * @returns {Promise<Object>} Response with claim data
     */
    async getClaimById(id) {
        const response = await fetch(`${API_BASE_URL}/claims/${id}`);
        return this.handleResponse(response);
    }

    // ==================== AUDITS ====================

    /**
     * Audit a claim
     * @param {number} claimId - ID of the claim to audit
     * @param {string} auditorAddress - Wallet address of the auditor
     * @param {string} auditedReportHash - IPFS hash of the audit report
     * @returns {Promise<Object>} Response with audit data
     */
    async auditClaim(claimId, auditorAddress, auditedReportHash) {
        const response = await fetch(`${API_BASE_URL}/audit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                claimId,
                auditorAddress,
                auditedReportHash
            })
        });
        return this.handleResponse(response);
    }

    /**
     * Get all audits
     * @returns {Promise<Object>} Response with array of audits
     */
    async getAllAudits() {
        const response = await fetch(`${API_BASE_URL}/audits`);
        return this.handleResponse(response);
    }

    // ==================== PROJECTS ====================

    /**
     * Get all projects
     * @returns {Promise<Object>} Response with array of projects
     */
    async getAllProjects() {
        const response = await fetch(`${API_BASE_URL}/projects`);
        return this.handleResponse(response);
    }

    /**
     * Get project by ID
     * @param {number} id - Project ID
     * @returns {Promise<Object>} Response with project data
     */
    async getProjectById(id) {
        const response = await fetch(`${API_BASE_URL}/projects/${id}`);
        return this.handleResponse(response);
    }

    // ==================== AUDITORS ====================

    /**
     * Get all auditors
     * @returns {Promise<Object>} Response with array of auditors
     */
    async getAllAuditors() {
        const response = await fetch(`${API_BASE_URL}/auditors`);
        return this.handleResponse(response);
    }

    /**
     * Check if an address is a registered auditor
     * @param {string} address - Wallet address to check
     * @returns {Promise<boolean>} True if address is an auditor
     */
    async isAuditor(address) {
        const response = await fetch(`${API_BASE_URL}/auditors/check/${address}`);
        const data = await this.handleResponse(response);
        return data.isAuditor;
    }

    // ==================== VERIFICATION ====================

    /**
     * Verify blockchain integrity for a table
     * @param {string} table - Table name (projects, auditors, claims, audits)
     * @returns {Promise<Object>} Response with verification result
     */
    async verifyChain(table) {
        const response = await fetch(`${API_BASE_URL}/verify/${table}`);
        return this.handleResponse(response);
    }

    /**
     * Verify all chains
     * @returns {Promise<Object>} Object with verification results for all tables
     */
    async verifyAllChains() {
        const tables = ['projects', 'auditors', 'claims', 'audits'];
        const results = {};

        for (const table of tables) {
            try {
                results[table] = await this.verifyChain(table);
            } catch (error) {
                results[table] = { success: false, error: error.message };
            }
        }

        return results;
    }

    // ==================== HEALTH ====================

    /**
     * Check API health
     * @returns {Promise<Object>} Health status
     */
    async healthCheck() {
        const response = await fetch(`${API_BASE_URL}/health`);
        return this.handleResponse(response);
    }
}

// Export a singleton instance
export default new CarbonCreditAPI();
