import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Search, Filter, Heart, MapPin, Tag, Info } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/auth';
import { Vehicle } from '../types';

const Explore = () => {
    const { user, toggleFavorite } = useAuth();
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        type: 'all',
        minPrice: '',
        maxPrice: '',
        search: ''
    });

    const fetchVehicles = useCallback(async () => {
        setLoading(true);
        try {
            const { type, minPrice, maxPrice, search } = filters;
            const res = await axios.get(`http://localhost:5000/api/vehicles`, {
                params: { type: type === 'all' ? undefined : type, minPrice, maxPrice, search }
            });
            setVehicles(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        // Initial fetch
        fetchVehicles();
    }, [fetchVehicles]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchVehicles();
    };

    const handleToggleFavorite = async (vehicleId: string) => {
        if (!user) return; // TODO: Prompt login
        try {
            await toggleFavorite(vehicleId);
        } catch {
            console.error('Failed to toggle favorite');
        }
    };

    return (
        <div className="container" style={{ padding: '40px 2rem' }}>
            <div style={{ display: 'flex', gap: '3rem', alignItems: 'flex-start' }}>

                {/* Filters Sidebar */}
                <aside style={{ width: '300px', flexShrink: 0, position: 'sticky', top: '110px' }}>
                    <div className="card" style={{ padding: '1.5rem' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                            <Filter size={20} /> Filters
                        </h3>

                        <div className="form-group">
                            <label>Vehicle Type</label>
                            <select
                                className="form-control"
                                value={filters.type}
                                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                            >
                                <option value="all">All Vehicles</option>
                                <option value="car">Cars</option>
                                <option value="motorcycle">Motorcycles</option>
                                <option value="truck">Trucks</option>
                                <option value="suv">SUVs</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Price Range (per day)</label>
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                <input
                                    type="number"
                                    placeholder="Min"
                                    className="form-control"
                                    value={filters.minPrice}
                                    onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                                />
                                <span>-</span>
                                <input
                                    type="number"
                                    placeholder="Max"
                                    className="form-control"
                                    value={filters.maxPrice}
                                    onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                                />
                            </div>
                        </div>

                        <button onClick={fetchVehicles} className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                            Apply Filters
                        </button>
                    </div>
                </aside>

                {/* Main Content */}
                <main style={{ flex: 1 }}>
                    <form onSubmit={handleSearch} style={{ marginBottom: '2.5rem', display: 'flex', gap: '1rem' }}>
                        <div style={{ flex: 1, position: 'relative' }}>
                            <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                type="text"
                                className="form-control"
                                style={{ paddingLeft: '3rem' }}
                                placeholder="Search by vehicle name..."
                                value={filters.search}
                                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                            />
                        </div>
                        <button type="submit" className="btn btn-primary">Search</button>
                    </form>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '4rem' }}>Loading vehicles...</div>
                    ) : (
                        <div className="grid grid-3">
                            {vehicles.length > 0 ? vehicles.map((vehicle, i) => (
                                <motion.div
                                    key={vehicle._id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="card"
                                >
                                    <div style={{ height: '200px', backgroundColor: '#e2e8f0', position: 'relative' }}>
                                        {vehicle.images?.[0] ? (
                                            <img src={`http://localhost:5000${vehicle.images[0]}`} alt={vehicle.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                                                No Image
                                            </div>
                                        )}
                                        <button onClick={() => handleToggleFavorite(vehicle._id)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'white', border: 'none', padding: '0.5rem', borderRadius: '50%', boxShadow: 'var(--shadow)', cursor: 'pointer' }}>
                                            <Heart
                                                size={20}
                                                color={user?.favorites?.some((f) => (typeof f === 'string' ? f : f._id) === vehicle._id) ? "var(--danger)" : "var(--text-muted)"}
                                                fill={user?.favorites?.some((f) => (typeof f === 'string' ? f : f._id) === vehicle._id) ? "var(--danger)" : "none"}
                                            />
                                        </button>
                                    </div>
                                    <div style={{ padding: '1.5rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                            <h3 style={{ fontSize: '1.125rem' }}>{vehicle.title}</h3>
                                            <span style={{ fontWeight: 700, color: 'var(--primary)' }}>${vehicle.price}/day</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                                            <MapPin size={16} /> {vehicle.location}
                                            <Tag size={16} style={{ marginLeft: '1rem' }} /> {vehicle.type}
                                        </div>
                                        <Link to={`/vehicle/${vehicle._id}`} className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }}>
                                            <Info size={18} /> View Details
                                        </Link>
                                    </div>
                                </motion.div>
                            )) : (
                                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem' }}>
                                    <p style={{ color: 'var(--text-muted)' }}>No vehicles found matching your criteria.</p>
                                </div>
                            )}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default Explore;
