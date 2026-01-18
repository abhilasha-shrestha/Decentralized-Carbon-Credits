import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, UserPlus, Users, CheckCircle2 } from 'lucide-react';
import { useWeb3 } from '../context/Web3Context';
import { registerAuditor, getAllAuditors } from '../utils/auditorUtils';

const Admin = () => {
    const { account, contracts } = useWeb3();
    const [loading, setLoading] = useState(false);
    const [auditorAddress, setAuditorAddress] = useState('');
    const [auditors, setAuditors] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Fetch all auditors
    useEffect(() => {
        const fetchAuditors = async () => {
            if (!contracts.data) return;

            try {
                const auditorsList = await getAllAuditors(contracts);
                setAuditors(auditorsList);
            } catch (error) {
                console.error("Error fetching auditors:", error);
            }
        };

        fetchAuditors();
    }, [contracts.data]);

    const handleRegisterAuditor = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!contracts.factory) {
            setError("Contract not loaded! Please connect your wallet.");
            return;
        }

        try {
            setLoading(true);

            await registerAuditor(contracts, auditorAddress);

            setSuccess(`Successfully registered ${auditorAddress} as auditor!`);
            setAuditorAddress('');

            // Refresh auditors list
            const updatedAuditors = await getAllAuditors(contracts);
            setAuditors(updatedAuditors);

        } catch (error) {
            console.error("❌ Registration error:", error);
            setError(error.message || "Failed to register auditor");
        } finally {
            setLoading(false);
        }
    };

    const handleRegisterSelf = async () => {
        if (!account) {
            setError("Please connect your wallet first");
            return;
        }

        setAuditorAddress(account);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-12">
            <div className="text-center space-y-4">
                <h1 className="text-4xl font-bold font-outfit text-blue-400">Admin Panel</h1>
                <p className="text-slate-400">Manage auditors and system settings</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-8 border-blue-500/10"
                    >
                        <form onSubmit={handleRegisterAuditor} className="space-y-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-blue-500/20 rounded-xl">
                                    <UserPlus className="text-blue-400 w-6 h-6" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold">Register Auditor</h2>
                                    <p className="text-sm text-slate-500">Add a new authorized auditor</p>
                                </div>
                            </div>

                            {success && (
                                <div className="p-4 bg-emerald-950/30 border border-emerald-500/20 rounded-lg text-emerald-400 text-sm flex items-center gap-2">
                                    <CheckCircle2 size={16} />
                                    {success}
                                </div>
                            )}

                            {error && (
                                <div className="p-4 bg-red-950/30 border border-red-500/20 rounded-lg text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Auditor Address</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="0x..."
                                        className="input-field flex-1"
                                        value={auditorAddress}
                                        onChange={(e) => setAuditorAddress(e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={handleRegisterSelf}
                                        className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm transition-colors"
                                    >
                                        Use My Address
                                    </button>
                                </div>
                                <p className="text-xs text-slate-500">
                                    Enter the Ethereum address to register as an auditor
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary w-full py-4 text-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? "Registering..." : "Register Auditor"}
                            </button>
                        </form>
                    </motion.div>

                    <div className="glass-card p-6 bg-blue-950/10 border-blue-500/10">
                        <h3 className="font-bold flex items-center gap-2 mb-4 text-blue-400">
                            <Shield size={18} /> Important Notes
                        </h3>
                        <ul className="text-sm text-slate-400 space-y-2 leading-relaxed">
                            <li>• Only registered auditors can approve claims and issue NFTs</li>
                            <li>• Auditors have the authority to mint Carbon Credit Tokens</li>
                            <li>• Registration is permanent and cannot be revoked (in current version)</li>
                            <li>• Ensure you trust the address before registering as auditor</li>
                        </ul>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="glass-card p-6">
                        <h3 className="font-bold flex items-center gap-2 mb-4">
                            <Users size={18} /> Registered Auditors
                        </h3>
                        <div className="space-y-3">
                            {auditors.length > 0 ? (
                                auditors.map((auditor, index) => (
                                    <div
                                        key={index}
                                        className="p-3 rounded-lg bg-white/5 border border-white/5"
                                    >
                                        <div className="flex items-center gap-2 mb-1">
                                            <Shield size={14} className="text-emerald-400" />
                                            <span className="text-xs font-bold text-emerald-400">
                                                Auditor #{index + 1}
                                            </span>
                                        </div>
                                        <div className="font-mono text-xs text-slate-400 break-all">
                                            {auditor}
                                        </div>
                                        {auditor.toLowerCase() === account?.toLowerCase() && (
                                            <div className="mt-2 text-xs text-blue-400">
                                                (You)
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="text-sm text-slate-500 text-center py-4">
                                    No auditors registered yet
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="glass-card p-6 bg-slate-950/30">
                        <h3 className="font-bold mb-3 text-sm">Quick Actions</h3>
                        <div className="space-y-2">
                            <button
                                onClick={handleRegisterSelf}
                                className="w-full px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/20 rounded-lg text-sm transition-colors"
                            >
                                Register Myself
                            </button>
                            <button
                                onClick={() => {
                                    const fetchAuditors = async () => {
                                        const auditorsList = await getAllAuditors(contracts);
                                        setAuditors(auditorsList);
                                    };
                                    fetchAuditors();
                                }}
                                className="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm transition-colors"
                            >
                                Refresh List
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Admin;
