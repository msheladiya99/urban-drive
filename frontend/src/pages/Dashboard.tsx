import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/auth';
import { Settings, Car, Calendar, Edit, Trash2, Clock } from 'lucide-react';
import { Vehicle, Booking } from '../types';

const Dashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'bookings' | 'listings' | 'requests'>('bookings');
    const [myVehicles, setMyVehicles] = useState<Vehicle[]>([]);
    const [myBookings, setMyBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    const [requests, setRequests] = useState<Booking[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;
            setLoading(true);
            try {
                const [vehiclesRes, bookingsRes, requestsRes] = await Promise.all([
                    axios.get(`http://localhost:5000/api/vehicles?owner=${user._id}`),
                    axios.get('http://localhost:5000/api/bookings/my-bookings'),
                    axios.get('http://localhost:5000/api/bookings/manage')
                ]);
                const fetchedVehicles = Array.isArray(vehiclesRes.data) ? vehiclesRes.data : [];
                setMyVehicles(fetchedVehicles.filter((v: Vehicle) => v.owner._id === user._id));
                setMyBookings(bookingsRes.data);
                setRequests(requestsRes.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user]);

    const updateBookingStatus = async (id: string, status: string) => {
        try {
            await axios.put(`http://localhost:5000/api/bookings/${id}/status`, { status });
            // Update in my bookings list if I am the renter
            setMyBookings(myBookings.map(b => b._id === id ? { ...b, status: status as Booking['status'] } : b));
            // Update in requests list if I am the owner
            setRequests(requests.map(b => b._id === id ? { ...b, status: status as Booking['status'] } : b));
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to update booking status');
        }
    };

    const handleDeleteVehicle = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
            try {
                await axios.delete(`http://localhost:5000/api/vehicles/${id}`);
                setMyVehicles(myVehicles.filter(v => v._id !== id));
            } catch (err: any) {
                alert(err.response?.data?.message || 'Failed to delete vehicle');
            }
        }
    };

    if (!user) return null;

    return (
        <div className="container" style={{ padding: '40px 2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Welcome, {user.name}</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Manage your rentals and vehicle listings</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-outline">
                        <Settings size={20} /> Settings
                    </button>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '2rem', borderBottom: '1px solid var(--border)', marginBottom: '2rem' }}>
                <button
                    onClick={() => setActiveTab('bookings')}
                    style={{ padding: '1rem 0', background: 'none', color: activeTab === 'bookings' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'bookings' ? '2px solid var(--primary)' : 'none', fontWeight: 600 }}
                >
                    My Bookings
                </button>
                <button
                    onClick={() => setActiveTab('listings')}
                    style={{ padding: '1rem 0', background: 'none', color: activeTab === 'listings' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'listings' ? '2px solid var(--primary)' : 'none', fontWeight: 600 }}
                >
                    My Listings
                </button>
                <button
                    onClick={() => setActiveTab('requests')}
                    style={{ padding: '1rem 0', background: 'none', color: activeTab === 'requests' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'requests' ? '2px solid var(--primary)' : 'none', fontWeight: 600 }}
                >
                    Booking Requests {requests.filter(r => r.status === 'pending').length > 0 && <span style={{ background: 'var(--danger)', color: 'white', padding: '2px 6px', borderRadius: '10px', fontSize: '12px', marginLeft: '5px' }}>{requests.filter(r => r.status === 'pending').length}</span>}
                </button>
            </div>

            {loading ? (
                <div style={{ padding: '4rem', textAlign: 'center' }}>Loading your data...</div>
            ) : (
                <div className="dashboard-content">
                    {activeTab === 'bookings' && (
                        <div className="grid" style={{ gap: '1.5rem' }}>
                            {myBookings.length > 0 ? myBookings.map(booking => (
                                <div key={booking._id} className="card" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                        <div style={{ width: '80px', height: '60px', borderRadius: '8px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                                            {booking.vehicle?.images?.[0] && <img src={`http://localhost:5000${booking.vehicle.images[0]}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                        </div>
                                        <div>
                                            <h4 style={{ marginBottom: '0.25rem' }}>{booking.vehicle?.title || 'Unknown Vehicle'}</h4>
                                            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                <Clock size={14} /> {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <p style={{ fontWeight: 700, marginBottom: '0.5rem' }}>${booking.totalPrice}</p>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            fontWeight: 700,
                                            backgroundColor: booking.status === 'confirmed' ? '#dcfce7' : booking.status === 'pending' ? '#fef9c3' : '#fee2e2',
                                            color: booking.status === 'confirmed' ? '#166534' : booking.status === 'pending' ? '#854d0e' : '#991b1b'
                                        }}>
                                            {booking.status.toUpperCase()}
                                        </span>
                                    </div>
                                </div>
                            )) : (
                                <div className="card" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                    <Calendar size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                                    <p>You haven't booked any vehicles yet.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'requests' && (
                        <div className="grid" style={{ gap: '1.5rem' }}>
                            {requests.length > 0 ? requests.map(booking => (
                                <div key={booking._id} className="card" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                        <div style={{ width: '80px', height: '60px', borderRadius: '8px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                                            {booking.vehicle?.images?.[0] && <img src={`http://localhost:5000${booking.vehicle.images[0]}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                        </div>
                                        <div>
                                            <h4 style={{ marginBottom: '0.25rem' }}>{booking.vehicle?.title}</h4>
                                            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                                                Renter: {booking.user?.name} ({booking.user?.email})
                                            </p>
                                            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                <Clock size={14} /> {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()} ({new Date(booking.endDate).getDate() - new Date(booking.startDate).getDate()} days)
                                            </p>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
                                        <p style={{ fontWeight: 700 }}>${booking.totalPrice}</p>

                                        {booking.status === 'pending' && (
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button onClick={() => updateBookingStatus(booking._id, 'confirmed')} className="btn btn-primary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem', backgroundColor: '#166534' }}> Accept </button>
                                                <button onClick={() => updateBookingStatus(booking._id, 'cancelled')} className="btn btn-outline" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem', color: '#991b1b', borderColor: '#991b1b' }}> Reject </button>
                                            </div>
                                        )}

                                        {booking.status === 'confirmed' && (
                                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                <span style={{ color: '#166534', fontWeight: 600, fontSize: '0.875rem' }}>Confirmed</span>
                                                <button onClick={() => updateBookingStatus(booking._id, 'completed')} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Mark Complete</button>
                                            </div>
                                        )}

                                        {booking.status !== 'pending' && booking.status !== 'confirmed' && (
                                            <span style={{
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '20px',
                                                fontSize: '0.75rem',
                                                fontWeight: 700,
                                                backgroundColor: booking.status === 'completed' ? '#dbeafe' : '#fee2e2',
                                                color: booking.status === 'completed' ? '#1e40af' : '#991b1b'
                                            }}>
                                                {booking.status.toUpperCase()}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )) : (
                                <div className="card" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                    <Clock size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                                    <p>No booking requests yet.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'listings' && (
                        <div className="grid grid-3">
                            {myVehicles.length > 0 ? myVehicles.map(vehicle => (
                                <div key={vehicle._id} className="card">
                                    <div style={{ height: '160px', backgroundColor: '#e2e8f0' }}>
                                        {vehicle.images?.[0] && <img src={`http://localhost:5000${vehicle.images[0]}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                    </div>
                                    <div style={{ padding: '1.5rem' }}>
                                        <h4 style={{ marginBottom: '0.5rem' }}>{vehicle.title}</h4>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>{vehicle.type} • ${vehicle.price}/day</p>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button onClick={() => navigate(`/edit-vehicle/${vehicle._id}`)} className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }}><Edit size={16} /> Edit</button>
                                            <button onClick={() => handleDeleteVehicle(vehicle._id)} className="btn btn-outline" style={{ border: '1px solid var(--danger)', color: 'var(--danger)', flex: 1, justifyContent: 'center' }}><Trash2 size={16} /> Delete</button>
                                        </div>
                                    </div>
                                </div>
                            )) : (
                                <div className="card" style={{ gridColumn: '1 / -1', padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                    <Car size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                                    <p>You haven't listed any vehicles yet.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
