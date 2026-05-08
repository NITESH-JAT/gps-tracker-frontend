import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import MapView, { Polyline, Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { useAppStore } from '../store/useAppStore';
import { startLocalTrip, endLocalTrip } from '../services/databaseService';
import { startTrackingLocation, stopTrackingLocation } from '../services/locationService';
import { syncOfflineData } from '../services/syncService';
import { calculateDistance } from '../utils/haversine';

export default function DashboardScreen() {
  const {
    isTracking, startTracking, stopTracking,
    currentSpeed, totalDistance, routeCoordinates,
    startPoint, endPoint
  } = useAppStore();

  const [duration, setDuration] = useState(0);
  const [initialRegion, setInitialRegion] = useState(null);


  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({});
      setInitialRegion({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    })();
  }, []);

  useEffect(() => {
    let interval;
    if (isTracking) {
      interval = setInterval(() => setDuration((d) => d + 1), 1000);
    } else {
      clearInterval(interval);
      setDuration(0);
    }
    return () => clearInterval(interval);
  }, [isTracking]);

  const handleStartTracking = async () => {
    const tripId = await startLocalTrip();
    if (tripId && await startTrackingLocation(tripId)) {
      startTracking(tripId);
    }
  };

  const handleStopTracking = async () => {
      stopTrackingLocation();
      let finalDistance = totalDistance;
      if (finalDistance === 0 && startPoint && currentLocation) {
        finalDistance = calculateDistance(
          startPoint.latitude, startPoint.longitude,
          currentLocation.latitude, currentLocation.longitude
        );
      }
      await endLocalTrip(currentTripId, finalDistance);
      stopTracking();

      Alert.alert('Trip Saved', 'Syncing with cloud...', [{ text: 'OK' }]);
      await syncOfflineData(); 
    };

  return (
    <View className="flex-1 bg-white">
      <View className="flex-[6]">
        {initialRegion && (
          <MapView
            className="flex-1"
            initialRegion={initialRegion}
            showsUserLocation={true}
            followsUserLocation={isTracking}
          >
            {/* Route Line */}
            {routeCoordinates.length > 0 && (
              <Polyline 
                coordinates={routeCoordinates} 
                strokeColor="#FB923C"
                strokeWidth={6} 
              />
            )}

            {/* Start Pin */}
            {startPoint && (
              <Marker 
                coordinate={startPoint}
                title="Starting Point"
                pinColor="#22C55E"
              />
            )}

            {/* End Pin */}
            {!isTracking && endPoint && (
              <Marker 
                coordinate={endPoint}
                title="Destination"
                pinColor="#EF4444"
              />
            )}
          </MapView>
        )}
      </View>

      <View className="flex-[4] bg-white rounded-t-3xl -mt-6 shadow-2xl px-6 pt-8 pb-10">
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-2xl font-bold text-gray-800">Live Trip</Text>
          <Text className={`font-bold ${isTracking ? 'text-orange-500' : 'text-gray-400'}`}>
            {isTracking ? 'TRACKING ON' : 'READY'}
          </Text>
        </View>

        <View className="flex-row justify-between bg-orange-50 rounded-2xl p-5 mb-6 border border-orange-100">
          <View className="items-center w-1/3">
            <Text className="text-orange-400 text-xs font-bold uppercase mb-1">Time</Text>
            <Text className="text-xl font-black text-gray-800">
                {Math.floor(duration / 60)}:{ (duration % 60).toString().padStart(2, '0') }
            </Text>
          </View>
          <View className="items-center w-1/3">
            <Text className="text-orange-400 text-xs font-bold uppercase mb-1">Distance</Text>
            <Text className="text-xl font-black text-gray-800">{totalDistance.toFixed(2)}km</Text>
          </View>
          <View className="items-center w-1/3">
            <Text className="text-orange-400 text-xs font-bold uppercase mb-1">Speed</Text>
            <Text className="text-xl font-black text-gray-800">{currentSpeed}km/h</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={isTracking ? () => { stopTrackingLocation(); stopTracking(); } : handleStartTracking}
          className={`w-full py-5 rounded-2xl items-center ${isTracking ? 'bg-red-500' : 'bg-orange-500'}`}
        >
          <Text className="text-white text-xl font-black italic">
            {isTracking ? 'STOP TRACKING' : 'START JOURNEY'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}