import React, { useState, useEffect } from 'react';
import { View, TextInput, TouchableOpacity, Text } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('offline_gps.db');

export default function MapScreen() {
  const route = useRoute();
  const navigation = useNavigation();

  const viewTripId = route.params?.viewTripId;

  const [searchQuery, setSearchQuery] = useState('');
  const [pastRoute, setPastRoute] = useState([]);
  const [region, setRegion] = useState({
    latitude: 22.3072, 
    longitude: 73.1812,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  // If a viewTripId is passed, fetch its coordinates from SQLite
  useEffect(() => {
    const fetchPastRoute = async () => {
      if (viewTripId) {
        try {
          const locations = await db.getAllAsync(
            'SELECT latitude, longitude FROM local_locations WHERE tripId = ? ORDER BY timestamp ASC',
            [viewTripId]
          );

          if (locations.length > 0) {
            setPastRoute(locations);
            setRegion({
              latitude: locations[0].latitude,
              longitude: locations[0].longitude,
              latitudeDelta: 0.02,
              longitudeDelta: 0.02,
            });
          }
        } catch (error) {
          console.error("Failed to load past route:", error);
        }
      } else {
        setPastRoute([]);
      }
    };

    fetchPastRoute();
  }, [viewTripId]);

  return (
    <View className="flex-1">

      <View className="absolute top-12 left-6 right-6 z-10 flex-row bg-white rounded-2xl shadow-lg border border-gray-100 p-2 items-center">
        {viewTripId ? (

          <TouchableOpacity
            onPress={() => navigation.setParams({ viewTripId: null })}
            className="p-2"
          >
            <Ionicons name="arrow-back" size={24} color="gray" />
          </TouchableOpacity>
        ) : (
          <Ionicons name="search" size={20} color="gray" className="ml-2" />
        )}
        
        <TextInput
          placeholder={viewTripId ? "Viewing Past Route" : "Search for a place..."}
          editable={!viewTripId}
          className="flex-1 px-3 py-2 text-gray-800 font-medium"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        
        {!viewTripId && (
          <TouchableOpacity className="bg-orange-500 p-2 rounded-xl">
            <Ionicons name="arrow-forward" size={20} color="white" />
          </TouchableOpacity>
        )}
      </View>

      <MapView 
        className="flex-1"
        region={region}
        showsUserLocation={!viewTripId}
        showsMyLocationButton={!viewTripId}
      >
        {/* past route */}
        {pastRoute.length > 0 && (
          <>
            <Polyline 
              coordinates={pastRoute} 
              strokeColor="#2563EB"
              strokeWidth={5}
            />

            <Marker coordinate={pastRoute[0]} title="Start" pinColor="#22C55E" />

            <Marker coordinate={pastRoute[pastRoute.length - 1]} title="End" pinColor="#EF4444" />
          </>
        )}
      </MapView>

      <View className="absolute bottom-10 left-6 right-6 bg-white p-4 rounded-2xl shadow-lg">
        <Text className="text-gray-400 text-xs font-bold mb-1">
          {viewTripId ? 'ROUTE VIEWER' : 'OFFLINE MODE'}
        </Text>
        <Text className="text-gray-800 font-medium">
          {viewTripId ? 'Displaying historical trip data from SQLite.' : 'Map data for Vadodara is cached.'}
        </Text>
      </View>
    </View>
  );
}