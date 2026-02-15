import React from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Calendar, Star, Shield, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = () => {
    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero" style={{
                padding: '100px 0',
                background: 'linear-gradient(135deg, #1e293b 0%, #020617 100%)',
                color: 'white',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        style={{ fontSize: '3.5rem', marginBottom: '1.5rem', fontWeight: 800 }}
                    >
                        Drive Your Dreams with <span style={{ color: 'var(--primary)' }}>UrbanDrive</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        style={{ fontSize: '1.25rem', marginBottom: '3rem', color: '#94a3b8', maxWidth: '700px', margin: '0 auto 3rem' }}
                    >
                        Premium vehicle rentals for any occasion. Browse thousands of cars, motorcycles, and more from trusted owners.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, delay: 0.4 }}
                        className="search-bar-hero card glass"
                        style={{
                            maxWidth: '800px',
                            margin: '0 auto',
                            padding: '1.5rem',
                            display: 'flex',
                            gap: '1rem',
                            alignItems: 'center',
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}
                    >
                        <div style={{ flex: 1, textAlign: 'left' }}>
                            <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#94a3b8' }}>Where</label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <MapPin size={20} color="var(--primary)" />
                                <input type="text" placeholder="Search location..." style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%' }} />
                            </div>
                        </div>
                        <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)', height: '40px' }}></div>
                        <div style={{ flex: 1, textAlign: 'left' }}>
                            <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#94a3b8' }}>When</label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Calendar size={20} color="var(--primary)" />
                                <input type="text" placeholder="Pick a date" style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%' }} />
                            </div>
                        </div>
                        <button className="btn btn-primary" style={{ padding: '1rem 2rem' }}>
                            <Search size={20} /> Search
                        </button>
                    </motion.div>
                </div>

                {/* Decorative elements */}
                <div style={{
                    position: 'absolute',
                    top: '-10%',
                    right: '-10%',
                    width: '500px',
                    height: '500px',
                    background: 'radial-gradient(circle, rgba(37,99,235,0.1) 0%, transparent 70%)',
                    borderRadius: '50%'
                }}></div>
            </section>

            {/* Features Section */}
            <section className="features" style={{ padding: '80px 0' }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Why Choose UrbanDrive?</h2>
                        <p style={{ color: 'var(--text-muted)' }}>Experience the best-in-class vehicle rental platform</p>
                    </div>

                    <div className="grid grid-3">
                        {[
                            { icon: <Zap color="var(--primary)" />, title: 'Fast Booking', desc: 'Reserve your vehicle in seconds with our streamlined process.' },
                            { icon: <Shield color="var(--primary)" />, title: 'Secure & Insured', desc: 'All rentals include basic insurance and verified owners.' },
                            { icon: <Star color="var(--primary)" />, title: 'Premium Fleet', desc: 'Access exclusive vehicles that you won\'t find anywhere else.' }
                        ].map((f, i) => (
                            <div key={i} className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                                <div style={{ marginBottom: '1.5rem', fontSize: '2.5rem' }}>{f.icon}</div>
                                <h3 style={{ marginBottom: '1rem' }}>{f.title}</h3>
                                <p style={{ color: 'var(--text-muted)' }}>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section style={{ padding: '80px 0', backgroundColor: 'var(--accent)' }}>
                <div className="container">
                    <div className="card" style={{
                        background: 'var(--primary)',
                        color: 'white',
                        padding: '4rem',
                        textAlign: 'center',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '2rem'
                    }}>
                        <h2 style={{ fontSize: '2.5rem' }}>Ready to list your vehicle?</h2>
                        <p style={{ fontSize: '1.25rem', opacity: 0.9, maxWidth: '600px' }}>
                            Join thousands of owners earning extra income by sharing their vehicles with our community.
                        </p>
                        <Link to="/register" className="btn btn-outline" style={{ backgroundColor: 'white', color: 'var(--primary)', border: 'none' }}>
                            Become a Host
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
