# Design Guidelines: Ride-Hailing Platform

## Architecture Decisions

### Authentication
**All Three Apps (Passenger, Driver, Admin):**
- Use **mock authentication** with local state persistence
- Login/Signup flow with email/password UI (non-functional backend)
- Store mock user session in AsyncStorage/localStorage
- Each app requires separate login flows (no shared auth between passenger/driver)

**Profile Screens:**
- Passenger: Editable avatar (generate 3 preset avatars: professional commuter, student, business traveler), name, phone, email, saved addresses
- Driver: Avatar (generate 3 preset avatars: professional driver variations), name, phone, vehicle info, license number (display only)
- Admin: Simple admin avatar, name, role display

**Settings:**
- Logout button (confirmation alert: "Are you sure you want to log out?")
- Theme toggle (Light/Dark mode)
- Notification preferences
- For Driver: Account deletion under Settings > Account > Delete (double confirmation)

### Navigation Architecture

**Passenger Mobile App:**
- **Tab Navigation (4 tabs):**
  1. Home (booking screen)
  2. Activity (ride history)
  3. Profile
  4. Notifications
- **Floating Action Button:** Positioned above the tab bar for "Book Ride" (primary action)
- **Modal Screens:** Active ride tracking, booking confirmation, vehicle selection

**Driver Mobile App:**
- **Tab Navigation (3 tabs):**
  1. Dashboard (center tab - main screen)
  2. Earnings
  3. Profile
- **Toggle in Header:** Online/Offline status toggle on Dashboard
- **Modal Screens:** Ride request card (accept/reject), active ride details
- **Stack Screens:** Ride history, document uploads

**Admin Web Panel:**
- **Drawer Navigation:**
  - Dashboard (default)
  - Manage Drivers
  - Manage Vehicles
  - Manage Rides
  - Pricing Settings
  - Notifications
- **Responsive:** Collapse to hamburger menu on mobile/tablet

## Design System

### Color Palette
**Primary Colors:**
- Primary Blue: #2563EB (main actions, active states)
- Primary Yellow: #FBBF24 (accents, highlights, driver status)
- Background: #FFFFFF (light mode), #1F2937 (dark mode)
- Surface: #F9FAFB (light mode), #374151 (dark mode)

**Semantic Colors:**
- Success: #10B981 (ride completed, online status)
- Warning: #F59E0B (pending, arriving)
- Error: #EF4444 (rejected, offline)
- Info: #3B82F6 (started ride)

**Text Colors:**
- Primary Text: #111827 (light mode), #F9FAFB (dark mode)
- Secondary Text: #6B7280
- Disabled: #9CA3AF

### Typography
**Font Family:** System default (SF Pro for iOS, Roboto for Android)

**Text Styles:**
- Display: 32px, Bold (onboarding, empty states)
- H1: 24px, Bold (screen titles)
- H2: 20px, Semibold (section headers)
- H3: 18px, Semibold (card titles)
- Body: 16px, Regular (main content)
- Caption: 14px, Regular (labels, metadata)
- Small: 12px, Regular (timestamps, disclaimers)

### Spacing Scale
- xs: 4px
- sm: 8px
- md: 12px
- lg: 16px
- xl: 24px
- 2xl: 32px
- 3xl: 48px

## Screen Specifications

### Passenger: Home Screen
**Purpose:** Enter locations and book rides
**Layout:**
- **Header:** Transparent, no title, hamburger menu (left), notification bell (right)
- **Top Safe Area Inset:** headerHeight + Spacing.xl
- **Bottom Safe Area Inset:** tabBarHeight + Spacing.xl
- **Main Content:** Scrollable view
  - Map preview (mock static image with polyline) - 40% screen height
  - Pickup/Drop location input cards (white cards with shadow)
  - Vehicle type selection (horizontal scrollable cards)
  - Fare estimate card (prominent, yellow accent)
  - "Book Now" button (full width, primary blue, bottom of scroll)
- **Floating Elements:** Current location button (bottom-right, above tab bar)
  - Shadow: offset (0, 2), opacity 0.10, radius 2

### Passenger: Active Ride Tracking (Modal)
**Purpose:** Monitor ride in progress
**Layout:**
- **Header:** Custom header with "Cancel Ride" (left, red), ride status badge (center)
- **Top Safe Area Inset:** insets.top + Spacing.xl
- **Bottom Safe Area Inset:** insets.bottom + Spacing.xl
- **Main Content:** Non-scrollable
  - Full-screen map (70% height)
  - Bottom sheet with driver info card:
    - Driver avatar, name, rating, vehicle details
    - ETA, distance, estimated arrival time
    - Call driver button, chat button (icons)
