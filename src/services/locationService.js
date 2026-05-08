import * as Location from 'expo-location';
import { saveLocalLocation } from './databaseService';
import { useAppStore } from '../store/useAppStore';
import { calculateDistance } from '../utils/haversine';

let locationSubscription = null;

export const startTrackingLocation = async (tripId) => {

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
        console.error('Permission to access location was denied');
        return false;
    }

    console.log('Starting location tracking...');

    locationSubscription = await Location.watchPositionAsync(
        {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000,
        distanceInterval: 5,
        },
        (location) => {
        const { latitude, longitude, accuracy, speed } = location.coords;
        const timestamp = new Date(location.timestamp).toISOString();

        // Save offline to SQLite
        saveLocalLocation(tripId, latitude, longitude, timestamp, accuracy);
        const state = useAppStore.getState();
        
        // Calculate incremental distance
        let addedDistance = 0;
        if (state.currentLocation) {
            addedDistance = calculateDistance(
            state.currentLocation.latitude,
            state.currentLocation.longitude,
            latitude,
            longitude
            );
        }

        const speedKmh = speed && speed > 0 ? (speed * 3.6).toFixed(1) : 0;

        // Update the Dashboard UI via Zustand
        state.updateLocationMetrics(
            { latitude, longitude },
            speedKmh,
            addedDistance
        );
        }
    );

    return true;
    };

    export const stopTrackingLocation = () => {
    if (locationSubscription) {
        locationSubscription.remove();
        locationSubscription = null;
        console.log('Tracking stopped.');
    }
};