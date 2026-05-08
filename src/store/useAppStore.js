import { create } from 'zustand';

export const useAppStore = create((set) => ({
  user: null,
  userToken: null,
  isAuthenticated: false,

  isTracking: false,
  currentTripId: null,
  currentLocation: null,
  currentSpeed: 0,
  totalDistance: 0,
  routeCoordinates: [],

  startPoint: null,
  endPoint: null,

  login: (userData, token) => set({ user: userData, userToken: token, isAuthenticated: true }),
  logout: () => set({ user: null, userToken: null, isAuthenticated: false }),
  
  startTracking: (tripId) => set({ 
    isTracking: true, 
    currentTripId: tripId, 
    totalDistance: 0, 
    routeCoordinates: [],
    startPoint: null,
    endPoint: null
  }),
  
  stopTracking: () => set((state) => ({ 
    isTracking: false, 
    currentTripId: null, 
    currentSpeed: 0,
    endPoint: state.currentLocation
  })),
  
  updateLocationMetrics: (location, speed, distance) => set((state) => ({
    currentLocation: location,
    currentSpeed: speed,
    totalDistance: state.totalDistance + distance,
    routeCoordinates: [...state.routeCoordinates, location],
    startPoint: state.startPoint ? state.startPoint : location
  }))
}));