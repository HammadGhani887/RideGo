# RideGo - Ride-Hailing Platform

## Overview
RideGo is a comprehensive ride-hailing mobile application built with React Native and Expo. The app provides separate experiences for passengers and drivers, with mock data for demonstration purposes.

## Current State
- Fully functional MVP with passenger and driver experiences
- Mock authentication system with local storage persistence
- Complete ride booking flow with status tracking
- Driver dashboard with ride request management
- Earnings tracking for drivers

## Project Architecture

### Directory Structure
```
/
├── App.tsx                    # Main app entry with providers
├── app.json                   # Expo configuration
├── assets/
│   └── images/
│       ├── icon.png           # App icon
│       ├── splash-icon.png    # Splash screen icon
│       ├── vehicles/          # Vehicle type icons
│       ├── markers/           # Map marker icons
│       └── illustrations/     # Empty state images
├── components/
│   ├── Button.tsx            # Reusable button component
│   ├── Card.tsx              # Card component with elevation
│   ├── ErrorBoundary.tsx     # Error boundary wrapper
│   ├── ErrorFallback.tsx     # Error fallback UI
│   ├── HeaderTitle.tsx       # Custom header title
│   ├── ScreenScrollView.tsx  # Safe area scroll view
│   ├── ScreenFlatList.tsx    # Safe area flat list
│   ├── ScreenKeyboardAwareScrollView.tsx
│   ├── Spacer.tsx
│   ├── ThemedText.tsx        # Themed text component
│   └── ThemedView.tsx        # Themed view component
├── constants/
│   └── theme.ts              # Design system tokens
├── context/
│   └── AppContext.tsx        # Global app state management
├── data/
│   └── mockData.ts           # Mock data for rides, users, drivers
├── hooks/
│   ├── useColorScheme.ts     # Color scheme with persistence
│   ├── useScreenInsets.ts    # Safe area insets helper
│   └── useTheme.ts           # Theme hook
├── navigation/
│   ├── RootNavigator.tsx     # Root navigation stack
│   ├── PassengerTabNavigator.tsx  # Passenger bottom tabs
│   ├── DriverTabNavigator.tsx     # Driver bottom tabs
│   └── screenOptions.ts      # Common screen options
└── screens/
    ├── auth/
    │   ├── LoginScreen.tsx
    │   └── SignUpScreen.tsx
    ├── passenger/
    │   ├── PassengerHomeScreen.tsx
    │   ├── ActivityScreen.tsx
    │   ├── PassengerProfileScreen.tsx
    │   ├── NotificationsScreen.tsx
    │   └── RideTrackingScreen.tsx
    └── driver/
        ├── DriverDashboardScreen.tsx
        ├── EarningsScreen.tsx
        ├── DriverProfileScreen.tsx
        └── ActiveRideScreen.tsx
```

### Key Features

#### Passenger App
- Login/Signup with role selection
- Home screen with pickup/dropoff location input
- Vehicle type selection (Bike, Car, Sedan, Van)
- Dynamic fare estimation
- Ride booking with status tracking
- Live ride tracking (mock)
- Ride history
- Profile management
- Notifications
- Dark mode support

#### Driver App
- Driver login
- Online/Offline toggle
- Dashboard with ride requests
- Accept/Reject ride functionality
- Active ride management
- Earnings tracking
- Profile with vehicle info
- Dark mode support

### State Management
- React Context API with reducer pattern
- AsyncStorage for data persistence
- Session restoration on app launch

### Design System
- Primary Blue: #2563EB
- Accent Yellow: #FBBF24
- Full light/dark mode support
- iOS Liquid Glass design aesthetic

## User Preferences
- Clean, modern UI
- Card-based layouts
- Blue/Yellow color palette
- Mobile-first design

## Running the App
```bash
npm install
npm run dev
```

## Recent Changes
- December 4, 2024: Initial MVP release with passenger and driver apps
