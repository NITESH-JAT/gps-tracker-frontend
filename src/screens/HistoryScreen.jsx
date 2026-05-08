import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SQLite from 'expo-sqlite';
import { pullTripsFromCloud } from '../services/syncService';
import { useNavigation } from '@react-navigation/native';

const db = SQLite.openDatabaseSync('offline_gps.db');

export default function HistoryScreen() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  const fetchHistory = async () => {
    setLoading(true);
    try {
      await pullTripsFromCloud();

      const allTrips = await db.getAllAsync('SELECT * FROM local_trips ORDER BY startTime DESC');
      setTrips(allTrips);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const renderTripItem = ({ item }) => (
    <View className="bg-white p-5 rounded-2xl mb-4 shadow-sm border border-gray-100">
      <View className="flex-row justify-between items-start mb-3">
        <View>
          <Text className="text-gray-400 text-xs font-bold uppercase">Date</Text>
          <Text className="text-gray-800 font-bold">{new Date(item.startTime).toLocaleDateString()}</Text>
        </View>
        <View className={`px-2 py-1 rounded-md ${item.isSynced ? 'bg-green-100' : 'bg-orange-100'}`}>
          <Text className={`text-[10px] font-bold ${item.isSynced ? 'text-green-600' : 'text-orange-600'}`}>
            {item.isSynced ? 'SYNCED' : 'PENDING SYNC'}
          </Text>
        </View>
      </View>

      <View className="flex-row justify-center">
        <TouchableOpacity
          onPress={() => {
            console.log("Navigating to trip:", item.id);
            navigation.navigate('Map', { viewTripId: item.id });
          }}
          className="bg-blue-50 px-5 py-3 rounded-xl active:bg-blue-100"
        >
          <Text className="text-blue-600 font-bold">View Route</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50 px-6 pt-10">
      <View className="flex-row justify-between items-center mb-6">
        <Text className="text-3xl font-bold text-gray-800">History</Text>
        <TouchableOpacity onPress={fetchHistory}>
          <Text className="text-blue-600 font-bold">Refresh</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color="#2563EB" />
      ) : (
        <FlatList
          data={trips}
          keyExtractor={(item) => item.id}
          renderItem={renderTripItem}
          ListEmptyComponent={<Text className="text-center text-gray-400 mt-10">No trips recorded yet.</Text>}
        />
      )}
    </SafeAreaView>
  );
}