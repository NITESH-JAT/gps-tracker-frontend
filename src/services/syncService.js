import * as SQLite from 'expo-sqlite';
import { BASE_URL } from '../utils/apiConfig';
import { useAppStore } from '../store/useAppStore';

const db = SQLite.openDatabaseSync('offline_gps.db');

export const syncOfflineData = async () => {
  const { userToken } = useAppStore.getState();
  if (!userToken) return;

  try {
    // Get all unsynced trips
    const unsyncedTrips = await db.getAllAsync('SELECT * FROM local_trips WHERE isSynced = 0');

    for (const trip of unsyncedTrips) {
      // Get all locations for this specific trip
      const locations = await db.getAllAsync(
        'SELECT latitude, longitude, timestamp, accuracy FROM local_locations WHERE tripId = ?',
        [trip.id]
      );

      // Push to your Render Backend
      const response = await fetch(`${BASE_URL}/syncTrip`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`
        },
        body: JSON.stringify({
          trip: {
            id: trip.id,
            startTime: trip.startTime,
            endTime: trip.endTime,
            totalDistance: trip.totalDistance
          },
          locationBatch: locations
        })
      });

      const result = await response.json();

      if (result.success) {
        // Mark as synced locally so we don't send it again
        await db.runAsync('UPDATE local_trips SET isSynced = 1 WHERE id = ?', [trip.id]);
        console.log(`[SYNC] Trip ${trip.id} synced successfully!`);
      }
    }
  } catch (error) {
    console.error('[SYNC ERROR]', error);
  }
};

export const pullTripsFromCloud = async () => {
  const { userToken } = useAppStore.getState();
  if (!userToken) return;

  try {
    const response = await fetch(`${BASE_URL}/myTrips`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    
    const result = await response.json();

    if (result.success && result.data) {

      for (const trip of result.data) {

        await db.runAsync(`
          INSERT OR IGNORE INTO local_trips (id, startTime, endTime, totalDistance, isSynced)
          VALUES (?, ?, ?, ?, 1)
        `, [
          trip.id, 
          trip.start_time, 
          trip.end_time, 
          trip.total_distance || 0
        ]);
      }
      console.log('[SYNC] Successfully pulled past trips from cloud to local SQLite.');
    }
  } catch (error) {
    console.error('[SYNC ERROR] Failed to pull trips from cloud:', error);
  }
};