/**
 * Utility functions for managing auditors
 */

/**
 * Register an address as an auditor
 * @param {Object} contracts - Web3 contracts object from context
 * @param {string} auditorAddress - Address to register as auditor
 * @returns {Promise<Object>} Transaction receipt
 */
export const registerAuditor = async (contracts, auditorAddress) => {
    if (!contracts.factory) {
        throw new Error("Factory contract not loaded");
    }

    try {
        console.log("📝 Registering auditor:", auditorAddress);

        const tx = await contracts.factory.registerAuditor(auditorAddress);
        console.log("📤 Transaction sent:", tx.hash);

        const receipt = await tx.wait();
        console.log("✅ Auditor registered successfully!");

        return receipt;
    } catch (error) {
        console.error("❌ Error registering auditor:", error);
        throw error;
    }
};

/**
 * Check if an address is registered as an auditor
 * @param {Object} contracts - Web3 contracts object from context
 * @param {string} address - Address to check
 * @returns {Promise<boolean>} True if address is an auditor
 */
export const isAuditor = async (contracts, address) => {
    if (!contracts.data) {
        throw new Error("Data contract not loaded");
    }

    try {
        const auditors = await contracts.data.getAuditors();
        return auditors.some(
            auditor => auditor.toLowerCase() === address.toLowerCase()
        );
    } catch (error) {
        console.error("❌ Error checking auditor status:", error);
        throw error;
    }
};

/**
 * Get all registered auditors
 * @param {Object} contracts - Web3 contracts object from context
 * @returns {Promise<string[]>} Array of auditor addresses
 */
export const getAllAuditors = async (contracts) => {
    if (!contracts.data) {
        throw new Error("Data contract not loaded");
    }

    try {
        const auditors = await contracts.data.getAuditors();
        return auditors;
    } catch (error) {
        console.error("❌ Error fetching auditors:", error);
        throw error;
    }
};

/**
 * Register current connected account as auditor
 * @param {Object} contracts - Web3 contracts object from context
 * @param {string} account - Current connected account
 * @returns {Promise<Object>} Transaction receipt
 */
export const registerSelfAsAuditor = async (contracts, account) => {
    if (!account) {
        throw new Error("No account connected");
    }

    return registerAuditor(contracts, account);
};
