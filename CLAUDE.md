# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Alemx is a React Native social media application (v0.81.4) that combines posts, stories, reels, messaging, and wallet features. The app uses React 19.1.0, TypeScript, and NativeWind (Tailwind CSS for React Native) for styling.

## Development Setup

### Initial Setup
```bash
# Install dependencies
yarn install

# iOS: Install Ruby bundler and CocoaPods
bundle install
bundle exec pod install

# OR use the shorthand
yarn pod:install
```

### Running the App
```bash
# Start Metro bundler
yarn start

# Run on Android
yarn android

# Run on iOS
yarn ios
```

### Testing and Quality
```bash
# Run tests
yarn test

# Lint code
yarn lint

# Clean Android build
yarn android:clean
```

## Architecture

### State Management
The app uses **multiple state management solutions**:
- **Redux Toolkit** (`@store/redux/`) - Handles chat-related state (MirrorFly SDK integration)
  - Chat messages, roaster data, recent chats, typing status
  - Redux store located at `src/store/redux/store.js`
- **Zustand** - User authentication, deeplinks, UI state
  - User store (`src/store/user.ts`)
  - Deeplink store (`src/store/deeplink.ts`)
  - Link authentication (`src/store/link.ts`)
- **React Query** (`@tanstack/react-query`) - Server state and data fetching
  - Query client configured in `lib/utils/query-client`

### Navigation Structure
The app uses **React Navigation v7** with a hybrid approach:
- Root container (`src/navigation/container/index.tsx`) determines initial route based on auth state
- **AuthStack** - Authentication flows (login, register, OTP, password reset)
- **BottomTabs** - Main app navigation after login:
  - Home (posts feed)
  - ReelsStack (short video content)
  - Chats (MirrorFly messaging)
  - Wallet
- **Modal/Stack screens** - Stories, Gallery, Profiles (MyProfile, PublicProfile), Notifications, Post detail, Add/Edit content

Navigation ref is exported from `lib/utils/navigation` for imperative navigation.

### Path Aliases
Configured in both `tsconfig.json` and `babel.config.js`:
- `@app/*` → `src/*`
- `@components/*` → `src/components/*`
- `@hooks/*` → `src/hooks/*`
- `@lib/*` → `src/lib/*`
- `@navigation/*` → `src/navigation/*`
- `@services/*` → `src/services/*`
- `@store/*` → `src/store/*`
- `@types/*` → `src/types/*`
- `assets/*` → `assets/*`

### Key Directories
- **`src/components/`** - Reusable UI components organized by feature (post, chat, story, form, etc.)
- **`src/navigation/`** - Navigation structure with bottom-tabs, stacks, and 100+ screen components
- **`src/services/`** - API service layers organized by domain (posts, reels, stories, user, wallet, etc.)
- **`src/lib/`** - Shared utilities, configurations, constants, and platform-specific helpers
  - `lib/storage/` - MMKV-based encrypted storage
  - `lib/utils/` - Common utilities (query-client, FCM messaging, user helpers, navigation ref)
  - `lib/validations/` - Form validation schemas (likely Yup/Zod)
  - `lib/constants/` - App-wide constants
- **`src/types/`** - TypeScript type definitions (navigation, services, enums, forms)
- **`src/walletFeature/`** - Wallet functionality with its own modal/toast providers

### Styling
- **NativeWind v4** is used for Tailwind-style utility classes in React Native
- Global styles in `global.css`
- Configuration in `tailwind.config.js`
- Color constants in `lib/colors/`
- Custom navigation theme in `lib/nav-theme/`

### Environment Variables
- Environment variables are configured in `.env`, `.env.development`, and `.env.production`
- Template available in `.env.template`
- Accessed via `@env` using `react-native-dotenv`
- NEVER commit actual `.env` files with secrets

### Native Dependencies
The app integrates many native modules:
- **Media**: Camera (`react-native-vision-camera`), Image Picker, Video, Audio Recording, Photo/Video Editor SDKs
- **Firebase**: Crashlytics, Cloud Messaging (FCM for push notifications)
- **Authentication**: Apple Auth, Google Sign-In, Facebook SDK
- **Storage**: MMKV (encrypted), Keychain, Realm
- **Maps & Location**: `react-native-maps`, geolocation
- **Payment/Wallet**: Custom wallet feature
- **Animations**: Reanimated v4, Moti, Skia

After installing new native dependencies, always run:
```bash
yarn pod:install  # iOS
yarn android:clean && yarn android  # Android if needed
```

### Important Implementation Details

#### Deep Linking
- Custom URL scheme: `alemx://`
- Universal links: `alemx.app.link/`
- Handles OAuth callbacks, reel sharing, and post sharing
- Deep link state managed in `src/store/deeplink.ts`
- Configuration in `lib/linking/` and `APP_LINKING` in `App.tsx`

#### Push Notifications
- FCM (Firebase Cloud Messaging) for both iOS and Android
- Foreground notifications handled in `lib/utils/fcm-messaging`
- Token management in `lib/utils/fcm-token-manager`
- Background notification handler set up in `RootContainer`
- Notifee library (`@notifee/react-native`) for local notifications

#### Patch Management
- Uses `patch-package` to maintain local patches for npm dependencies
- Patches stored in `/patches` directory
- Automatically applied via `postinstall` script

## Testing Notes
- Jest configured for unit tests
- Test files in `__tests__/` directory
- Run single test: `yarn test <test-file-pattern>`

## Common Pitfalls
- **Metro bundler cache issues**: Clear with `yarn start --reset-cache`
- **iOS build failures**: Try cleaning derived data and re-running `bundle exec pod install`
- **Android build failures**: Run `yarn android:clean` first
- **TypeScript path alias issues**: Ensure both `tsconfig.json` and `babel.config.js` are in sync
- **Native module linking**: New native dependencies require pod install (iOS) and potentially a clean build (Android)

## Code Patterns
- Components use TypeScript with strict mode enabled
- Styling primarily done with NativeWind utility classes
- Navigation uses typed params via `RootStackParamList` in `types/navigation`
- API calls go through service layers in `src/services/`
- React Query hooks for data fetching (prefer over direct API calls in components)
- Zustand stores for lightweight client state, Redux for complex chat state
