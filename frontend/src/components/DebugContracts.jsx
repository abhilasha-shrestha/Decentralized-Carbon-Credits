// src/components/DebugContracts.jsx - FIXED VERSION
import React, { useEffect } from 'react';
import { useWeb3 } from '../context/Web3Context';

const DebugContracts = () => {
    const { contracts, account, network } = useWeb3();
    
    useEffect(() => {
        console.log("=== 🔧 DEBUG CONTRACTS ===");
        console.log("Account:", account || "Not connected");
        console.log("Network:", network ? `Chain ID: ${network.chainId}` : "No network");
        console.log("Contracts status:");
        
        // Safe check for each contract
        console.log("- Factory:", contracts.factory ? `✅ ${contracts.factory.address}` : "❌ Not loaded");
        console.log("- Marketplace:", contracts.marketplace ? `✅ ${contracts.marketplace.address}` : "❌ Not loaded");
        console.log("- Data:", contracts.data ? `✅ ${contracts.data.address}` : "❌ Not loaded");
        console.log("- Token:", contracts.token ? `✅ ${contracts.token.address}` : "❌ Not loaded");
        
        // Test contract if loaded - SAFE TEST
        if (contracts.factory) {
            console.log("Testing factory contract...");
            // Try to call a method that exists, or just verify it's a contract
            try {
                // Check if it has address property (basic contract check)
                if (contracts.factory.address) {
                    console.log("✅ Factory contract verified (has address)");
                }
                // Try to call a common method - but don't crash if it doesn't exist
                if (typeof contracts.factory.owner === 'function') {
                    contracts.factory.owner()
                        .then(owner => console.log("Factory owner:", owner))
                        .catch(() => console.log("⚠️ Cannot call owner() method"));
                } else {
                    console.log("ℹ️ Factory contract loaded but no owner() method");
                }
            } catch (err) {
                console.log("⚠️ Factory test error:", err.message);
            }
        }
        
        console.log("=== 🔧 DEBUG END ===");
    }, [contracts, account, network]);
    
    // Check if contracts are actually loaded
    const allContractsLoaded = contracts.factory && contracts.marketplace && contracts.data && contracts.token;
    
    return (
        <div style={{
            position: 'fixed',
            bottom: '10px',
            right: '10px',
            background: allContractsLoaded ? '#10b98120' : '#ef444420',
            border: `1px solid ${allContractsLoaded ? '#10b981' : '#ef4444'}`,
            padding: '8px 12px',
            borderRadius: '8px',
            fontSize: '12px',
            color: allContractsLoaded ? '#10b981' : '#ef4444',
            zIndex: 9999,
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        }}>
            <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: allContractsLoaded ? '#10b981' : '#ef4444',
                animation: allContractsLoaded ? 'pulse 2s infinite' : 'none'
            }} />
            <span>
                {allContractsLoaded ? '✅ Contracts Loaded' : '⚠️ Contracts Missing'}
            </span>
        </div>
    );
};

export default DebugContracts;