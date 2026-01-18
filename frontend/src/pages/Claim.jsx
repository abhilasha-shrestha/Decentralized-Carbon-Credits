import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Calendar, CloudRain, Send, Wallet } from 'lucide-react';
import api from '../services/api';

const Claim = () => {
    const [loading, setLoading] = useState(false);

    // Form Data
    const [formData, setFormData] = useState({
        projectId: '',
        co2Reductions: '',
        startOfPeriod: '',
        endOfPeriod: '',
        referenceDocument: '',
        claimerAddress: '' // Manual input
    });

    const submitClaim = async (e) => {
        e.preventDefault();

        if (!formData.claimerAddress) {
            alert("Please enter your Wallet Address / ID!");
            return;
        }

        try {
            setLoading(true);

            // Format dates to timestamps (milliseconds)
            const startTimestamp = new Date(formData.startOfPeriod).getTime();
            const endTimestamp = new Date(formData.endOfPeriod).getTime();

            const result = await api.submitClaim(
                parseInt(formData.projectId),
                parseFloat(formData.co2Reductions),
                startTimestamp,
                endTimestamp,
                formData.referenceDocument,
                formData.claimerAddress
            );

            if (result.success) {
                alert(`Claim submitted successfully! Claim ID: ${result.data.id}`);
                setFormData({
                    projectId: '',
                    co2Reductions: '',
                    startOfPeriod: '',
                    endOfPeriod: '',
                    referenceDocument: '',
                    claimerAddress: ''
                });
            } else {
                alert("Claim submission failed: " + result.error);
            }
        } catch (error) {
            console.error(error);
            alert("Claim submission failed: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-12">
            <div className="text-center space-y-4">
                <h1 className="text-4xl font-bold font-outfit">Claim Reductions</h1>
                <p className="text-slate-400">Submit your verification data for auditor review</p>
                <div className="inline-block p-2 px-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-400 text-sm">
                    ⚠️ Database Mode: No MetaMask required. Enter your Project Owner ID.
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-10 max-w-2xl mx-auto border-eco-green-500/10"
            >
                <form onSubmit={submitClaim} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2 flex items-center gap-3 mb-4">
                        <div className="p-3 bg-eco-green-500/20 rounded-xl">
                            <FileText className="text-eco-green-400 w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold">New Reduction Claim</h2>
                            <p className="text-sm text-slate-500">Provide details of your CO2 savings</p>
                        </div>
                    </div>

                    <div className="md:col-span-2 space-y-2">
                        <label className="text-sm font-medium text-slate-300">Your Wallet Address / ID</label>
                        <div className="relative">
                            <Wallet className="absolute left-3 top-3 text-slate-500" size={18} />
                            <input
                                type="text"
                                placeholder="e.g. user123 or 0x..."
                                className="input-field w-full pl-10"
                                value={formData.claimerAddress}
                                onChange={(e) => setFormData({ ...formData, claimerAddress: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Project ID</label>
                        <input
                            type="number"
                            placeholder="0"
                            className="input-field w-full"
                            value={formData.projectId}
                            onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">CO2 Reduced (Tons)</label>
                        <input
                            type="number"
                            placeholder="e.g. 5.5"
                            className="input-field w-full"
                            value={formData.co2Reductions}
                            onChange={(e) => setFormData({ ...formData, co2Reductions: e.target.value })}
                            required
                        />
                    </div>

                    <div className="space-y-2 relative">
                        <label className="text-sm font-medium text-slate-300">Start Period</label>
                        <input
                            type="date"
                            className="input-field w-full"
                            value={formData.startOfPeriod}
                            onChange={(e) => setFormData({ ...formData, startOfPeriod: e.target.value })}
                            required
                        />
                    </div>

                    <div className="space-y-2 relative">
                        <label className="text-sm font-medium text-slate-300">End Period</label>
                        <input
                            type="date"
                            className="input-field w-full"
                            value={formData.endOfPeriod}
                            onChange={(e) => setFormData({ ...formData, endOfPeriod: e.target.value })}
                            required
                        />
                    </div>

                    <div className="md:col-span-2 space-y-2">
                        <label className="text-sm font-medium text-slate-300">Reference Document (IPFS Hash/URL)</label>
                        <input
                            type="text"
                            placeholder="Qm..."
                            className="input-field w-full"
                            value={formData.referenceDocument}
                            onChange={(e) => setFormData({ ...formData, referenceDocument: e.target.value })}
                            required
                        />
                    </div>

                    <button type="submit" disabled={loading} className="md:col-span-2 btn-primary w-full py-4 mt-4 flex items-center justify-center gap-2">
                        {loading ? "Submitting..." : <><Send size={18} /> Submit for Audit</>}
                    </button>
                </form>
            </motion.div>
        </div>
    );
};

export default Claim;
