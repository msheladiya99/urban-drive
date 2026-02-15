import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth';
import { Car, User, LogOut, Heart, PlusSquare, LayoutDashboard, Lock } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', fontSize: '1.5rem', color: 'var(--primary)' }}>
                    <Car size={32} />
                    <span>UrbanDrive</span>
                </Link>

                <div className="nav-links">
                    <Link to="/" className="nav-link">Home</Link>
                    <Link to="/explore" className="nav-link">Explore</Link>

                    {user ? (
                        <>
                            <Link to="/favorites" className="nav-link"><Heart size={20} /></Link>
                            <Link to="/list-vehicle" className="nav-link btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
                                <PlusSquare size={20} /> List Vehicle
                            </Link>

                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <Link to="/dashboard" className="nav-link" title="Dashboard">
                                    <LayoutDashboard size={20} />
                                </Link>
                                <Link to="/profile" className="nav-link" title="Profile">
                                    <User size={20} />
                                </Link>
                                {user.role === 'admin' && (
                                    <Link to="/admin" className="nav-link" title="Admin Panel">
                                        <Lock size={20} />
                                    </Link>
                                )}
                                <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.5rem', border: 'none' }} title="Logout">
                                    <LogOut size={20} />
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/register" className="btn btn-primary">Sign Up</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
