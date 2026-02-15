import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Explore from './pages/Explore';
import VehicleDetails from './pages/VehicleDetails';
import Dashboard from './pages/Dashboard';
import ListVehicle from './pages/ListVehicle';
import AdminPanel from './pages/AdminPanel';
import Favorites from './pages/Favorites';
import Profile from './pages/Profile';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/vehicle/:id" element={<VehicleDetails />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/list-vehicle" element={<ListVehicle />} />
              <Route path="/edit-vehicle/:id" element={<ListVehicle />} />
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
