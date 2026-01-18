import React, { createContext, useContext, useState } from 'react';

// Create context
const Web3Context = createContext();

export const useWeb3 = () => useContext(Web3Context);

export const Web3Provider = ({ children }) => {
    // Mock state for Database Mode
    const [account, setAccount] = useState(null);
    const [loading, setLoading] = useState(false);

    // Empty contracts object to prevent crashes if accessed
    const contracts = {
        factory: null,
        marketplace: null,
        data: null,
        token: null
    };

    // Mock connect function
    const connectWallet = async () => {
        alert("Running in Database Mode. No wallet connection required.");
    };

    return (
        <Web3Context.Provider value={{
            account,
            provider: null,
            signer: null,
            network: null,
            loading,
            contracts,
            connectWallet
        }}>
            {children}
        </Web3Context.Provider>
    );
};

