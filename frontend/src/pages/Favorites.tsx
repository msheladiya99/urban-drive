import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/auth';
import { Heart, MapPin, Info } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Vehicle } from '../types';

const Favorites = () => {
    const { toggleFavorite } = useAuth();
    // Assuming user.favorites is populated with Vehicle objects from /profile endpoint.
    // If AuthContext user only has IDs, we might need to fetch populated data or update AuthContext to store populated favorites.
    // However, the backend /profile returns populated favorites. AuthContext updates user from that.
    // But AuthContext login/register returns IDs in token/user object usually? 
    // Wait, step 285 updateUser calls /profile which returns populated favorites? No, wait. 
    // Step 276 /profile PUT returns populated? No. 
    // Step 276 /profile GET returns populated.
    // Step 285 initializeAuth calls /profile? No. It parses localStorage.

    // We should fetch populated favorites on mount to be sure, or trust useAuth if we update it correctly.
    // Let's rely on fetching populated favorites here to ensure we have vehicle details.

    const [favorites, setFavorites] = useState<Vehicle[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFavorites = async () => {
            // We can't just use `user.favorites` if it's not populated or if it's just IDs.
            // Best to fetch from API to get fresh populated data.
            try {
                const res = await axios.get('http://localhost:5000/api/auth/profile');
                setFavorites(res.data.favorites || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchFavorites();
    }, []);

    const handleRemove = async (id: string) => {
        await toggleFavorite(id);
        setFavorites(favorites.filter(v => v._id !== id));
    };

    return (
        <div className="container" style={{ padding: '40px 2rem' }}>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Your Wishlist</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '3rem' }}>Vehicles you've saved for later</p>

            {loading ? (
                <p>Loading...</p>
            ) : (
                <div className="grid grid-3">
                    {favorites.length > 0 ? favorites.map((vehicle, i) => (
                        <motion.div
                            key={vehicle._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="card"
                        >
                            <div style={{ height: '200px', backgroundColor: '#e2e8f0', position: 'relative' }}>
                                {vehicle.images?.[0] && <img src={`http://localhost:5000${vehicle.images[0]}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                <button onClick={() => handleRemove(vehicle._id)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'white', border: 'none', padding: '0.5rem', borderRadius: '50%', boxShadow: 'var(--shadow)', cursor: 'pointer' }}>
                                    <Heart size={20} color="var(--danger)" fill="var(--danger)" />
                                </button>
                            </div>
                            <div style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <h3>{vehicle.title}</h3>
                                    <span style={{ fontWeight: 700, color: 'var(--primary)' }}>${vehicle.price}/day</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                                    <MapPin size={16} /> {vehicle.location}
                                </div>
                                <Link to={`/vehicle/${vehicle._id}`} className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }}>
                                    <Info size={18} /> View Details
                                </Link>
                            </div>
                        </motion.div>
                    )) : (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem' }}>
                            <Heart size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                            <p style={{ color: 'var(--text-muted)' }}>Your wishlist is empty. Explore and find your next ride!</p>
                            <Link to="/explore" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Explore Vehicles</Link>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Favorites;
