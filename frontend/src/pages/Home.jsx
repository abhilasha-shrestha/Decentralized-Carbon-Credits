import React from 'react';
import { motion } from 'framer-motion';
import { Leaf, Globe, TrendingUp, ShieldCheck } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const Home = () => {
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <div className="space-y-16">
            {/* Hero Section */}
            <section className="text-center space-y-8 py-12">
                <motion.h1
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-6xl md:text-7xl font-bold font-outfit leading-tight"
                >
                    Decentralized <br />
                    <span className="text-eco-green-400">Carbon Credits</span>
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-xl text-slate-400 max-w-2xl mx-auto"
                >
                    Claim, audit, and trade carbon credits on the Polygon network.
                    A transparent and traceable platform for accelerating CO2 reduction projects.
                </motion.p>
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex items-center justify-center gap-4"
                >
                    <NavLink to="/register" className="btn-primary px-8 py-4 text-lg">
                        Start a Project
                    </NavLink>
                    <NavLink to="/marketplace" className="btn-secondary px-8 py-4 text-lg">
                        View Marketplace
                    </NavLink>
                </motion.div>
            </section>

            {/* Features Grid */}
            <motion.div
                variants={container}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
                {[
                    { icon: Leaf, title: "Tokenized Credits", desc: "Convert CO2 reductions into CCT tokens (ERC20)." },
                    { icon: Globe, title: "Traceability", desc: "Full history of audit and ownership on the blockchain." },
                    { icon: ShieldCheck, title: "Verified Audits", desc: "Independent institutions verify every claim with Green NFTs." },
                    { icon: TrendingUp, title: "Market Liquidity", desc: "Open marketplace for project owners and buyers." }
                ].map((feature, i) => (
                    <motion.div key={i} variants={item} className="glass-card p-8 group hover:bg-white/[0.08] transition-all">
                        <div className="bg-eco-green-500/20 w-12 h-12 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <feature.icon className="text-eco-green-400 w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                        <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
                    </motion.div>
                ))}
            </motion.div>

            {/* Stats Section */}
            <section className="glass-card p-12 overflow-hidden relative">
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-around gap-12">
                    <div className="text-center">
                        <div className="text-4xl font-bold text-eco-green-400 mb-2">10,000+</div>
                        <div className="text-slate-400">CO2 Tons Reduced</div>
                    </div>
                    <div className="h-12 w-px bg-white/10 hidden md:block" />
                    <div className="text-center">
                        <div className="text-4xl font-bold text-eco-green-400 mb-2">500+</div>
                        <div className="text-slate-400">Registered Projects</div>
                    </div>
                    <div className="h-12 w-px bg-white/10 hidden md:block" />
                    <div className="text-center">
                        <div className="text-4xl font-bold text-eco-green-400 mb-2">MATIC</div>
                        <div className="text-slate-400">Seamless Transactions</div>
                    </div>
                </div>
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-eco-green-500/5 to-transparent skew-x-12 -translate-x-1/2" />
            </section>
        </div>
    );
};

export default Home;
