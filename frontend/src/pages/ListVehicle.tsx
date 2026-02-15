import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload, Plus, X, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/auth';

interface ImagePreview {
    url: string;
    isExisting: boolean;
    file?: File;
}

const ListVehicle = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isEditMode = !!id;

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        type: 'car',
        price: '',
        location: '',
        features: ''
    });

    const [images, setImages] = useState<ImagePreview[]>([]);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(isEditMode);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isEditMode) {
            const fetchVehicle = async () => {
                try {
                    const { data } = await axios.get(`http://localhost:5000/api/vehicles/${id}`);
                    setFormData({
                        title: data.title,
                        description: data.description,
                        type: data.type,
                        price: data.price.toString(),
                        location: data.location,
                        features: Array.isArray(data.features) ? data.features.join(', ') : data.features
                    });

                    if (data.images && Array.isArray(data.images)) {
                        setImages(data.images.map((img: string) => ({
                            url: `http://localhost:5000${img}`,
                            isExisting: true
                        })));
                    }
                } catch (err: any) {
                    setError('Failed to fetch vehicle details');
                } finally {
                    setFetching(false);
                }
            };
            fetchVehicle();
        }
    }, [id, isEditMode]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files as FileList);

        // Validation: Max 5 images
        if (images.length + files.length > 5) {
            setError('Maximum 5 images allowed');
            return;
        }

        const newPreviews: ImagePreview[] = files.map(file => ({
            url: URL.createObjectURL(file),
            isExisting: false,
            file
        }));

        setImages([...images, ...newPreviews]);
        setError('');
    };

    const removeImage = (index: number) => {
        setImages(images.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Basic Validation
        if (Number(formData.price) <= 0) {
            setError('Price must be greater than 0');
            setLoading(false);
            return;
        }

        const data = new FormData();
        data.append('title', formData.title);
        data.append('description', formData.description);
        data.append('type', formData.type);
        data.append('price', formData.price);
        data.append('location', formData.location);

        const featuresList = formData.features.split(',').map(f => f.trim()).filter(f => f !== '');
        data.append('features', JSON.stringify(featuresList));

        // Handle Images
        const existingImages = images.filter(img => img.isExisting).map(img => img.url.replace('http://localhost:5000', ''));
        // Note: Backend might store relative paths. Check what GET returns. 
        // Step 154: `const newImages = req.files.map(file => /uploads/${file.filename});` (relative)
        // Step 154 Put: `updatedData.images = [...currentImages, ...newImages];`
        // So backend stores `/uploads/filename`.
        // My Fetch sets url to `http://localhost:5000/uploads/filename`.
        // So I must strip base URL to send back correct relative path.

        data.append('existingImages', JSON.stringify(existingImages));

        images.forEach(img => {
            if (!img.isExisting && img.file) {
                data.append('images', img.file);
            }
        });

        try {
            if (isEditMode) {
                await axios.put(`http://localhost:5000/api/vehicles/${id}`, data);
            } else {
                await axios.post('http://localhost:5000/api/vehicles', data);
            }
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.message || `Error ${isEditMode ? 'updating' : 'listing'} vehicle`);
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>Loading...</div>;
    }

    return (
        <div className="container" style={{ padding: '60px 2rem' }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
                style={{ maxWidth: '800px', margin: '0 auto', padding: '3rem' }}
            >
                <div style={{ marginBottom: '2.5rem' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{isEditMode ? 'Edit Vehicle' : 'List Your Vehicle'}</h2>
                    <p style={{ color: 'var(--text-muted)' }}>{isEditMode ? 'Update your vehicle details below' : 'Fill in the details below to reach thousands of potential renters'}</p>
                </div>

                {error && (
                    <div style={{ backgroundColor: '#fee2e2', color: 'var(--danger)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <AlertCircle size={20} />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                            <label>Vehicle Title</label>
                            <input type="text" name="title" className="form-control" placeholder="e.g. Tesla Model S 2023" value={formData.title} onChange={handleChange} required minLength={5} maxLength={50} />
                        </div>

                        <div className="form-group">
                            <label>Vehicle Type</label>
                            <select name="type" className="form-control" value={formData.type} onChange={handleChange}>
                                <option value="car">Car</option>
                                <option value="motorcycle">Motorcycle</option>
                                <option value="truck">Truck</option>
                                <option value="suv">SUV</option>
                                <option value="van">Van</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Price per Day ($)</label>
                            <input type="number" name="price" className="form-control" placeholder="99" value={formData.price} onChange={handleChange} required min="1" />
                        </div>

                        <div className="form-group">
                            <label>Location</label>
                            <input type="text" name="location" className="form-control" placeholder="City, State" value={formData.location} onChange={handleChange} required />
                        </div>

                        <div className="form-group">
                            <label>Features (comma separated)</label>
                            <input type="text" name="features" className="form-control" placeholder="Bluetooth, Sunroof, Leather Seats" value={formData.features} onChange={handleChange} />
                        </div>

                        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                            <label>Description</label>
                            <textarea name="description" className="form-control" rows={4} placeholder="Describe your vehicle's condition, unique features, etc." value={formData.description} onChange={handleChange} required minLength={20} maxLength={1000}></textarea>
                        </div>

                        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                            <label>Upload Images (Max 5)</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                                {images.map((img, idx) => (
                                    <div key={idx} style={{ position: 'relative', height: '100px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                                        <img src={img.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                                        <button type="button" onClick={() => removeImage(idx)} style={{ position: 'absolute', top: '0.25rem', right: '0.25rem', background: 'rgba(0,0,0,0.5)', color: 'white', border: 'none', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                            <X size={14} />
                                        </button>
                                        {img.isExisting && <span style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.5)', color: 'white', fontSize: '10px', textAlign: 'center', padding: '2px' }}>Existing</span>}
                                    </div>
                                ))}
                                {images.length < 5 && (
                                    <label style={{ height: '100px', border: '2px dashed var(--border)', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-muted)', transition: 'all 0.2s' }}>
                                        <Plus size={24} />
                                        <span style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>Add</span>
                                        <input type="file" multiple accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                                    </label>
                                )}
                            </div>
                            <small style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.5rem', display: 'block' }}>
                                Images help travelers decide. Upload high-quality photos.
                            </small>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '2rem', justifyContent: 'center' }} disabled={loading}>
                        {loading ? 'Processing...' : <><Upload size={20} /> {isEditMode ? 'Update Vehicle' : 'List Vehicle Now'}</>}
                    </button>
                </form>
            </motion.div>
        </div>
    );
};

export default ListVehicle;