- **Progress Indicator:** Linear progress bar showing ride stages

### Driver: Dashboard Screen
**Purpose:** View and manage ride requests
**Layout:**
- **Header:** Default navigation, "Dashboard" title (center), Online/Offline toggle switch (right)
- **Top Safe Area Inset:** Spacing.xl
- **Bottom Safe Area Inset:** tabBarHeight + Spacing.xl
- **Main Content:** List view (FlatList)
  - Daily earnings summary card (top, yellow background)
  - Active ride request cards (if any) with Accept/Reject buttons
  - "No active rides" empty state with illustration
- **Components:** 
  - Ride request card: passenger info, pickup/drop, estimated distance
  - Action buttons: Accept (green), Reject (gray outline)

### Driver: Active Ride Screen (Modal)
**Purpose:** Manage ongoing ride
**Layout:**
- **Header:** Custom, "End Ride" button (right, red)
- **Main Content:** Similar to passenger tracking
  - Map with route
  - Passenger info card (bottom sheet)
  - "Start Ride" / "End Ride" button (primary blue, full width)

### Admin: Dashboard (Web)
**Purpose:** Overview of platform metrics
**Layout:**
- **Sidebar:** Drawer navigation (left, 240px width)
- **Header:** "Dashboard" title, admin avatar (right)
- **Main Content:** Grid layout (responsive)
  - Stat cards: Total Drivers, Total Rides, Active Trips, Revenue (4 columns on desktop, 2 on tablet, 1 on mobile)
  - Charts section: Rides over time (line chart), Driver distribution (pie chart)
  - Recent activity table

### Admin: Manage Drivers (Web)
**Purpose:** CRUD operations for drivers
**Layout:**
- **Header:** "Manage Drivers" title, "Add Driver" button (right, primary blue)
- **Main Content:** 
  - Search bar and filters (top)
  - Data table with columns: Avatar, Name, Phone, Vehicle, Status, Actions
  - Pagination controls (bottom)
- **Modal:** Driver form (add/edit) with fields for name, phone, vehicle details, document uploads

## Component Specifications

### Cards
- Background: White (light mode), #374151 (dark mode)
- Border radius: 12px
- Padding: Spacing.lg
- Shadow (non-floating): offset (0, 1), opacity 0.05, radius 2

### Buttons
**Primary:**
- Background: Primary Blue, Text: White, Height: 48px, Border radius: 8px
- Pressed: Opacity 0.8
**Secondary:**
- Border: 1px Primary Blue, Text: Primary Blue, Background: Transparent
- Pressed: Background Blue with 0.1 opacity
**Floating Action Button:**
- Size: 56x56px, Border radius: 28px, Background: Primary Yellow
- Icon: Plus or booking icon (white)
- Shadow: offset (0, 2), opacity 0.10, radius 2
- Pressed: Scale 0.95

### Form Inputs
- Height: 48px, Border radius: 8px
- Border: 1px #E5E7EB, Focus border: Primary Blue
- Padding: Spacing.md horizontal
- Label above input (Caption size)

### Vehicle Type Cards (Horizontal Scroll)
- Size: 100x120px per card
- Selected: Border 2px Primary Blue, Background: Blue with 0.05 opacity
- Unselected: Border 1px #E5E7EB
- Icon (generated vehicle asset), vehicle name, capacity

## Required Assets
Generate the following custom assets:
1. **Vehicle Type Icons (4):** Bike, Car, Sedan, Van - minimalist line art style, blue color
2. **Passenger Avatars (3):** Professional commuter, student, business traveler - illustrated style matching transport theme
3. **Driver Avatars (3):** Professional driver variations - illustrated style
4. **Empty State Illustrations (3):** No rides, no earnings, no drivers - simple, friendly illustrations
5. **Map Markers (2):** Pickup pin (blue), drop-off pin (yellow) - custom pin designs

## Accessibility
- Minimum touch target: 44x44px
- Color contrast ratio: 4.5:1 for text, 3:1 for UI components
- Screen reader labels for all interactive elements
- Focus indicators for keyboard navigation (web admin)
- Dynamic type support (respect system font size settings)