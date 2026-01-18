import React from 'react';
import { NavLink } from 'react-router-dom';
import { Wallet, Leaf, LayoutDashboard, BadgeCheck, ShoppingBag, User, Database } from 'lucide-react';

const Header = () => {
    return (
        <header className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
            <nav className="max-w-7xl mx-auto glass-card px-8 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="bg-eco-green-500/20 p-2 rounded-lg">
                        <Leaf className="text-eco-green-400 w-6 h-6" />
                    </div>
                    <span className="text-xl font-bold bg-gradient-to-r from-eco-green-400 to-emerald-300 bg-clip-text text-transparent font-outfit">
                        EcoMarket
                    </span>
                </div>

                <div className="flex items-center gap-8 text-sm">
                    <NavLink to="/" className={({ isActive }) => `nav-link flex items-center gap-1 ${isActive ? 'active' : ''}`}>
                        <LayoutDashboard size={18} /> Dashboard
                    </NavLink>
                    <NavLink to="/register" className={({ isActive }) => `nav-link flex items-center gap-1 ${isActive ? 'active' : ''}`}>
                        <User size={18} /> Register
                    </NavLink>
                    <NavLink to="/claim" className={({ isActive }) => `nav-link flex items-center gap-1 ${isActive ? 'active' : ''}`}>
                        <Leaf size={18} /> Claim
                    </NavLink>
                    <NavLink to="/audit" className={({ isActive }) => `nav-link flex items-center gap-1 ${isActive ? 'active' : ''}`}>
                        <BadgeCheck size={18} /> Audit
                    </NavLink>
                    <NavLink to="/marketplace" className={({ isActive }) => `nav-link flex items-center gap-1 ${isActive ? 'active' : ''}`}>
                        <ShoppingBag size={18} /> Marketplace
                    </NavLink>
                    <NavLink to="/my-nfts" className={({ isActive }) => `nav-link flex items-center gap-1 ${isActive ? 'active' : ''}`}>
                        <BadgeCheck size={18} /> My Assets
                    </NavLink>
                </div>

                <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full border border-slate-700 text-xs text-slate-400">
                    <Database size={14} className="text-eco-green-400" />
                    <span>Database Mode</span>
                </div>
            </nav>
        </header>
    );
};

export default Header;
