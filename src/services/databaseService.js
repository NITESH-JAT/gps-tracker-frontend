import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';

const db = SQLite.openDatabaseSync('offline_gps.db');

export const initLocalDB = async () => {
  try {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS local_trips (
        id TEXT PRIMARY KEY,
        startTime TEXT NOT NULL,
        endTime TEXT,
        totalDistance REAL DEFAULT 0,
        isSynced INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS local_locations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tripId TEXT NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        timestamp TEXT NOT NULL,
        accuracy REAL,
        isSynced INTEGER DEFAULT 0,
        FOREIGN KEY (tripId) REFERENCES local_trips (id) ON DELETE CASCADE
      );
    `);
    console.log('[Local DB] Offline storage initialized and ready.');
  } catch (error) {
    console.error('[Local DB] Failed to setup offline storage:', error);
  }
};


export const startLocalTrip = async () => {
  const tripId = Crypto.randomUUID();
  const startTime = new Date().toISOString();

  try {
    await db.runAsync(
      'INSERT INTO local_trips (id, startTime, isSynced) VALUES (?, ?, 0)',
      [tripId, startTime]
    );
    return tripId;
  } catch (error) {
    console.error('[Local DB] Failed to create local trip:', error);
    return null;
  }
};


export const saveLocalLocation = async (tripId, lat, lng, timestamp, accuracy) => {
  if (!tripId) return;

  try {
    await db.runAsync(
      'INSERT INTO local_locations (tripId, latitude, longitude, timestamp, accuracy, isSynced) VALUES (?, ?, ?, ?, ?, 0)',
      [tripId, lat, lng, timestamp, accuracy]
    );
  } catch (error) {
    console.error('[Local DB] Failed to save location:', error);
  }
};

export const endLocalTrip = async (tripId, finalDistance) => {
  if (!tripId) return;
  const endTime = new Date().toISOString();

  try {
    await db.runAsync(
      'UPDATE local_trips SET endTime = ?, totalDistance = ? WHERE id = ?',
      [endTime, finalDistance, tripId]
    );
    console.log(`[Local DB] Trip ${tripId} ended. Distance saved: ${finalDistance}`);
  } catch (error) {
    console.error('[Local DB] Failed to end local trip:', error);
  }
};


export const clearAllOfflineData = async () => {
  try {
    await db.runAsync('DELETE FROM local_trips');
    await db.runAsync('DELETE FROM local_locations');
    console.log('[Local DB] All offline data cleared.');
    return true;
  } catch (error) {
    console.error('[Local DB] Failed to clear data:', error);
    return false;
  }
};