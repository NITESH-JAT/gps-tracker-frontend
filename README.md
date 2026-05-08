# GPS Frontend

A React Native Expo app for GPS trip tracking, offline data storage, and route visualization.

## Key Features

- Live GPS tracking with route display on a map
- Start and stop journey tracking with elapsed time, distance, and speed
- Offline storage using SQLite for trip points and local route history
- Automatic sync when network connectivity returns
- Historical route viewer to load previously saved trips
- Expo-based mobile app with Android, iOS, and web support

## Tech Stack

- Expo SDK
- React Native
- React Navigation (bottom tabs + native stack)
- NativeWind / Tailwind CSS for styling
- `expo-location` for location tracking
- `react-native-maps` for map rendering
- `expo-sqlite` for offline trip storage
- `@react-native-community/netinfo` for connectivity detection
- Zustand for app state management

## Project Structure

- `App.js` - initializes app, local DB, and connectivity sync listener
- `index.js` - app entry point
- `src/navigation/` - app navigation flow
- `src/screens/` - main app screens: auth, dashboard, history, map, settings
- `src/services/` - services for auth, database, location tracking, and sync
- `src/store/` - global app state with Zustand
- `src/utils/` - helper utilities like distance calculation

## Getting Started

### Prerequisites

- Node.js
- Yarn or npm
- Expo CLI installed globally (`npm install -g expo-cli`)

### Install dependencies

```bash
npm install
```

or

```bash
yarn install
```

### Run the app

For Expo web:

```bash
npm run web
```

For Android:

```bash
npm run android
```

For iOS:

```bash
npm run ios
```

### Build with EAS

This project includes an `eas.json` config for Expo Application Services builds.

```bash
eas build -p android --profile preview
```

## Notes

- Location permissions are requested at runtime.
- Trip data is stored locally and may be synced when the device regains internet access.
- Map-based features require valid location data and may need network access for map tiles.

## Customization

- Update `app.json` metadata, app icon, or splash assets in `assets/`
- Adjust tracking behavior in `src/services/locationService.js`
- Add new screens or navigation flows in `src/navigation/`

## License

This repository is provided as-is. Update the license section to reflect your project policy.
