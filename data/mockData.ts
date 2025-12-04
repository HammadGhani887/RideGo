export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  savedAddresses?: SavedAddress[];
}

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface Driver {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  vehicleId: string;
  licenseNumber: string;
  rating: number;
  totalRides: number;
  status: "active" | "inactive";
  isOnline: boolean;
  documents: DriverDocument[];
}

export interface DriverDocument {
  id: string;
  type: "license" | "cnic" | "vehicle_papers";
  name: string;
  verified: boolean;
}

export interface Vehicle {
  id: string;
  driverId: string;
  type: VehicleType;
  make: string;
  model: string;
  year: number;
  plateNumber: string;
  color: string;
}

export interface VehicleType {
  id: string;
  name: string;
  icon: string;
  capacity: number;
  baseFare: number;
  perKm: number;
  perMinute: number;
}

export interface Ride {
  id: string;
  passengerId: string;
  driverId?: string;
  vehicleTypeId: string;
  pickup: Location;
  dropoff: Location;
  status: RideStatus;
  fare: number;
  distance: number;
  duration: number;
  createdAt: string;
  scheduledFor?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface Location {
  address: string;
  latitude: number;
  longitude: number;
}

export type RideStatus =
  | "pending"
  | "assigned"
  | "arriving"
  | "started"
  | "completed"
  | "cancelled";

export const vehicleTypes: VehicleType[] = [
  {
    id: "bike",
    name: "Bike",
    icon: "bike",
    capacity: 1,
    baseFare: 30,
    perKm: 8,
    perMinute: 1,
  },
  {
    id: "car",
    name: "Car",
    icon: "car",
    capacity: 3,
    baseFare: 50,
    perKm: 12,
    perMinute: 2,
  },
  {
    id: "sedan",
    name: "Sedan",
    icon: "sedan",
    capacity: 4,
    baseFare: 80,
    perKm: 15,
    perMinute: 2.5,
  },
  {
    id: "van",
    name: "Van",
    icon: "van",
    capacity: 6,
    baseFare: 120,
    perKm: 20,
    perMinute: 3,
  },
];

export const mockUsers: User[] = [
  {
    id: "user1",
    name: "John Doe",
    email: "john@example.com",
    phone: "+1234567890",
    savedAddresses: [
      {
        id: "addr1",
        label: "Home",
        address: "123 Main Street, Downtown",
        latitude: 40.7128,
        longitude: -74.006,
      },
      {
        id: "addr2",
        label: "Work",
        address: "456 Business Ave, Financial District",
        latitude: 40.7589,
        longitude: -73.9851,
      },
    ],
  },
];

export const mockDrivers: Driver[] = [
  {
    id: "driver1",
    name: "Mike Johnson",
    email: "mike@driver.com",
    phone: "+1987654321",
    vehicleId: "vehicle1",
    licenseNumber: "DL-123456",
    rating: 4.8,
    totalRides: 523,
    status: "active",
    isOnline: true,
    documents: [
      { id: "doc1", type: "license", name: "Driver License", verified: true },
      { id: "doc2", type: "cnic", name: "CNIC", verified: true },
      {
        id: "doc3",
        type: "vehicle_papers",
        name: "Vehicle Registration",
        verified: true,
      },
    ],
  },
  {
    id: "driver2",
    name: "Sarah Wilson",
    email: "sarah@driver.com",
    phone: "+1567891234",
    vehicleId: "vehicle2",
    licenseNumber: "DL-789012",
    rating: 4.9,
    totalRides: 312,
    status: "active",
    isOnline: false,
    documents: [
      { id: "doc4", type: "license", name: "Driver License", verified: true },
      { id: "doc5", type: "cnic", name: "CNIC", verified: true },
      {
        id: "doc6",
        type: "vehicle_papers",
        name: "Vehicle Registration",
        verified: false,
      },
    ],
  },
  {
    id: "driver3",
    name: "David Chen",
    email: "david@driver.com",
    phone: "+1456789123",
    vehicleId: "vehicle3",
    licenseNumber: "DL-345678",
    rating: 4.7,
    totalRides: 189,
    status: "inactive",
    isOnline: false,
    documents: [
      { id: "doc7", type: "license", name: "Driver License", verified: true },
      { id: "doc8", type: "cnic", name: "CNIC", verified: false },
      {
        id: "doc9",
        type: "vehicle_papers",
        name: "Vehicle Registration",
        verified: true,
      },
    ],
  },
];

export const mockVehicles: Vehicle[] = [
  {
    id: "vehicle1",
    driverId: "driver1",
    type: vehicleTypes[1],
    make: "Toyota",
    model: "Corolla",
    year: 2022,
    plateNumber: "ABC-1234",
    color: "Silver",
  },
  {
    id: "vehicle2",
    driverId: "driver2",
    type: vehicleTypes[2],
    make: "Honda",
    model: "Accord",
    year: 2023,
    plateNumber: "XYZ-5678",
    color: "Black",
  },
  {
    id: "vehicle3",
    driverId: "driver3",
    type: vehicleTypes[3],
    make: "Toyota",
    model: "Hiace",
    year: 2021,
    plateNumber: "DEF-9012",
    color: "White",
  },
];

export const mockRides: Ride[] = [
  {
    id: "ride1",
    passengerId: "user1",
    driverId: "driver1",
    vehicleTypeId: "car",
    pickup: {
      address: "123 Main Street, Downtown",
      latitude: 40.7128,
      longitude: -74.006,
    },
    dropoff: {
      address: "456 Business Ave, Financial District",
      latitude: 40.7589,
      longitude: -73.9851,
    },
    status: "completed",
    fare: 156,
    distance: 8.5,
    duration: 22,
    createdAt: "2024-12-01T10:30:00Z",
    startedAt: "2024-12-01T10:35:00Z",
    completedAt: "2024-12-01T10:57:00Z",
  },
  {
    id: "ride2",
    passengerId: "user1",
    driverId: "driver2",
    vehicleTypeId: "sedan",
    pickup: {
      address: "789 Park Lane, Uptown",
      latitude: 40.785,
      longitude: -73.968,
    },
    dropoff: {
      address: "321 Harbor Road, Waterfront",
      latitude: 40.7,
      longitude: -74.015,
    },
    status: "completed",
    fare: 245,
    distance: 12.3,
    duration: 35,
    createdAt: "2024-11-28T14:00:00Z",
    startedAt: "2024-11-28T14:10:00Z",
    completedAt: "2024-11-28T14:45:00Z",
  },
  {
    id: "ride3",
    passengerId: "user1",
    vehicleTypeId: "bike",
    pickup: {
      address: "555 College Road, University Area",
      latitude: 40.73,
      longitude: -73.99,
    },
    dropoff: {
      address: "888 Shopping Mall, Central",
      latitude: 40.75,
      longitude: -73.98,
    },
    status: "pending",
    fare: 62,
    distance: 4.0,
    duration: 15,
    createdAt: "2024-12-04T09:00:00Z",
  },
];

export function calculateFare(
  vehicleType: VehicleType,
  distance: number,
  duration: number
): number {
  const fare =
    vehicleType.baseFare +
    vehicleType.perKm * distance +
    vehicleType.perMinute * duration;
  return Math.round(fare);
}

export function getEstimatedDuration(distance: number): number {
  const avgSpeedKmPerMin = 0.5;
  return Math.round(distance / avgSpeedKmPerMin);
}

export function generateRideId(): string {
  return `ride_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
