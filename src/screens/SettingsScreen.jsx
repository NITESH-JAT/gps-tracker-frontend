import React from 'react';
import { View, Text, TouchableOpacity, Alert, SafeAreaView, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { deleteTokenLocally } from '../services/authService';
import { clearAllOfflineData } from '../services/databaseService';

export default function SettingsScreen() {
  const { user, logout } = useAppStore();

  const handleLogout = async () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out of RAaHI GPS?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Log Out", 
          style: "destructive",
          onPress: async () => {
            await deleteTokenLocally();
            logout();
          }
        }
      ]
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      "Clear Offline Storage",
      "This will delete all unsynced trips on this device. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete Data", 
          style: "destructive",
          onPress: async () => {
            const success = await clearAllOfflineData();
            if (success) {
              Alert.alert("Success", "Offline storage has been cleared.");
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="px-6 pt-10">
        
        <Text className="text-3xl font-bold text-gray-800 mb-8">Settings</Text>

        {/* Profile Card */}
        <View className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-8 flex-row items-center">
          <View className="bg-blue-100 w-16 h-16 rounded-full items-center justify-center mr-4">
            <Text className="text-blue-600 text-2xl font-bold">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </Text>
          </View>
          <View>
            <Text className="text-xl font-bold text-gray-800">{user?.name || 'GPS User'}</Text>
            <Text className="text-gray-500">{user?.email || 'user@example.com'}</Text>
          </View>
        </View>

        {/* Data Management Section */}
        <Text className="text-gray-400 font-bold uppercase tracking-wider mb-3 ml-2">Data & Storage</Text>
        <View className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-8">
          <TouchableOpacity 
            onPress={handleClearCache}
            className="flex-row items-center justify-between p-5"
          >
            <View className="flex-row items-center">
              <View className="bg-orange-50 w-10 h-10 rounded-full items-center justify-center mr-3">
                <Ionicons name="trash-outline" size={20} color="#FB923C" />
              </View>
              <Text className="text-gray-800 font-semibold text-lg">Clear Offline Cache</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="gray" />
          </TouchableOpacity>
        </View>

        {/* Account Section */}
        <Text className="text-gray-400 font-bold uppercase tracking-wider mb-3 ml-2">Account</Text>
        <View className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <TouchableOpacity 
            onPress={handleLogout}
            className="flex-row items-center justify-between p-5"
          >
            <View className="flex-row items-center">
              <View className="bg-red-50 w-10 h-10 rounded-full items-center justify-center mr-3">
                <Ionicons name="log-out-outline" size={20} color="#EF4444" />
              </View>
              <Text className="text-red-500 font-semibold text-lg">Log Out</Text>
            </View>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}