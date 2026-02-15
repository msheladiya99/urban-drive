import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Car, BarChart, Trash2, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth';
import { User, Vehicle, Booking } from '../types';

interface AdminStats {
    users: number;
    vehicles: number;
    bookings: number;
    recentBookings: (Booking & { user: { name: string }, vehicle: { title: string } })[];
}

const AdminPanel = () => {
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [activeView, setActiveView] = useState<'overview' | 'users' | 'vehicles'>('overview');
    const [loading, setLoading] = useState(true);

    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }

        const fetchAdminData = async () => {
            setLoading(true);
            try {
                const [statsRes, usersRes, vehiclesRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/admin/stats'),
                    axios.get('http://localhost:5000/api/admin/users'),
                    axios.get('http://localhost:5000/api/admin/vehicles')
                ]);
                setStats(statsRes.data);
                setUsers(usersRes.data);
                setVehicles(vehiclesRes.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchAdminData();
    }, [user, navigate]);

    const deleteUser = async (id: string) => {
        if (window.confirm('Are you sure you want to remove this user?')) {
            try {
                await axios.delete(`http://localhost:5000/api/admin/users/${id}`);
                setUsers(users.filter(u => u._id !== id));
            } catch {
                alert('Action failed');
            }
        }
    };

    const deleteVehicle = async (id: string) => {
        if (window.confirm('Are you sure you want to remove this listing?')) {
            try {
                await axios.delete(`http://localhost:5000/api/vehicles/${id}`);
                setVehicles(vehicles.filter(v => v._id !== id));
            } catch {
                alert('Action failed');
            }
        }
    };

    return (
        <div className="container" style={{ padding: '40px 2rem' }}>
            <div style={{ display: 'flex', gap: '3rem' }}>
                {/* Admin Sidebar */}
                <aside style={{ width: '250px', flexShrink: 0 }}>
                    <div className="card" style={{ padding: '1rem' }}>
                        <h2 style={{ padding: '1rem', fontSize: '1.25rem', borderBottom: '1px solid var(--border)', marginBottom: '1rem' }}>Admin Dashboard</h2>
                        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <button
                                onClick={() => setActiveView('overview')}
                                className={`btn ${activeView === 'overview' ? 'btn-primary' : 'btn-outline'}`}
                                style={{ width: '100%', border: 'none', justifyContent: 'flex-start' }}
                            >
                                <BarChart size={20} /> Overview
                            </button>
                            <button
                                onClick={() => setActiveView('users')}
                                className={`btn ${activeView === 'users' ? 'btn-primary' : 'btn-outline'}`}
                                style={{ width: '100%', border: 'none', justifyContent: 'flex-start' }}
                            >
                                <Users size={20} /> Users
                            </button>
                            <button
                                onClick={() => setActiveView('vehicles')}
                                className={`btn ${activeView === 'vehicles' ? 'btn-primary' : 'btn-outline'}`}
                                style={{ width: '100%', border: 'none', justifyContent: 'flex-start' }}
                            >
                                <Car size={20} /> Vehicle Listings
                            </button>
                        </nav>
                    </div>
                </aside>

                {/* Admin Content Area */}
                <main style={{ flex: 1 }}>
                    {loading ? (
                        <p>Loading...</p>
                    ) : (
                        <>
                            {activeView === 'overview' && (
                                <div>
                                    <div className="grid grid-3" style={{ marginBottom: '3rem' }}>
                                        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                                            <Users size={32} color="var(--primary)" style={{ marginBottom: '1rem' }} />
                                            <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{stats?.users}</div>
                                            <div style={{ color: 'var(--text-muted)' }}>Total Users</div>
                                        </div>
                                        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                                            <Car size={32} color="var(--primary)" style={{ marginBottom: '1rem' }} />
                                            <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{stats?.vehicles}</div>
                                            <div style={{ color: 'var(--text-muted)' }}>Total Listings</div>
                                        </div>
                                        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                                            <BarChart size={32} color="var(--primary)" style={{ marginBottom: '1rem' }} />
                                            <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{stats?.bookings}</div>
                                            <div style={{ color: 'var(--text-muted)' }}>Total Bookings</div>
                                        </div>
                                    </div>

                                    <h3 style={{ marginBottom: '1.5rem' }}>Recent Activity</h3>
                                    <div className="card" style={{ padding: '1.5rem' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                            <thead>
                                                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                                                    <th style={{ padding: '1rem' }}>User</th>
                                                    <th style={{ padding: '1rem' }}>Vehicle</th>
                                                    <th style={{ padding: '1rem' }}>Date</th>
                                                    <th style={{ padding: '1rem' }}>Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {stats?.recentBookings.map((b) => (
                                                    <tr key={b._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                                        <td style={{ padding: '1rem' }}>{b.user.name}</td>
                                                        <td style={{ padding: '1rem' }}>{b.vehicle.title}</td>
                                                        <td style={{ padding: '1rem' }}>{new Date(b.createdAt).toLocaleDateString()}</td>
                                                        <td style={{ padding: '1rem' }}>
                                                            <span style={{ fontSize: '0.875rem', color: 'var(--primary)' }}>{b.status}</span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                            {activeView === 'users' && (
                                <div className="card" style={{ padding: '1.5rem' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                                                <th style={{ padding: '1rem' }}>Name</th>
                                                <th style={{ padding: '1rem' }}>Email</th>
                                                <th style={{ padding: '1rem' }}>Role</th>
                                                <th style={{ padding: '1rem' }}>Status</th>
                                                <th style={{ padding: '1rem' }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.map((u) => (
                                                <tr key={u._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                                    <td style={{ padding: '1rem' }}>{u.name}</td>
                                                    <td style={{ padding: '1rem' }}>{u.email}</td>
                                                    <td style={{ padding: '1rem' }}>{u.role}</td>
                                                    <td style={{ padding: '1rem' }}>
                                                        <span style={{
                                                            padding: '0.25rem 0.5rem',
                                                            borderRadius: '9999px',
                                                            fontSize: '0.75rem',
                                                            backgroundColor: u.isBlocked ? '#fee2e2' : '#dcfce7',
                                                            color: u.isBlocked ? '#ef4444' : '#16a34a'
                                                        }}>
                                                            {u.isBlocked ? 'Blocked' : 'Active'}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                                                        <button
                                                            onClick={async () => {
                                                                try {
                                                                    const { data } = await axios.put(`http://localhost:5000/api/admin/users/${u._id}/block`);
                                                                    setUsers(users.map(user => user._id === u._id ? { ...user, isBlocked: data.user.isBlocked } : user));
                                                                } catch (err) {
                                                                    if (axios.isAxiosError(err)) {
                                                                        alert(err.response?.data?.message || 'Action failed');
                                                                    } else {
                                                                        alert('Action failed');
                                                                    }
                                                                }
                                                            }}
                                                            className="btn btn-outline"
                                                            style={{ padding: '0.5rem', border: 'none', color: u.isBlocked ? 'var(--success)' : 'var(--warning)' }}
                                                            title={u.isBlocked ? "Unblock User" : "Block User"}
                                                        >
                                                            {u.isBlocked ? <Users size={18} /> : <Users size={18} style={{ opacity: 0.5 }} />}
                                                        </button>
                                                        <button onClick={() => deleteUser(u._id)} className="btn btn-outline" style={{ padding: '0.5rem', border: 'none', color: 'var(--danger)' }} title="Delete User">
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {activeView === 'vehicles' && (
                                <div className="card" style={{ padding: '1.5rem' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                                                <th style={{ padding: '1rem' }}>Title</th>
                                                <th style={{ padding: '1rem' }}>Owner</th>
                                                <th style={{ padding: '1rem' }}>Price</th>
                                                <th style={{ padding: '1rem' }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {vehicles.map((v) => (
                                                <tr key={v._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                                    <td style={{ padding: '1rem' }}>{v.title}</td>
                                                    <td style={{ padding: '1rem' }}>{v.owner?.name}</td>
                                                    <td style={{ padding: '1rem' }}>${v.price}</td>
                                                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                                                        <button onClick={() => deleteVehicle(v._id)} className="btn btn-outline" style={{ padding: '0.5rem', border: 'none', color: 'var(--danger)' }}>
                                                            <Trash2 size={18} />
                                                        </button>
                                                        <button className="btn btn-outline" style={{ padding: '0.5rem', border: 'none' }}>
                                                            <ExternalLink size={18} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </>
                    )}
                </main>
            </div>
        </div>
    );
};

export default AdminPanel;
