export const vehicleTypes = [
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

export const sedanModels = [
  { id: "civic", name: "Civic", make: "Honda", yearsAvailable: [2020, 2021, 2022, 2023, 2024, 2025] },
  { id: "corolla", name: "Corolla", make: "Toyota", yearsAvailable: [2020, 2021, 2022, 2023, 2024, 2025] },
  { id: "yaris", name: "Yaris", make: "Toyota", yearsAvailable: [2020, 2021, 2022, 2023, 2024] },
  { id: "elantra", name: "Elantra", make: "Hyundai", yearsAvailable: [2020, 2021, 2022, 2023, 2024, 2025] },
];

export const mockUsers = [
  {
    id: "user1",
    name: "John Doe",
    email: "john@example.com",
    phone: "+1234567890",
  },
  {
    id: "user2",
    name: "Jane Smith",
    email: "jane@example.com",
    phone: "+1234567891",
  },
  {
    id: "user3",
    name: "Bob Wilson",
    email: "bob@example.com",
    phone: "+1234567892",
  },
];

export const mockDrivers = [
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
      { id: "doc3", type: "vehicle_papers", name: "Vehicle Registration", verified: true },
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
      { id: "doc6", type: "vehicle_papers", name: "Vehicle Registration", verified: false },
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
      { id: "doc9", type: "vehicle_papers", name: "Vehicle Registration", verified: true },
    ],
  },
  {
    id: "driver4",
    name: "Emma Rodriguez",
    email: "emma@driver.com",
    phone: "+1234567891",
    vehicleId: "vehicle4",
    licenseNumber: "DL-456789",
    rating: 4.6,
    totalRides: 256,
    status: "active",
    isOnline: true,
    documents: [
      { id: "doc10", type: "license", name: "Driver License", verified: true },
      { id: "doc11", type: "cnic", name: "CNIC", verified: true },
      { id: "doc12", type: "vehicle_papers", name: "Vehicle Registration", verified: true },
    ],
  },
  {
    id: "driver5",
    name: "James Park",
    email: "james@driver.com",
    phone: "+1345678912",
    vehicleId: "vehicle5",
    licenseNumber: "DL-567890",
    rating: 4.95,
    totalRides: 412,
    status: "active",
    isOnline: true,
    documents: [
      { id: "doc13", type: "license", name: "Driver License", verified: true },
      { id: "doc14", type: "cnic", name: "CNIC", verified: true },
      { id: "doc15", type: "vehicle_papers", name: "Vehicle Registration", verified: true },
    ],
  },
];

export const mockVehicles = [
  {
    id: "vehicle1",
    driverId: "driver1",
    typeId: "sedan",
    make: "Honda",
    model: "Civic",
    year: 2022,
    plateNumber: "ABC-1234",
    color: "Silver",
    sedanModelId: "civic",
  },
  {
    id: "vehicle2",
    driverId: "driver2",
    typeId: "sedan",
    make: "Toyota",
    model: "Corolla",
    year: 2023,
    plateNumber: "XYZ-5678",
    color: "Black",
    sedanModelId: "corolla",
  },
  {
    id: "vehicle3",
    driverId: "driver3",
    typeId: "van",
    make: "Toyota",
    model: "Hiace",
    year: 2021,
    plateNumber: "DEF-9012",
    color: "White",
  },
  {
    id: "vehicle4",
    driverId: "driver4",
    typeId: "sedan",
    make: "Toyota",
    model: "Yaris",
    year: 2021,
    plateNumber: "GHI-3456",
    color: "Red",
    sedanModelId: "yaris",
  },
  {
    id: "vehicle5",
    driverId: "driver5",
    typeId: "sedan",
    make: "Hyundai",
    model: "Elantra",
    year: 2024,
    plateNumber: "JKL-7890",
    color: "Blue",
    sedanModelId: "elantra",
  },
];

export const mockRides = [
  {
    id: "ride1",
    passengerId: "user1",
    passengerName: "John Doe",
    driverId: "driver1",
    vehicleTypeId: "sedan",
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
    passengerName: "John Doe",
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
    passengerId: "user2",
    passengerName: "Jane Smith",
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
  {
    id: "ride4",
    passengerId: "user3",
    passengerName: "Bob Wilson",
    driverId: "driver4",
    vehicleTypeId: "sedan",
    pickup: {
      address: "100 Airport Road",
      latitude: 40.6413,
      longitude: -73.7781,
    },
    dropoff: {
      address: "Times Square, Manhattan",
      latitude: 40.758,
      longitude: -73.9855,
    },
    status: "started",
    fare: 350,
    distance: 25.5,
    duration: 45,
    createdAt: "2024-12-04T08:30:00Z",
    startedAt: "2024-12-04T08:45:00Z",
  },
  {
    id: "ride5",
    passengerId: "user1",
    passengerName: "John Doe",
    vehicleTypeId: "sedan",
    pickup: {
      address: "Grand Central Station",
      latitude: 40.7527,
      longitude: -73.9772,
    },
    dropoff: {
      address: "Brooklyn Bridge",
      latitude: 40.7061,
      longitude: -73.9969,
    },
    status: "pending",
    fare: 120,
    distance: 6.2,
    duration: 20,
    createdAt: "2024-12-04T10:00:00Z",
    scheduledFor: "2024-12-05T14:00:00Z",
  },
];

export const mockAdmin = {
  id: "admin1",
  name: "Admin User",
  email: "admin@ridego.com",
  role: "super_admin",
};

export function calculateFare(vehicleType, distance, duration) {
  const fare = vehicleType.baseFare + (vehicleType.perKm * distance) + (vehicleType.perMinute * duration);
  return Math.round(fare);
}

export function getEstimatedDuration(distance) {
  const avgSpeedKmPerMin = 0.5;
  return Math.round(distance / avgSpeedKmPerMin);
}

export function generateId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
