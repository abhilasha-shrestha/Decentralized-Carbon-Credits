import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, Wallet, History, ExternalLink, Search, RefreshCw, Layers } from 'lucide-react';
import api from '../services/api';

const MyNFTs = () => {
    const [walletAddress, setWalletAddress] = useState('');
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState({ totalCredits: 0, count: 0 });

    const fetchAssets = async () => {
        if (!walletAddress) return;
        setLoading(true);
        try {
            const [projectsRes, claimsRes] = await Promise.all([
                api.getAllProjects(),
                api.getAllClaims() // Ideally we should filter on backend, but for now client-side
            ]);

            let myAssets = [];
            let totalCredits = 0;

            // Process Projects
            if (projectsRes.success && projectsRes.data) {
                const myProjects = projectsRes.data
                    .filter(p => p.owner_address.toLowerCase() === walletAddress.toLowerCase())
                    .map(p => ({
                        id: `proj-${p.id}`,
                        type: 'Project',
                        title: p.project_name,
                        status: 'Registered',
                        credits: p.estimated_co2_reduction,
                        date: new Date(p.registration_timestamp).toLocaleDateString(),
                        details: `${p.estimated_co2_reduction} Tons Est.`
                    }));
                myAssets = [...myAssets, ...myProjects];
            }

            // Process Green NFTs (Audited Claims)
            if (claimsRes.success && claimsRes.data) {
                const myNFTs = claimsRes.data
                    .filter(c => c.status === 'audited' && c.claimer_address.toLowerCase() === walletAddress.toLowerCase())
                    .map(c => ({
                        id: `nft-${c.id}`,
                        type: 'Green NFT',
                        title: c.project_name || `Project #${c.project_id}`,
                        status: 'Audited',
                        credits: c.co2_reductions,
                        date: new Date(c.claim_timestamp).toLocaleDateString(),
                        details: `${c.co2_reductions} Tons Verified`
                    }));
                myAssets = [...myAssets, ...myNFTs];

                totalCredits = myNFTs.reduce((sum, item) => sum + item.credits, 0);
            }

            setAssets(myAssets);
            setStats({ totalCredits, count: myAssets.length });

        } catch (error) {
            console.error("Error fetching assets:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-12">
            <div className="text-center md:text-left space-y-4">
                <h1 className="text-4xl font-bold font-outfit">My Green Assets</h1>
                <p className="text-slate-400">View and manage your registered projects and verified carbon reduction proofs</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {/* Profile / Filter Card */}
                <div className="glass-card p-8 h-fit space-y-8">
                    <div className="space-y-4 text-center">
                        <div className="w-20 h-20 bg-eco-green-500/10 rounded-full mx-auto flex items-center justify-center border-2 border-eco-green-500/20">
                            <Wallet size={32} className="text-eco-green-400" />
                        </div>
                        <div>
                            <h3 className="font-bold">Active Wallet</h3>
                            <div className="mt-2 flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Enter Wallet Address"
                                    className="input-field text-xs w-full text-center"
                                    value={walletAddress}
                                    onChange={(e) => setWalletAddress(e.target.value)}
                                />
                                <button
                                    onClick={fetchAssets}
                                    disabled={loading || !walletAddress}
                                    className="btn-primary p-2 h-auto"
                                >
                                    <Search size={14} />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm p-3 rounded-xl bg-white/5 border border-white/5">
                            <span className="text-slate-400">Total Credits (NFTs)</span>
                            <span className="font-bold text-eco-green-400">{stats.totalCredits} CCT</span>
                        </div>
                        <div className="flex justify-between items-center text-sm p-3 rounded-xl bg-white/5 border border-white/5">
                            <span className="text-slate-400">Assets Found</span>
                            <span className="font-bold">{stats.count}</span>
                        </div>
                    </div>
                </div>

                {/* Asset List */}
                <div className="md:col-span-2 space-y-6">
                    {loading ? (
                        <div className="py-12 text-center text-slate-500 flex flex-col items-center gap-2">
                            <RefreshCw className="animate-spin text-eco-green-500" />
                            Loading assets...
                        </div>
                    ) : assets.length === 0 ? (
                        <div className="py-12 text-center border-2 border-dashed border-white/5 rounded-3xl">
                            <Layers className="mx-auto h-12 w-12 text-slate-600 mb-3" />
                            <p className="text-slate-500">No assets found for this address.</p>
                            <p className="text-xs text-slate-600 mt-1">Enter your registered wallet address to view projects and NFTs.</p>
                        </div>
                    ) : (
                        assets.map((item) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="glass-card p-6 flex flex-col md:flex-row gap-6 items-center hover:border-eco-green-500/30 transition-all duration-300"
                            >
                                <div className={`w-32 h-32 rounded-2xl flex items-center justify-center border border-white/5 shrink-0 ${item.type === 'Green NFT' ? 'bg-eco-green-900/20' : 'bg-blue-900/20'}`}>
                                    <BadgeCheck size={48} className={item.type === 'Green NFT' ? 'text-eco-green-500/50' : 'text-blue-500/50'} />
                                </div>

                                <div className="flex-1 space-y-2 text-center md:text-left">
                                    <div className="flex items-center justify-center md:justify-start gap-2">
                                        <h4 className="text-xl font-bold font-outfit">{item.title}</h4>
                                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-widest ${item.type === 'Green NFT' ? 'bg-eco-green-500/10 text-eco-green-400' : 'bg-blue-500/10 text-blue-400'}`}>
                                            {item.type}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-400">Status: <span className="text-white">{item.status}</span></p>

                                    <div className="flex flex-wrap gap-4 pt-2 justify-center md:justify-start">
                                        <div className="text-xs text-slate-500">
                                            <span className="block opacity-50 uppercase text-[10px] font-bold">Details</span>
                                            <span className="text-white font-medium">{item.details}</span>
                                        </div>
                                        <div className="text-xs text-slate-500">
                                            <span className="block opacity-50 uppercase text-[10px] font-bold">Date</span>
                                            <span className="text-white font-medium">{item.date}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <button className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                                        <ExternalLink size={20} className="text-slate-400" />
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default MyNFTs;
