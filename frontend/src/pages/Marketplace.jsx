import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, ArrowRightLeft, TrendingUp, Info } from 'lucide-react';
import api from '../services/api';

const Marketplace = () => {
    const [loading, setLoading] = useState(false);
    const [items, setItems] = useState([]);

    // Mock data for display
    const mockNfts = [
        { id: 'm1', address: "0x123...", title: "Amazon Reforestation", credits: 50, price: 50, issuer: "0x82...4a2b" },
        { id: 'm2', address: "0x456...", title: "Wind Farm Sahara", credits: 120, price: 120, issuer: "0x31...9f1e" },
        { id: 'm3', address: "0x789...", title: "Ocean Cleanup B", credits: 25, price: 25, issuer: "0x9d...22ac" },
    ];

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await api.getAllProjects();
                if (response.success && response.data) {
                    // Map backend projects to marketplace item format
                    const backendProjects = response.data.map(p => ({
                        id: `db-${p.id}`,
                        address: p.owner_address,
                        title: p.project_name,
                        credits: p.estimated_co2_reduction,
                        price: p.estimated_co2_reduction, // Mock price 1:1 with credits
                        issuer: p.owner_address
                    }));
                    setItems([...mockNfts, ...backendProjects]);
                } else {
                    setItems(mockNfts);
                }
            } catch (error) {
                console.error("Failed to fetch projects", error);
                setItems(mockNfts);
            }
        };

        fetchProjects();
    }, []);

    const buyTokens = async (nftAddress, amount) => {
        setLoading(true);
        // Simulate purchase
        setTimeout(() => {
            alert("Marketplace functionality coming soon with Database Integration!");
            setLoading(false);
        }, 1000);
    };

    return (
        <div className="space-y-12">
            <div className="flex flex-col md:flex-row justify-between items-end gap-6">
                <div className="space-y-4">
                    <h1 className="text-4xl font-bold font-outfit">Carbon Marketplace</h1>
                    <p className="text-slate-400 max-w-xl">
                        Purchase Carbon Credit Tokens (CCT) backed by verified Green NFTs.
                        <br />
                        <span className="text-yellow-400 text-sm">⚠️ Database Mode: Marketplace simulation only.</span>
                    </p>
                </div>

                <div className="flex gap-4">
                    <div className="glass-card px-6 py-3 flex items-center gap-3">
                        <TrendingUp className="text-eco-green-400" size={20} />
                        <div>
                            <div className="text-xs text-slate-500 uppercase">Total Volume</div>
                            <div className="font-bold">12,450 USD</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Market Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {items.map((item) => (
                    <motion.div
                        key={item.id}
                        whileHover={{ y: -5 }}
                        className="glass-card overflow-hidden flex flex-col group"
                    >
                        <div className="h-48 bg-gradient-to-br from-eco-green-600/20 to-carbon-900 relative flex items-center justify-center">
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
                            <ShoppingBag size={64} className="text-eco-green-500/30 group-hover:scale-110 transition-transform duration-500" />
                            <div className="absolute top-4 right-4 bg-eco-green-500 text-black text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wider">
                                Verified
                            </div>
                        </div>

                        <div className="p-6 space-y-4 flex-1 flex flex-col">
                            <div className="space-y-1">
                                <h3 className="text-xl font-bold">{item.title}</h3>
                                <p className="text-xs text-slate-500 truncate">Issued by: {item.issuer}</p>
                            </div>

                            <div className="flex items-center justify-between py-2 border-y border-white/5">
                                <div className="text-sm text-slate-400">Available Credits</div>
                                <div className="font-bold text-eco-green-400">{item.credits}.0 CCT</div>
                            </div>

                            <div className="flex-1" />

                            <div className="pt-4 space-y-3">
                                <div className="flex items-center justify-between text-lg font-bold">
                                    <span className="text-slate-400 text-sm font-medium">Price</span>
                                    <span>{item.price} USD</span>
                                </div>
                                <button
                                    disabled={loading}
                                    onClick={() => buyTokens(item.address, item.credits)}
                                    className="btn-primary w-full group-hover:bg-eco-green-500 disabled:opacity-50"
                                >
                                    {loading ? "Processing..." : <>Buy Now <ArrowRightLeft size={16} /></>}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Info Banner */}
            <div className="glass-card p-6 bg-blue-950/20 border-blue-500/10 flex gap-4 items-start">
                <Info className="text-blue-400 shrink-0 mt-1" />
                <div className="space-y-1">
                    <h4 className="font-bold text-blue-400 text-sm">Secondary Sales</h4>
                    <p className="text-xs text-slate-400">
                        Buyers can resell their purchased CCTs in the marketplace. Carbon Credits are fully fungible once converted to tokens.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Marketplace;
