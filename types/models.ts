export interface Salon {
  id: string;
  ownerId: string;
  name: string;
  address: string;
  description: string;
  openTime: string;
  closeTime: string;
  location: {
    lat: number;
    lng: number;
  };
  imageUrl?: string;
  createdAt: string;
}

export interface Service {
  id: string;
  salonId: string;
  name: string;
  price: number;
  duration: number;
  createdAt: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  salonId: string;
  customerId: string;
  serviceId: string;
  time: string;
  status: BookingStatus;
  createdAt: string;
}
