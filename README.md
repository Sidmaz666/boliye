# Boliye - Audio Transcriber App

A React Native/Expo application for transcribing and translating audio files using the Whisper ASR API. Users can record audio or upload audio files, configure transcription parameters, and save transcriptions locally with full history management.

## Features

- **Audio Input**: Record audio directly in the app or upload audio files (wav, mp3, m4a, ogg, flac, webm)
- **Flexible Parameters**: Configure transcription settings including:
  - Task type (Transcribe or Translate to English)
  - Language selection (30+ languages with auto-detect)
  - Voice Activity Detection (VAD) filter
  - Word timestamps
  - Temperature control
  - Optional initial prompt
- **Native Storage**: All transcriptions and audio files are saved locally on the device
- **History Management**: View, play, and manage all previous transcriptions
- **Detailed Results**: View full transcription text with segment-level details
- **Audio Playback**: Play back original audio files from history
- **Optimistic Updates**: Immediate UI feedback for all operations

## Project Structure

```
boliye/
├── app/                    # Expo Router screens
│   ├── (tabs)/
│   │   ├── index.tsx      # Main transcription screen
│   │   ├── history.tsx    # History/list screen
│   │   └── _layout.tsx    # Tab navigation layout
│   ├── modal.tsx          # Transcription detail modal
│   └── _layout.tsx        # Root layout
├── components/            # Reusable components
│   ├── transcription/     # Transcription-specific components
│   │   ├── audio-recorder.tsx
│   │   ├── audio-uploader.tsx
│   │   ├── transcription-form.tsx
│   │   └── transcription-result.tsx
│   ├── history/          # History components
│   │   ├── history-list.tsx
│   │   └── history-item.tsx
│   └── ui/               # Reusable UI components
│       ├── dropdown.tsx
│       ├── button.tsx
│       └── loading.tsx
├── services/             # Business logic layer
│   ├── api.ts           # API service for transcription
│   ├── storage.ts       # Native storage service
│   └── audio.ts         # Audio recording/playback service
├── hooks/               # Custom React hooks
│   ├── use-transcription.ts
│   └── use-history.ts
├── types/               # TypeScript type definitions
│   └── transcription.ts
└── constants/           # App constants
    ├── theme.ts
    └── languages.ts
```

## Installation

1. Install dependencies:

```bash
npm install
```

2. Install additional required packages (if not already installed):

```bash
npm install expo-av expo-file-system expo-document-picker @react-native-async-storage/async-storage
```

3. Install EAS CLI globally (for building and submitting apps):

```bash
npm install -g eas-cli
```

4. Login to your Expo account:

```bash
eas login
```

5. Configure EAS for your project:

```bash
eas build:configure
```

## Getting Started

1. Start the Expo development server:

```bash
npx expo start
```

2. Choose your platform:
   - Press `a` for Android emulator
   - Press `i` for iOS simulator
   - Scan QR code with Expo Go app on your device

## Usage

### Recording Audio

1. Navigate to the Home tab
2. Tap "Start Recording"
3. Grant microphone permissions if prompted
4. Speak into your device
5. Tap "Stop" when finished
6. Configure transcription parameters
7. Tap "Transcribe" to process

### Uploading Audio

1. Navigate to the Home tab
2. Tap "Upload Audio File"
3. Select an audio file from your device
4. Configure transcription parameters
5. Tap "Transcribe" to process

### Viewing History

1. Navigate to the History tab
2. View all previous transcriptions
3. Tap "View Details" to see full transcription
4. Tap "Play Audio" to listen to the original recording
5. Swipe to delete individual items or use "Clear All"

### Transcription Parameters

- **Task**: Choose between "Transcribe" (same language) or "Translate to English"
- **Language**: Select from 30+ languages or use "Auto-detect"
- **VAD Filter**: Enable to remove silence gaps (recommended for long audio)
- **Word Timestamps**: Include word-level timing information
- **Temperature**: Control randomness (0.0 = deterministic, 1.0 = more creative)
- **Initial Prompt**: Optional text to guide the model (e.g., technical terms, names)

## API Configuration

The app connects to a Whisper ASR API endpoint which is hosted in huggingface space.

To change the API endpoint, update the `API_BASE_URL` constant in `constants/languages.ts`.

### API Request Format

The app sends multipart form data with the following fields:
- `file`: Audio file (wav, mp3, m4a, ogg, flac, webm)
- `task`: "transcribe" or "translate"
- `language`: Language code (e.g., "en", "es") or omitted for auto-detect
- `vad_filter`: "true" or "false"
- `word_timestamps`: "true" or "false"
- `temperature`: "0.0" to "1.0"
- `initial_prompt`: Optional text string

## Supported Languages

