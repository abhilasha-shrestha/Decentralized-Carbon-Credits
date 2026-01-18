import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import { Loader } from 'lucide-react';

const Home = lazy(() => import('./pages/Home'));
const Register = lazy(() => import('./pages/Register'));
const Claim = lazy(() => import('./pages/Claim'));
const Audit = lazy(() => import('./pages/Audit'));
const Marketplace = lazy(() => import('./pages/Marketplace'));
const MyNFTs = lazy(() => import('./pages/MyNFTs'));

const LoadingScreen = () => (
    <div className="min-h-screen flex items-center justify-center bg-carbon-950">
        <Loader className="w-12 h-12 text-eco-green-500 animate-spin" />
    </div>
);

function App() {
    return (
        <div className="min-h-screen">
            <Header />
            <main className="pt-28 pb-12 px-6 max-w-7xl mx-auto">
                <Suspense fallback={<LoadingScreen />}>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/claim" element={<Claim />} />
                        <Route path="/audit" element={<Audit />} />
                        <Route path="/marketplace" element={<Marketplace />} />
                        <Route path="/my-nfts" element={<MyNFTs />} />
                    </Routes>
                </Suspense>
            </main>

            {/* Background Decor */}
            <div className="fixed top-0 right-0 -z-10 w-[500px] h-[500px] bg-eco-green-500/10 blur-[120px] rounded-full" />
            <div className="fixed bottom-0 left-0 -z-10 w-[500px] h-[500px] bg-emerald-500/5 blur-[120px] rounded-full" />
        </div>
    );
}

export default App;