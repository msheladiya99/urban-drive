export interface User {
    _id: string;
    name: string;
    email: string;
    role: 'user' | 'admin';
    token?: string;
    isBlocked?: boolean;
    favorites?: (string | Vehicle)[];
}

export interface Vehicle {
    _id: string;
    title: string;
    description: string;
    type: 'car' | 'motorcycle' | 'truck' | 'van' | 'suv' | 'other';
    price: number;
    location: string;
    images: string[];
    owner: User;
    availability: boolean;
    features: string[];
    createdAt: string;
}

export interface Booking {
    _id: string;
    vehicle: Vehicle;
    user: User;
    startDate: string;
    endDate: string;
    totalPrice: number;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    createdAt: string;
}
