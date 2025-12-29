import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  User,
  Driver,
  Ride,
  VehicleType,
  Location,
  vehicleTypes,
  mockUsers,
  mockDrivers,
  mockVehicles,
  mockRides,
  calculateFare,
  getEstimatedDuration,
  generateRideId,
} from "@/data/mockData";

type UserRole = "passenger" | "driver" | null;

interface AppState {
  isLoading: boolean;
  isAuthenticated: boolean;
  userRole: UserRole;
  currentUser: User | null;
  currentDriver: Driver | null;
  rides: Ride[];
  activeRide: Ride | null;
  driverOnline: boolean;
  pendingRideRequests: Ride[];
}

type AppAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "LOGIN_PASSENGER"; payload: User }
  | { type: "LOGIN_DRIVER"; payload: Driver }
  | { type: "LOGOUT" }
  | { type: "SET_RIDES"; payload: Ride[] }
  | { type: "ADD_RIDE"; payload: Ride }
  | { type: "UPDATE_RIDE"; payload: Ride }
  | { type: "SET_ACTIVE_RIDE"; payload: Ride | null }
  | { type: "SET_DRIVER_ONLINE"; payload: boolean }
  | { type: "SET_PENDING_REQUESTS"; payload: Ride[] }
  | { type: "RESTORE_SESSION"; payload: Partial<AppState> };

const initialState: AppState = {
  isLoading: true,
  isAuthenticated: false,
  userRole: null,
  currentUser: null,
  currentDriver: null,
  rides: [],
  activeRide: null,
  driverOnline: false,
  pendingRideRequests: [],
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "LOGIN_PASSENGER":
      return {
        ...state,
        isAuthenticated: true,
        userRole: "passenger",
        currentUser: action.payload,
        currentDriver: null,
        isLoading: false,
      };
    case "LOGIN_DRIVER":
      return {
        ...state,
        isAuthenticated: true,
        userRole: "driver",
        currentDriver: action.payload,
        currentUser: null,
        isLoading: false,
      };
    case "LOGOUT":
      return {
        ...initialState,
        isLoading: false,
      };
    case "SET_RIDES":
      return { ...state, rides: action.payload };
    case "ADD_RIDE":
      return { ...state, rides: [action.payload, ...state.rides] };
    case "UPDATE_RIDE":
      return {
        ...state,
        rides: state.rides.map((r) =>
          r.id === action.payload.id ? action.payload : r
        ),
        activeRide:
          state.activeRide?.id === action.payload.id
            ? action.payload
            : state.activeRide,
      };
    case "SET_ACTIVE_RIDE":
      return { ...state, activeRide: action.payload };
    case "SET_DRIVER_ONLINE":
      return { ...state, driverOnline: action.payload };
    case "SET_PENDING_REQUESTS":
      return { ...state, pendingRideRequests: action.payload };
    case "RESTORE_SESSION":
      return { ...state, ...action.payload, isLoading: false };
    default:
      return state;
  }
}