The app supports 30+ languages including:
- English, Spanish, French, German, Italian, Portuguese
- Russian, Japanese, Korean, Chinese
- Arabic, Hindi, Turkish, Polish, Dutch
- And many more (see `constants/languages.ts` for full list)

## Storage

All data is stored locally on the device:
- **Transcriptions**: Stored in AsyncStorage as JSON
- **Audio Files**: Saved in the app's document directory
- **Location**: `FileSystem.documentDirectory/audio/`

Data persists across app restarts and is only cleared when:
- User manually deletes individual items
- User clears all history
- App is uninstalled

## Architecture

### Modular Design

The app follows a modular architecture with clear separation of concerns:

1. **Services Layer**: Handles API calls, storage, and audio operations
2. **Components Layer**: Reusable UI components organized by feature
3. **Hooks Layer**: Custom React hooks for state management
4. **Types Layer**: TypeScript interfaces for type safety

### Code Organization

- Each file is kept under 1000 lines
- Components are reusable and composable
- Services are stateless and testable
- Hooks encapsulate business logic

### Key Design Patterns

- **Optimistic Updates**: UI updates immediately, errors handled gracefully
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Loading States**: Clear loading indicators for async operations
- **Type Safety**: Full TypeScript coverage

## Building and Deployment

### EAS Build Commands

The project includes EAS (Expo Application Services) build commands for creating production-ready apps.

#### Development Builds
```bash
# Build development client for Android
npm run build:android:dev

# Build development client for iOS
npm run build:ios:dev
```

#### Preview Builds (Internal Testing)
```bash
# Build preview APK/IPA for Android/iOS
npm run build:android:preview
npm run build:ios:preview

# Build for both platforms
npm run build:all:preview
```

#### Production Builds
```bash
# Build production AAB/IPA for Android/iOS
npm run build:android:production
npm run build:ios:production

# Build for both platforms
npm run build:all:production
```

#### Platform-Specific Builds
```bash
# Build for specific platform (interactive)
npm run build:android
npm run build:ios
npm run build:all
```

#### Submitting to App Stores
```bash
# Submit to Google Play Store
npm run submit:android

# Submit to Apple App Store
npm run submit:ios

# Submit to both stores
npm run submit:all
```

#### OTA Updates
```bash
# Publish an OTA update
npm run update

# Check for available updates
npm run update:check

# Configure update channels
npm run update:configure
```

### Build Configuration

Build profiles are configured in `eas.json`:
- **development**: Development client with debugging tools
- **preview**: Internal testing builds (APK/IPA)
- **production**: App store builds (AAB/IPA)

### Prerequisites for Building

1. **EAS CLI**: Install globally with `npm install -g eas-cli`
2. **Expo Account**: Login with `eas login`
3. **Apple Developer Account** (for iOS): Required for production builds
4. **Google Play Console** (for Android): Required for production builds

### First-Time Setup

1. Initialize EAS in your project:
   ```bash
   eas build:configure
   ```

2. Update `eas.json` with your credentials:
   - iOS: Add Apple ID and Team ID in `submit.production.ios`
   - Android: Add service account key path in `submit.production.android`

3. For iOS, you may need to set up credentials:
   ```bash
   eas credentials
   ```

### Build Status

Check build status and download builds at: https://expo.dev/accounts/[your-account]/projects/boliye/builds

## Development

### Code Style

- Use TypeScript for all files
- Follow React Native best practices
- Keep components small and focused
- Use custom hooks for complex state logic
- Document complex functions

### Adding Features

1. Create types in `types/` directory
2. Add services in `services/` directory
3. Create reusable components in `components/`
4. Use custom hooks for state management
5. Update screens in `app/` directory

## Troubleshooting

### Audio Recording Issues

- Ensure microphone permissions are granted
- Check device audio settings
- Restart the app if recording fails

### File Upload Issues

- Verify file format is supported
- Check file size (large files may take longer)
- Ensure sufficient storage space

### API Connection Issues

- Verify internet connection
- Check API endpoint is accessible
- Review error messages in console

### Storage Issues

- Clear app data if storage is full
- Check device storage space
- Restart app if data doesn't load

## Dependencies

### Core
- `expo`: Expo SDK
- `react-native`: React Native framework
- `expo-router`: File-based routing

### Audio & Media
- `expo-av`: Audio recording and playback
- `expo-document-picker`: File selection
- `expo-file-system`: File system operations

### Storage
- `@react-native-async-storage/async-storage`: Persistent storage

### UI & Navigation
- `@react-navigation/native`: Navigation primitives
- `@expo/vector-icons`: Icon library
- `react-native-reanimated`: Animations

## License

This project is private and proprietary.

## Support

For issues or questions, please check the Expo documentation or contact the development team.
