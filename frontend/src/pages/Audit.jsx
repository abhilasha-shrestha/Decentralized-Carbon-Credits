import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, Search, ShieldAlert, CheckCircle, AlertCircle, Wallet } from 'lucide-react';
import api from '../services/api';

const Audit = () => {
    // State
    const [loading, setLoading] = useState(false);
    const [currentAuditor, setCurrentAuditor] = useState(''); // Manual login
    const [claimId, setClaimId] = useState('');
    const [reportHash, setReportHash] = useState('');
    const [claims, setClaims] = useState([]);
    const [claimData, setClaimData] = useState(null);
    const [isAuditor, setIsAuditor] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Check if current address is an auditor
    const checkAuditorStatus = async () => {
        if (!currentAuditor) {
            setIsAuditor(false);
            return;
        }

        try {
            console.log("Checking auditor status for:", currentAuditor);
            const isRegistered = await api.isAuditor(currentAuditor);
            setIsAuditor(isRegistered);
            if (isRegistered) {
                console.log("✅ User is a registered auditor");
            } else {
                console.log("❌ User is NOT a registered auditor");
            }
        } catch (error) {
            console.error("Error checking auditor status:", error);
            setIsAuditor(false);
        }
    };

    // Effect to check status when input changes (debounced effectively by user action)
    // We'll just check on blur or button click to avoid too many requests

    // Fetch claim data when claimId changes
    useEffect(() => {
        const fetchClaimData = async () => {
            if (!claimId) {
                setClaimData(null);
                return;
            }

            try {
                const result = await api.getClaimById(parseInt(claimId));

                if (result.success && result.data) {
                    const claim = result.data;
                    setClaimData({
                        projectId: claim.project_id.toString(),
                        projectName: claim.project_name || "Unknown Project",
                        projectOwner: claim.project_owner || "Unknown Owner",
                        co2Reductions: claim.co2_reductions,
                        startOfPeriod: new Date(claim.start_of_period).toLocaleDateString(),
                        endOfPeriod: new Date(claim.end_of_period).toLocaleDateString(),
                        referenceDocument: claim.reference_document,
                        status: claim.status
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

        // Debounce slightly
        const timeoutId = setTimeout(() => {
            if (claimId) fetchClaimData();
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [claimId]);

    // Fetch recent claims
    const fetchRecentClaims = async () => {
        try {
            // First try to get pending claims, then all claims if needed
            const result = await api.getPendingClaims();

            if (result.success) {
                const pendingClaims = result.data.map(claim => ({
                    id: claim.id,
                    projectId: claim.project_id,
                    co2Reductions: claim.co2_reductions,
                    projectName: claim.project_name
                }));
                setClaims(pendingClaims);
            }
        } catch (error) {
            console.error("Error fetching claims:", error);
        }
    };

    useEffect(() => {
        fetchRecentClaims();
        // Refresh every 30 seconds
        const interval = setInterval(fetchRecentClaims, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleAudit = async (e) => {
        e.preventDefault();

        if (!currentAuditor) {
            alert("Please enter your Auditor ID!");
            return;
        }

        if (!isAuditor) {
            alert("You are not registered as an auditor! Please register first.");
            return;
        }

        try {
            setLoading(true);
            setError('');
            setSuccess('');

            console.log("📤 Submitting audit for claim:", claimId);

            const result = await api.auditClaim(
                parseInt(claimId),
                currentAuditor,
                reportHash
            );

            if (result.success) {
                setSuccess(`Claim audited and NFT issued successfully! Audit ID: ${result.data.auditId}`);
                setClaimId('');
                setReportHash('');
                setClaimData(null);
                fetchRecentClaims(); // Refresh list
            } else {
                setError(result.error);
                alert("Audit failed: " + result.error);
            }

        } catch (error) {
            console.error("❌ Audit error:", error);
            setError(error.message);
            alert("Audit failed: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-12">
            <div className="text-center space-y-4">
                <h1 className="text-4xl font-bold font-outfit text-emerald-400">Verification & Audit</h1>
                <p className="text-slate-400">Review pending claims and issue Green NFTs</p>

                {/* Auditor Login Section */}
                <div className="max-w-md mx-auto mt-4 p-4 bg-emerald-950/30 border border-emerald-500/20 rounded-xl">
                    <label className="block text-sm font-medium text-slate-300 mb-2 text-left">Auditor Login (Wallet ID)</label>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Wallet className="absolute left-3 top-3 text-slate-500" size={18} />
                            <input
                                type="text"
                                placeholder="Enter your registered Auditor ID"
                                className="input-field w-full pl-10 py-2 text-sm"
                                value={currentAuditor}
                                onChange={(e) => setCurrentAuditor(e.target.value)}
                                onBlur={checkAuditorStatus}
                            />
                        </div>
                        <button
                            type="button"
                            onClick={checkAuditorStatus}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                        >
                            Verify
                        </button>
                    </div>

                    <div className={`mt-2 flex items-center gap-2 text-sm ${isAuditor ? 'text-emerald-400' : currentAuditor ? 'text-red-400' : 'text-slate-500'}`}>
                        {isAuditor ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                        {isAuditor ? 'Verified Auditor' : currentAuditor ? 'Not a Registered Auditor' : 'Please enter ID'}
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    <div className="glass-card p-8 border-eco-green-500/10">
                        <form onSubmit={handleAudit} className="space-y-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-emerald-500/20 rounded-xl">
                                    <BadgeCheck className="text-emerald-400 w-6 h-6" />
                                </div>
                                <h2 className="text-xl font-bold">Audit Action</h2>
                            </div>

                            {success && (
                                <div className="p-4 bg-emerald-500/10 border border-emerald-500/50 rounded-xl flex items-center gap-3 text-emerald-400">
                                    <CheckCircle size={20} /> {success}
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Claim ID to Audit</label>
                                <input
                                    type="number"
                                    placeholder="Enter Claim ID"
                                    className="input-field w-full text-lg"
                                    value={claimId}
                                    onChange={(e) => setClaimId(e.target.value)}
                                    required
                                />
                            </div>

                            {claimData && (
                                <div className="p-4 bg-emerald-950/30 border border-emerald-500/20 rounded-lg space-y-2 text-sm">
                                    <h3 className="font-bold text-emerald-400 flex justify-between">
                                        Claim Details
                                        <span className={`px-2 py-0.5 rounded text-xs ${claimData.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                                            {claimData.status.toUpperCase()}
                                        </span>
                                    </h3>
                                    <div className="grid grid-cols-2 gap-2 text-slate-300">
                                        <span>Project:</span>
                                        <span className="font-mono text-right">{claimData.projectName}</span>
                                        <span>CO₂ Reduced:</span>
                                        <span className="font-mono text-right">{claimData.co2Reductions} tons</span>
                                        <span>Period:</span>
                                        <span className="font-mono text-right">{claimData.startOfPeriod} - {claimData.endOfPeriod}</span>
                                        <span>Document:</span>
                                        <span className="font-mono text-xs truncate text-right">{claimData.referenceDocument}</span>
                                    </div>
                                    {claimData.status !== 'pending' && (
                                        <div className="mt-2 text-center text-yellow-500 text-xs bg-yellow-950/30 p-2 rounded">
                                            ⚠️ This claim has already been processed
                                        </div>
                                    )}
                                </div>
                            )}

                            {error && (
                                <div className="p-4 bg-red-950/30 border border-red-500/20 rounded-lg text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Audited Report (IPFS Hash)</label>
                                <input
                                    type="text"
                                    placeholder="Qm..."
                                    className="input-field w-full"
                                    value={reportHash}
                                    onChange={(e) => setReportHash(e.target.value)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !isAuditor || !claimData || claimData.status !== 'pending'}
                                className="btn-primary w-full py-4 text-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? "Verifying..." : "Approve & Issue NFT"}
                            </button>
                        </form>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="glass-card p-6 bg-emerald-950/20 border-emerald-500/10">
                        <h3 className="font-bold flex items-center gap-2 mb-4 text-emerald-400">
                            <ShieldAlert size={18} /> Auditor Status
                        </h3>
                        <p className="text-sm text-slate-400 leading-relaxed">
                            Only authorized addresses can sign off on claims.
                            If you are testing, register an auditor ID in the Registration Portal first.
                        </p>
                    </div>

                    <div className="glass-card p-6">
                        <h3 className="font-bold flex items-center gap-2 mb-4">
                            <Search size={18} /> Pending Claims
                        </h3>
                        <div className="space-y-3">
                            {claims.length > 0 ? (
                                claims.map((claim) => (
                                    <div
                                        key={claim.id}
                                        className="p-3 rounded-lg bg-white/5 border border-white/5 text-xs cursor-pointer hover:bg-white/10 transition-colors"
                                        onClick={() => setClaimId(claim.id.toString())}
                                    >
                                        <div className="flex justify-between items-center">
                                            <span>Claim #{claim.id}</span>
                                            <span className="text-eco-green-400">{claim.co2Reductions} tons</span>
                                        </div>
                                        <div className="text-slate-500 mt-1">{claim.projectName || `Project #${claim.projectId}`}</div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-sm text-slate-500 text-center py-4">
                                    No pending claims found
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Audit;

