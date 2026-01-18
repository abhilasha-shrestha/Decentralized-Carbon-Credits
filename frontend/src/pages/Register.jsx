import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Building2, CheckCircle2, Wallet } from 'lucide-react';
import api from '../services/api';

const Register = () => {
    // State
    const [activeTab, setActiveTab] = useState('project');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(null);
    const [error, setError] = useState(null);

    // Common Form Data
    const [walletAddress, setWalletAddress] = useState('');

    // Project Form
    const [projectName, setProjectName] = useState('');
    const [co2Emissions, setCo2Emissions] = useState('');

    // Register Project
    const registerProject = async (e) => {
        e.preventDefault();

        if (!walletAddress) {
            alert("Please enter a wallet address!");
            return;
        }

        try {
            setLoading(true);
            setError(null);
            setSuccess(null);

            console.log('Registering project:', { projectName, co2Emissions, walletAddress });

            const result = await api.registerProject(
                projectName,
                parseFloat(co2Emissions),
                walletAddress
            );

            if (result.success) {
                setSuccess(`Project registered successfully! Project ID: ${result.data.id}`);
                setProjectName('');
                setCo2Emissions('');
                console.log('Project registered:', result.data);
            } else {
                setError(result.error || "Registration failed");
            }
        } catch (error) {
            console.error('Registration error:', error);
            setError(error.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    // Register Auditor
    const registerAuditor = async (e) => {
        e.preventDefault();

        if (!walletAddress) {
            alert("Please enter a wallet address!");
            return;
        }

        try {
            setLoading(true);
            setError(null);
            setSuccess(null);

            console.log('Registering auditor:', walletAddress);

            const result = await api.registerAuditor(walletAddress);

            if (result.success) {
                setSuccess(`Auditor registered successfully! Auditor ID: ${result.data.id}`);
                setWalletAddress('');
                console.log('Auditor registered:', result.data);
            } else {
                setError(result.error || "Registration failed");
            }
        } catch (error) {
            console.error('Registration error:', error);
            setError(error.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-12">
            <div className="text-center space-y-4">
                <h1 className="text-4xl font-bold font-outfit">Registration Portal</h1>
                <p className="text-slate-400">Join the ecosystem as a project owner or an official auditor</p>
                <div className="inline-block p-2 px-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-400 text-sm">
                    ⚠️ Database Mode: No MetaMask required. Enter any ID as your address.
                </div>
            </div>

            <div className="flex justify-center gap-4 mb-8">
                <button
                    onClick={() => { setActiveTab('project'); setSuccess(null); setError(null); }}
                    className={`px-6 py-2 rounded-full font-medium transition-all ${activeTab === 'project' ? 'bg-eco-green-500 text-white' : 'bg-white/5 text-slate-400'}`}
                >
                    Project Owner
                </button>
                <button
                    onClick={() => { setActiveTab('auditor'); setSuccess(null); setError(null); }}
                    className={`px-6 py-2 rounded-full font-medium transition-all ${activeTab === 'auditor' ? 'bg-eco-green-500 text-white' : 'bg-white/5 text-slate-400'}`}
                >
                    Auditor
                </button>
            </div>

            <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: activeTab === 'project' ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card p-10 max-w-xl mx-auto border-eco-green-500/10"
            >
                {success && (
                    <div className="mb-6 p-4 bg-eco-green-500/10 border border-eco-green-500/50 rounded-xl flex items-center gap-3 text-eco-green-400">
                        <CheckCircle2 size={20} /> {success}
                    </div>
                )}

                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-xl flex items-center gap-3 text-red-400">
                        ⚠️ {error}
                    </div>
                )}

                {activeTab === 'project' ? (
                    <form onSubmit={registerProject} className="space-y-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-eco-green-500/20 rounded-xl">
                                <Building2 className="text-eco-green-400 w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">Register Project</h2>
                                <p className="text-sm text-slate-500">List your environmental initiative</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Your Wallet Address / ID</label>
                            <div className="relative">
                                <Wallet className="absolute left-3 top-3 text-slate-500" size={18} />
                                <input
                                    type="text"
                                    placeholder="e.g. user123 or 0x..."
                                    className="input-field w-full pl-10"
                                    value={walletAddress}
                                    onChange={(e) => setWalletAddress(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Project Name</label>
                            <input
                                type="text"
                                placeholder="e.g. Amazon Reforestation 2024"
                                className="input-field w-full"
                                value={projectName}
                                onChange={(e) => setProjectName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Estimated CO2 Reduction (Tons)</label>
                            <input
                                type="number"
                                placeholder="e.g. 50"
                                className="input-field w-full"
                                value={co2Emissions}
                                onChange={(e) => setCo2Emissions(e.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full py-4 mt-4">
                            {loading ? "Processing..." : "Register Project"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={registerAuditor} className="space-y-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-eco-green-500/20 rounded-xl">
                                <UserPlus className="text-eco-green-400 w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">Auditor Application</h2>
                                <p className="text-sm text-slate-500">Become a verifying authority</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Auditor Wallet Address / ID</label>
                            <div className="relative">
                                <Wallet className="absolute left-3 top-3 text-slate-500" size={18} />
                                <input
                                    type="text"
                                    placeholder="e.g. auditor1 or 0x..."
                                    className="input-field w-full pl-10"
                                    value={walletAddress}
                                    onChange={(e) => setWalletAddress(e.target.value)}
                                    required
                                />
                            </div>
                            <p className="text-xs text-slate-500">Note: Use this ID to approve claims later.</p>
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full py-4 mt-4">
                            {loading ? "Processing..." : "Register Auditor"}
                        </button>
                    </form>
                )}
            </motion.div>
        </div>
    );
};

export default Register;
