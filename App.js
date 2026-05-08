import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { initLocalDB } from './src/services/databaseService';
import NetInfo from "@react-native-community/netinfo";
import { syncOfflineData } from './src/services/syncService';

export default function App() {
  useEffect(() => {
  initLocalDB();

  // Listen for internet connection coming back
  const unsubscribe = NetInfo.addEventListener(state => {
    if (state.isConnected) {
      console.log("Internet is back! Syncing...");
      syncOfflineData();
    }
  });

  return () => unsubscribe();
}, []);

  return (
    <SafeAreaProvider>
      <AppNavigator />
    </SafeAreaProvider>
  );
}