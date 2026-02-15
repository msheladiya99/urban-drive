import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/auth';
import { MapPin, Tag, Shield, Star, ChevronLeft, Check } from 'lucide-react';
import { Vehicle } from '../types';

const VehicleDetails = () => {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [vehicle, setVehicle] = useState<Vehicle | null>(null);
    const [loading, setLoading] = useState(true);
    const [bookingDates, setBookingDates] = useState({ start: '', end: '' });
    const [bookingLoading, setBookingLoading] = useState(false);
    const [activeImage, setActiveImage] = useState(0);

    useEffect(() => {
        const fetchVehicle = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/vehicles/${id}`);
                setVehicle(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchVehicle();
    }, [id]);

    const handleBooking = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return navigate('/login');
        if (!vehicle) return;

        if (new Date(bookingDates.end) <= new Date(bookingDates.start)) {
            alert('End date must be after start date');
            return;
        }

        setBookingLoading(true);
        try {
            await axios.post('http://localhost:5000/api/bookings', {
                vehicleId: vehicle._id,
                startDate: bookingDates.start,
                endDate: bookingDates.end
            });

            alert('Booking Requested Successfully!');
            navigate('/dashboard');
        } catch (err: any) {
            alert(err.response?.data?.message || 'Booking failed. Please try again.');
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) return <div className="container" style={{ padding: '100px', textAlign: 'center' }}>Loading...</div>;
    if (!vehicle) return <div className="container" style={{ padding: '100px', textAlign: 'center' }}>Vehicle not found</div>;

    return (
        <div className="container" style={{ padding: '40px 2rem' }}>
            <button onClick={() => navigate(-1)} className="btn btn-outline" style={{ marginBottom: '2rem' }}>
                <ChevronLeft size={20} /> Back to Explore
            </button>

            <div className="grid" style={{ gridTemplateColumns: '1.5fr 1fr', gap: '3rem' }}>
                {/* Left Column - Images and Info */}
                <div>
                    <div className="card" style={{ marginBottom: '2rem', height: '450px', position: 'relative' }}>
                        {vehicle.images?.[activeImage] ? (
                            <img src={`http://localhost:5000${vehicle.images[activeImage]}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', backgroundColor: '#f1f5f9' }}>No Image</div>
                        )}

                        {vehicle.images?.length > 1 && (
                            <div style={{ position: 'absolute', bottom: '1rem', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '0.5rem' }}>
                                {vehicle.images.map((_, i: number) => (
                                    <button key={i} onClick={() => setActiveImage(i)} style={{ width: '12px', height: '12px', borderRadius: '50%', background: i === activeImage ? 'var(--primary)' : 'white', border: 'none', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}></button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div style={{ marginBottom: '2.5rem' }}>
                        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{vehicle.title}</h1>
                        <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><MapPin size={18} /> {vehicle.location}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Tag size={18} /> {vehicle.type}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Star size={18} color="#f59e0b" fill="#f59e0b" /> 4.9 (24 reviews)</div>
                        </div>

                        <h3 style={{ marginBottom: '1rem' }}>Description</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem', lineHeight: '1.8', marginBottom: '2.5rem' }}>
                            {vehicle.description}
                        </p>

                        <h3 style={{ marginBottom: '1rem' }}>Key Features</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            {vehicle.features?.map((f: string, i: number) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', backgroundColor: 'var(--accent)', borderRadius: '8px' }}>
                                    <Check size={18} color="var(--success)" /> {f}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column - Booking Card */}
                <aside style={{ position: 'sticky', top: '110px' }}>
                    <div className="card" style={{ padding: '2.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
                            <div>
                                <span style={{ fontSize: '2rem', fontWeight: 800 }}>${vehicle.price}</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}> / day</span>
                            </div>
                            <div style={{ color: 'var(--success)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <Shield size={16} /> Instant Booking
                            </div>
                        </div>

                        <form onSubmit={handleBooking}>
                            <div className="form-group">
                                <label>Pickup Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    required
                                    min={new Date().toISOString().split('T')[0]}
                                    value={bookingDates.start}
                                    onChange={(e) => setBookingDates({ ...bookingDates, start: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Return Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    required
                                    min={bookingDates.start || new Date().toISOString().split('T')[0]}
                                    value={bookingDates.end}
                                    onChange={(e) => setBookingDates({ ...bookingDates, end: e.target.value })}
                                />
                            </div>

                            <div style={{ margin: '2rem 0', padding: '1.5rem', backgroundColor: 'var(--accent)', borderRadius: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                                    <span>Price per day</span>
                                    <span>${vehicle.price}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                                    <span>Duration</span>
                                    <span>
                                        {bookingDates.start && bookingDates.end && new Date(bookingDates.end) > new Date(bookingDates.start)
                                            ? `${Math.ceil((new Date(bookingDates.end).getTime() - new Date(bookingDates.start).getTime()) / (1000 * 60 * 60 * 24))} days`
                                            : '0 days'}
                                    </span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.25rem', marginTop: '1rem' }}>
                                    <span>Total</span>
                                    <span>
                                        {bookingDates.start && bookingDates.end && new Date(bookingDates.end) > new Date(bookingDates.start)
                                            ? `$${Math.ceil((new Date(bookingDates.end).getTime() - new Date(bookingDates.start).getTime()) / (1000 * 60 * 60 * 24)) * vehicle.price}`
                                            : '$0'}
                                    </span>
                                </div>
                            </div>

                            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1.25rem', fontSize: '1.125rem', justifyContent: 'center' }} disabled={bookingLoading}>
                                {bookingLoading ? 'Processing...' : 'Reserve Now'}
                            </button>
                        </form>

                        <div style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                            You won't be charged yet
                        </div>
                    </div>

                    <div className="card" style={{ marginTop: '1.5rem', padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                            {vehicle.owner?.name?.charAt(0) || 'H'}
                        </div>
                        <div>
                            <div style={{ fontWeight: 600 }}>Hosted by {vehicle.owner?.name || 'Local Host'}</div>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Joined 2024 • Verified Host</div>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default VehicleDetails;
