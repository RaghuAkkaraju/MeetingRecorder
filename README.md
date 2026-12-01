# 🎙️ Meeting Recorder

A modern, browser-based call and meeting recording application for macOS. Record Zoom meetings, Microsoft Teams calls, and any browser-based video conferences with system audio and microphone support.

![Recording View](docs/screenshot-recording.png)

## ✨ Features

- 🖥️ **Screen Recording** — Capture any browser tab, window, or entire screen
- 🔊 **System Audio Capture** — Records audio from Zoom, Teams, and other web apps
- 🎤 **Microphone Input** — Optionally include your microphone in recordings
- 📚 **Recording Library** — Organize recordings with tags, notes, and platform labels
- 💾 **Local Storage** — All recordings stored locally in your browser (IndexedDB)
- 🎬 **Multiple Quality Options** — Low (720p), Medium (1080p), High (4K)
- ⏸️ **Pause/Resume** — Full control over recording sessions
- 🏷️ **Tagging System** — Categorize recordings by platform (Zoom, Teams, Other)

## 📸 Screenshots

### Recording Interface
![Recording Interface](docs/screenshot-recording.png)

### Recording Library
![Recording Library](docs/screenshot-library.png)

## 🏗️ Architecture

![Application Architecture](docs/architecture.png)

### High-Level Overview

```
┌─────────────────────────────────────────────────────────┐
│                    React UI Layer                        │
│  ┌──────────────┐ ┌──────────────┐ ┌────────────────┐  │
│  │RecorderControl│ │RecordingList │ │  SaveDialog    │  │
│  └──────┬───────┘ └──────┬───────┘ └───────┬────────┘  │
│         │                │                  │           │
├─────────┼────────────────┼──────────────────┼───────────┤
│         ▼       Custom Hooks Layer          ▼           │
│  ┌──────────────┐              ┌───────────────────┐    │
│  │ useRecorder  │              │   useStorage      │    │
│  │              │              │                   │    │
│  │ • MediaRec.  │              │ • IndexedDB CRUD  │    │
│  │ • DisplayMed │              │ • Blob management │    │
│  │ • Audio Mix  │              │ • URL.createObject│    │
│  └──────┬───────┘              └────────┬──────────┘    │
│         │                               │               │
├─────────┼───────────────────────────────┼───────────────┤
│         ▼         Browser APIs          ▼               │
│  ┌──────────────┐  ┌──────────┐  ┌─────────────────┐   │
│  │Screen Capture│  │MediaRec. │  │    IndexedDB     │   │
│  │   API        │  │   API    │  │  (CallRecorderDB)│   │
│  └──────────────┘  └──────────┘  └─────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Key Components

| Component | Description |
|-----------|-------------|
| `RecorderControls` | Main recording UI with preview, controls, and audio toggles |
| `RecordingList` | Grid view of saved recordings with playback and management |
| `SaveDialog` | Modal for naming, tagging, and categorizing recordings |
| `SettingsPanel` | Configure video quality, audio sources, and auto-save |
| `useRecorder` | Core hook managing MediaRecorder, screen capture, and audio mixing |
| `useStorage` | IndexedDB wrapper for persisting recording blobs and metadata |

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **macOS** (recommended for system audio capture)
- A modern browser: **Chrome** or **Edge** (recommended), Firefox, or Safari

### Installation

```bash
# Clone the repository
git clone https://github.com/RaghuAkkaraju/meetingrecorder.git

# Navigate to the project directory
cd meetingrecorder

# Install dependencies
npm install
```

### Development

```bash
# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
# Build the production bundle
npm run build

# Preview the production build
npm run preview
```

### Type Checking

```bash
# Run TypeScript type checking
npm run typecheck
```

## 🎯 Usage Guide

### Recording a Zoom Meeting (Browser)

1. Open Zoom in your browser (Chrome recommended)
2. Open meetingrecorder in a separate tab
3. Click **"Start Recording"**
4. In the browser's share dialog:
   - Select **"Chrome Tab"** or **"Entire Screen"**
   - ✅ Check **"Share tab audio"** (critical for Zoom audio!)
5. The recording preview will appear in CallRecorder
6. When done, click **"Stop"** → Name your recording → Save

### Recording a Teams Meeting

1. Open Teams in your browser
2. Follow the same steps as Zoom above
3. Make sure to enable **"Share tab audio"** in the share dialog

### ⚠️ Important: System Audio on macOS

For system audio to be captured properly:

1. When the browser shows the share dialog, select **"Share tab audio"** or **"Share system audio"**
2. If using Chrome, prefer **"Chrome Tab"** sharing over "Entire Screen" for better audio capture
3. For Zoom specifically, ensure Zoom's speaker output matches your system output

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| React 18 | UI framework |
| TypeScript | Type safety |
| Vite | Build tool & dev server |
| Tailwind CSS 4 | Styling |
| Framer Motion | Animations |
| Lucide React | Icons |
| IndexedDB | Local recording storage |
| MediaRecorder API | Screen & audio recording |
| Screen Capture API | Display media capture |

## 📁 Project Structure

```
callrecorder/
├── src/
│   ├── components/
│   │   ├── RecorderControls.tsx   # Main recording UI & preview
│   │   ├── RecordingList.tsx      # Library view of saved recordings
│   │   ├── SaveDialog.tsx         # Save/name/tag recording modal
│   │   └── SettingsPanel.tsx      # App settings panel
│   ├── hooks/
│   │   ├── useRecorder.ts         # Core recording logic
│   │   └── useStorage.ts          # IndexedDB storage operations
│   ├── App.tsx                    # Root component
│   ├── main.tsx                   # Entry point
│   ├── types.ts                   # TypeScript type definitions
│   └── index.css                  # Global styles (Tailwind)
├── public/                        # Static assets
├── docs/                          # Documentation images
├── index.html                     # HTML template
├── package.json                   # Dependencies & scripts
├── tsconfig.json                  # TypeScript configuration
└── vite.config.js                 # Vite configuration
```

## 🔧 Troubleshooting

### No Audio in Recordings

| Issue | Solution |
|-------|----------|
| YouTube audio works, Zoom doesn't | Enable "Share tab audio" in browser share dialog |
| No system audio at all | Check browser permissions → Sound → Allow |
| Microphone not captured | Click 🔒 in address bar → Allow microphone |
| Recording is silent | Ensure correct output device is selected in OS sound settings |

### Browser Compatibility

| Browser | Screen Share | Tab Audio | Notes |
|---------|-------------|-----------|-------|
| Chrome  | ✅ Full | ✅ Yes | **Recommended** |
| Edge    | ✅ Full | ✅ Yes | Good alternative |
| Firefox | ✅ Full | ⚠️ Limited | Tab audio may not work |
| Safari  | ✅ Basic | ❌ No | Limited Screen Capture support |

### macOS Audio Setup (for external recording tools)

If you need to capture audio with external tools (OBS, QuickTime):

```bash
# Install BlackHole virtual audio driver
brew install blackhole-2ch

# Then set up Multi-Output Device in Audio MIDI Setup:
# 1. Open Audio MIDI Setup (/Applications/Utilities/)
# 2. Click "+" → Create Multi-Output Device
# 3. Check: Your Speakers + BlackHole 2ch
# 4. Set as system output in System Settings → Sound
```

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

<p align="center">
  Made with ❤️ for better meeting recordings
</p>
