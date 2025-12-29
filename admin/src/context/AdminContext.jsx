import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { 
  mockDrivers, 
  mockVehicles, 
  mockRides, 
  vehicleTypes, 
  mockAdmin,
  generateId 
} from '../data/mockData';

const AdminContext = createContext(undefined);

const initialState = {
  isAuthenticated: false,
  admin: null,
  drivers: mockDrivers,
  vehicles: mockVehicles,
  rides: mockRides,
  vehicleTypes: vehicleTypes,
  stats: {
    totalDrivers: mockDrivers.length,
    activeDrivers: mockDrivers.filter(d => d.status === 'active').length,
    totalRides: mockRides.length,
    activeTrips: mockRides.filter(r => r.status === 'started' || r.status === 'arriving').length,
    pendingRides: mockRides.filter(r => r.status === 'pending').length,
    completedRides: mockRides.filter(r => r.status === 'completed').length,
    revenue: mockRides.filter(r => r.status === 'completed').reduce((sum, r) => sum + r.fare, 0),
  },
};

function adminReducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, isAuthenticated: true, admin: action.payload };
    case 'LOGOUT':
      return { ...state, isAuthenticated: false, admin: null };
    
    case 'ADD_DRIVER':
      const newDrivers = [...state.drivers, action.payload];
      return { 
        ...state, 
        drivers: newDrivers,
        stats: { ...state.stats, totalDrivers: newDrivers.length }
      };
    
    case 'UPDATE_DRIVER':
      return {
        ...state,
        drivers: state.drivers.map(d => d.id === action.payload.id ? action.payload : d),
      };
    
    case 'DELETE_DRIVER':
      const filteredDrivers = state.drivers.filter(d => d.id !== action.payload);
      return {
        ...state,
        drivers: filteredDrivers,
        stats: { ...state.stats, totalDrivers: filteredDrivers.length },
      };
    
    case 'ADD_VEHICLE':
      return { ...state, vehicles: [...state.vehicles, action.payload] };
    
    case 'UPDATE_VEHICLE':
      return {
        ...state,
        vehicles: state.vehicles.map(v => v.id === action.payload.id ? action.payload : v),
      };
    
    case 'DELETE_VEHICLE':
      return {
        ...state,
        vehicles: state.vehicles.filter(v => v.id !== action.payload),
      };
    
    case 'UPDATE_VEHICLE_TYPE':
      return {
        ...state,
        vehicleTypes: state.vehicleTypes.map(vt => vt.id === action.payload.id ? action.payload : vt),
      };
    
    case 'UPDATE_RIDE':
      const updatedRides = state.rides.map(r => r.id === action.payload.id ? action.payload : r);
      return {
        ...state,
        rides: updatedRides,
        stats: {
          ...state.stats,
          activeTrips: updatedRides.filter(r => r.status === 'started' || r.status === 'arriving').length,
          pendingRides: updatedRides.filter(r => r.status === 'pending').length,
          completedRides: updatedRides.filter(r => r.status === 'completed').length,
          revenue: updatedRides.filter(r => r.status === 'completed').reduce((sum, r) => sum + r.fare, 0),
        },
      };
    
    case 'ASSIGN_DRIVER':
      return {
        ...state,
        rides: state.rides.map(r => 
          r.id === action.payload.rideId 
            ? { ...r, driverId: action.payload.driverId, status: 'assigned' }
            : r
        ),
      };
    
    case 'REJECT_RIDE':
      return {
        ...state,
        rides: state.rides.map(r => 
          r.id === action.payload 
            ? { ...r, status: 'rejected_by_admin' }
            : r
        ),
      };
    
    default:
      return state;
  }
}

export function AdminProvider({ children }) {
  const [state, dispatch] = useReducer(adminReducer, initialState);

  useEffect(() => {
    const savedAuth = localStorage.getItem('admin_auth');
    if (savedAuth) {
      dispatch({ type: 'LOGIN', payload: JSON.parse(savedAuth) });
    }
  }, []);

  const login = (email, password) => {
    if (email === 'admin@ridego.com' && password === 'admin123') {
      localStorage.setItem('admin_auth', JSON.stringify(mockAdmin));
      dispatch({ type: 'LOGIN', payload: mockAdmin });
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem('admin_auth');
    dispatch({ type: 'LOGOUT' });
  };

  const addDriver = (driverData) => {
    const newDriver = {
      ...driverData,
      id: generateId('driver'),
      rating: 0,
      totalRides: 0,
      isOnline: false,
      documents: [],
    };
    dispatch({ type: 'ADD_DRIVER', payload: newDriver });
    return newDriver;
  };

  const updateDriver = (driver) => {
    dispatch({ type: 'UPDATE_DRIVER', payload: driver });
  };

  const deleteDriver = (driverId) => {
    dispatch({ type: 'DELETE_DRIVER', payload: driverId });
  };

  const addVehicle = (vehicleData) => {
    const newVehicle = {
      ...vehicleData,
      id: generateId('vehicle'),
    };
    dispatch({ type: 'ADD_VEHICLE', payload: newVehicle });
    return newVehicle;
  };

  const updateVehicle = (vehicle) => {
    dispatch({ type: 'UPDATE_VEHICLE', payload: vehicle });
  };

  const deleteVehicle = (vehicleId) => {
    dispatch({ type: 'DELETE_VEHICLE', payload: vehicleId });
  };

  const updateVehicleTypePricing = (vehicleType) => {
    dispatch({ type: 'UPDATE_VEHICLE_TYPE', payload: vehicleType });
  };

  const assignDriverToRide = (rideId, driverId) => {
    dispatch({ type: 'ASSIGN_DRIVER', payload: { rideId, driverId } });
  };

  const rejectRide = (rideId) => {
    dispatch({ type: 'REJECT_RIDE', payload: rideId });
  };

  const updateRide = (ride) => {
    dispatch({ type: 'UPDATE_RIDE', payload: ride });
  };

  const getDriverById = (driverId) => {
    return state.drivers.find(d => d.id === driverId);
  };

  const getVehicleByDriverId = (driverId) => {
    return state.vehicles.find(v => v.driverId === driverId);
  };

  const getAvailableDrivers = () => {
    return state.drivers.filter(d => d.status === 'active' && d.isOnline);
  };

  const value = {
    ...state,
    login,
    logout,
    addDriver,
    updateDriver,
    deleteDriver,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    updateVehicleTypePricing,
    assignDriverToRide,
    rejectRide,
    updateRide,
    getDriverById,
    getVehicleByDriverId,
    getAvailableDrivers,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}