interface AppContextType extends AppState {
  loginAsPassenger: (email: string, password: string) => Promise<boolean>;
  loginAsDriver: (email: string, password: string) => Promise<boolean>;
  signUpAsPassenger: (
    name: string,
    email: string,
    phone: string,
    password: string
  ) => Promise<boolean>;
  logout: () => Promise<void>;
  bookRide: (
    pickup: Location,
    dropoff: Location,
    vehicleType: VehicleType,
    scheduledFor?: string
  ) => Promise<Ride>;
  updateRideStatus: (
    rideId: string,
    status: Ride["status"],
    driverId?: string
  ) => void;
  setDriverOnline: (online: boolean) => void;
  acceptRide: (rideId: string) => void;
  rejectRide: (rideId: string) => void;
  startRide: (rideId: string) => void;
  endRide: (rideId: string) => void;
  cancelRide: (rideId: string) => void;
  getVehicleTypes: () => VehicleType[];
  getDriverVehicle: () => typeof mockVehicles[0] | undefined;
  getDriverForRide: (driverId: string) => Driver | undefined;
  getVehicleForDriver: (driverId: string) => typeof mockVehicles[0] | undefined;
  getUserRides: () => Ride[];
  getDriverRides: () => Ride[];
  getDriverEarnings: () => { today: number; week: number; month: number };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER_ROLE: "@app_user_role",
  USER_DATA: "@app_user_data",
  DRIVER_DATA: "@app_driver_data",
  RIDES: "@app_rides",
  DRIVER_ONLINE: "@app_driver_online",
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    restoreSession();
  }, []);

  useEffect(() => {
    if (state.isAuthenticated) {
      persistSession();
    }
  }, [state.isAuthenticated, state.rides, state.driverOnline]);

  const restoreSession = async () => {
    try {
      const [userRole, userData, driverData, ridesData, driverOnline] =
        await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.USER_ROLE),
          AsyncStorage.getItem(STORAGE_KEYS.USER_DATA),
          AsyncStorage.getItem(STORAGE_KEYS.DRIVER_DATA),
          AsyncStorage.getItem(STORAGE_KEYS.RIDES),
          AsyncStorage.getItem(STORAGE_KEYS.DRIVER_ONLINE),
        ]);

      const rides = ridesData ? JSON.parse(ridesData) : mockRides;

      if (userRole === "passenger" && userData) {
        dispatch({
          type: "RESTORE_SESSION",
          payload: {
            isAuthenticated: true,
            userRole: "passenger",
            currentUser: JSON.parse(userData),
            rides,
          },
        });
      } else if (userRole === "driver" && driverData) {
        const pendingRequests = rides.filter(
          (r: Ride) => r.status === "pending"
        );
        dispatch({
          type: "RESTORE_SESSION",
          payload: {
            isAuthenticated: true,
            userRole: "driver",
            currentDriver: JSON.parse(driverData),
            rides,
            driverOnline: driverOnline === "true",
            pendingRideRequests: pendingRequests,
          },
        });
      } else {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    } catch (error) {
      console.error("Error restoring session:", error);
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  const persistSession = async () => {
    try {
      if (state.userRole === "passenger" && state.currentUser) {
        await AsyncStorage.setItem(STORAGE_KEYS.USER_ROLE, "passenger");
        await AsyncStorage.setItem(
          STORAGE_KEYS.USER_DATA,
          JSON.stringify(state.currentUser)
        );
      } else if (state.userRole === "driver" && state.currentDriver) {
        await AsyncStorage.setItem(STORAGE_KEYS.USER_ROLE, "driver");
        await AsyncStorage.setItem(
          STORAGE_KEYS.DRIVER_DATA,
          JSON.stringify(state.currentDriver)
        );
        await AsyncStorage.setItem(
          STORAGE_KEYS.DRIVER_ONLINE,
          state.driverOnline.toString()
        );
      }
      await AsyncStorage.setItem(
        STORAGE_KEYS.RIDES,
        JSON.stringify(state.rides)
      );
    } catch (error) {
      console.error("Error persisting session:", error);
    }
  };

  const loginAsPassenger = async (
    email: string,
    _password: string
  ): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const user = mockUsers.find((u) => u.email === email) || mockUsers[0];
    dispatch({ type: "LOGIN_PASSENGER", payload: user });
    dispatch({ type: "SET_RIDES", payload: mockRides });
    return true;
  };

  const loginAsDriver = async (
    email: string,
    _password: string
  ): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const driver =
      mockDrivers.find((d) => d.email === email) || mockDrivers[0];
    if (driver.status !== "active") {
      return false;
    }
    dispatch({ type: "LOGIN_DRIVER", payload: driver });
    dispatch({ type: "SET_RIDES", payload: mockRides });
    const pendingRequests = mockRides.filter((r) => r.status === "pending");
    dispatch({ type: "SET_PENDING_REQUESTS", payload: pendingRequests });
    return true;
  };

  const signUpAsPassenger = async (
    name: string,
    email: string,
    phone: string,
    _password: string
  ): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const newUser: User = {
      id: `user_${Date.now()}`,
      name,
      email,
      phone,
      savedAddresses: [],
    };
    dispatch({ type: "LOGIN_PASSENGER", payload: newUser });
    dispatch({ type: "SET_RIDES", payload: [] });
    return true;
  };

  const logout = async () => {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.USER_ROLE,
        STORAGE_KEYS.USER_DATA,
        STORAGE_KEYS.DRIVER_DATA,
        STORAGE_KEYS.DRIVER_ONLINE,
      ]);
    } catch (error) {
      console.error("Error clearing session:", error);
    }
    dispatch({ type: "LOGOUT" });
  };

  const bookRide = async (
    pickup: Location,
    dropoff: Location,
    vehicleType: VehicleType,
    scheduledFor?: string
  ): Promise<Ride> => {
    const distance =
      Math.random() * 10 + 2;
    const duration = getEstimatedDuration(distance);
    const fare = calculateFare(vehicleType, distance, duration);

    const newRide: Ride = {
      id: generateRideId(),
      passengerId: state.currentUser?.id || "user1",
      vehicleTypeId: vehicleType.id,
      pickup,
      dropoff,
      status: "pending",
      fare,
      distance: Math.round(distance * 10) / 10,
      duration,
      createdAt: new Date().toISOString(),
      scheduledFor,
    };

    dispatch({ type: "ADD_RIDE", payload: newRide });
    dispatch({ type: "SET_ACTIVE_RIDE", payload: newRide });

    setTimeout(() => {
      const assignedDriver = mockDrivers.find(
        (d) => d.status === "active" && d.isOnline
      );
      if (assignedDriver) {
        const updatedRide: Ride = {
          ...newRide,
          status: "assigned",
          driverId: assignedDriver.id,
        };
        dispatch({ type: "UPDATE_RIDE", payload: updatedRide });
      }
    }, 3000);

    return newRide;
  };

  const updateRideStatus = (
    rideId: string,
    status: Ride["status"],
    driverId?: string
  ) => {
    const ride = state.rides.find((r) => r.id === rideId);
    if (ride) {
      const updatedRide: Ride = {
        ...ride,
        status,
        driverId: driverId || ride.driverId,
        startedAt: status === "started" ? new Date().toISOString() : ride.startedAt,
        completedAt:
          status === "completed" ? new Date().toISOString() : ride.completedAt,
      };
      dispatch({ type: "UPDATE_RIDE", payload: updatedRide });
      if (status === "completed" || status === "cancelled") {
        dispatch({ type: "SET_ACTIVE_RIDE", payload: null });
      }
    }
  };

  const setDriverOnline = (online: boolean) => {
    dispatch({ type: "SET_DRIVER_ONLINE", payload: online });
    if (online) {
      const pendingRequests = state.rides.filter((r) => r.status === "pending");
      dispatch({ type: "SET_PENDING_REQUESTS", payload: pendingRequests });
    } else {
      dispatch({ type: "SET_PENDING_REQUESTS", payload: [] });
    }
  };

  const acceptRide = (rideId: string) => {
    if (!state.currentDriver) return;
    updateRideStatus(rideId, "assigned", state.currentDriver.id);
    const ride = state.rides.find((r) => r.id === rideId);
    if (ride) {
      const updatedRide = {
        ...ride,
        status: "assigned" as const,
        driverId: state.currentDriver.id,
      };
      dispatch({ type: "SET_ACTIVE_RIDE", payload: updatedRide });
    }
    const remaining = state.pendingRideRequests.filter((r) => r.id !== rideId);
    dispatch({ type: "SET_PENDING_REQUESTS", payload: remaining });
  };

  const rejectRide = (rideId: string) => {
    const remaining = state.pendingRideRequests.filter((r) => r.id !== rideId);
    dispatch({ type: "SET_PENDING_REQUESTS", payload: remaining });
  };

  const startRide = (rideId: string) => {
    updateRideStatus(rideId, "started");
  };

  const endRide = (rideId: string) => {
    updateRideStatus(rideId, "completed");
  };

  const cancelRide = (rideId: string) => {
    updateRideStatus(rideId, "cancelled");
  };

  const getVehicleTypes = () => vehicleTypes.filter((v) => v.id === "sedan");

  const getDriverVehicle = () => {
    if (!state.currentDriver) return undefined;
    return mockVehicles.find((v) => v.driverId === state.currentDriver?.id);
  };

  const getDriverForRide = (driverId: string) => {
    return mockDrivers.find((d) => d.id === driverId);
  };

  const getVehicleForDriver = (driverId: string) => {
    return mockVehicles.find((v) => v.driverId === driverId);
  };

  const getUserRides = () => {
    if (!state.currentUser) return [];
    return state.rides
      .filter((r) => r.passengerId === state.currentUser?.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  };

  const getDriverRides = () => {
    if (!state.currentDriver) return [];
    return state.rides
      .filter((r) => r.driverId === state.currentDriver?.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  };

  const getDriverEarnings = () => {
    const driverRides = getDriverRides().filter(
      (r) => r.status === "completed"
    );
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - 7);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const today = driverRides
      .filter((r) => new Date(r.completedAt || r.createdAt) >= todayStart)
      .reduce((sum, r) => sum + r.fare * 0.8, 0);

    const week = driverRides
      .filter((r) => new Date(r.completedAt || r.createdAt) >= weekStart)
      .reduce((sum, r) => sum + r.fare * 0.8, 0);

    const month = driverRides
      .filter((r) => new Date(r.completedAt || r.createdAt) >= monthStart)
      .reduce((sum, r) => sum + r.fare * 0.8, 0);

    return {
      today: Math.round(today),
      week: Math.round(week),
      month: Math.round(month),
    };
  };

  const value: AppContextType = {
    ...state,
    loginAsPassenger,
    loginAsDriver,
    signUpAsPassenger,
    logout,
    bookRide,
    updateRideStatus,
    setDriverOnline,
    acceptRide,
    rejectRide,
    startRide,
    endRide,
    cancelRide,
    getVehicleTypes,
    getDriverVehicle,
    getDriverForRide,
    getVehicleForDriver,
    getUserRides,
    getDriverRides,
    getDriverEarnings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
