# Piano Practice Tracker

A web app for piano learners to create sheet music from text notation and track practice sessions.

## Features

- **Text to Sheet Music**: Write simple notation like `RH: C4q E4q G4q | LH: C3w` and see it rendered as proper sheet music
- **Practice History**: Log your practice sessions with duration, BPM, and personal notes
- **Exercise Library**: Save and organize your exercises with tags and difficulty ratings
- **User Authentication**: Secure login with Better Auth

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: Prisma with SQLite (easily swappable to PostgreSQL)
- **Auth**: Better Auth
- **Styling**: Tailwind CSS
- **Sheet Music**: abcjs

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and set a secure `BETTER_AUTH_SECRET`:
   ```bash
   # Generate a random secret
   openssl rand -base64 32
   ```

3. **Initialize the database**:
   ```bash
   npm run db:generate
   npm run db:push
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

## Notation Guide

### Basic Format
```
RH: [notes] | LH: [notes]
```

- `RH:` = Right Hand (treble clef)
- `LH:` = Left Hand (bass clef)
- `|` = Bar line

### Note Format
```
[Note][Octave][Duration]
```

**Notes**: C, D, E, F, G, A, B  
**Accidentals**: `#` for sharp, `b` for flat (e.g., `C#4q`, `Bb3h`)  
**Octaves**: 1-7 (4 is middle C)  
**Durations**:
- `w` = whole note
- `h` = half note
- `q` = quarter note
- `e` = eighth note
- `s` = sixteenth note

### Examples

| Input | Description |
|-------|-------------|
| `RH: C4q D4q E4q F4q` | Quarter notes C-D-E-F |
| `RH: C4q E4q G4q \| LH: C3w` | Both hands, C major |
| `RH: [CEG]4q` | C major chord |
| `RH: rq C4q D4q E4q` | Quarter rest then notes |
| `RH: C#4h Bb4h` | Half notes with accidentals |

## Project Structure

```
src/
├── app/
│   ├── (auth)/           # Auth pages (login, register)
│   ├── (dashboard)/      # Protected pages
│   │   ├── dashboard/    # Main dashboard
│   │   └── exercises/    # Exercise CRUD
│   ├── api/
│   │   ├── auth/         # Better Auth handler
│   │   └── exercises/    # Exercise API
│   ├── layout.tsx
│   └── page.tsx          # Landing page
├── components/
│   ├── AuthForm.tsx      # Login/register form
│   ├── DashboardNav.tsx  # Navigation
│   ├── ExerciseView.tsx  # Exercise display + practice logging
│   ├── NoteInput.tsx     # Notation input with preview
│   └── SheetMusic.tsx    # abcjs renderer
├── lib/
│   ├── auth.ts           # Better Auth config
│   ├── auth-client.ts    # Client-side auth
│   ├── db.ts             # Prisma client
│   ├── noteParser.ts     # Notation → ABC conversion
│   └── session.ts        # Server-side session helpers
└── types/
    └── abcjs.d.ts        # Type declarations
```

## Future Features

- [ ] **Image to Sheet Music (OMR)**: Upload a photo of sheet music and convert it to editable notation
- [ ] **Audio Recognition**: Play notes and have them transcribed
- [ ] **Metronome**: Built-in metronome for practice
- [ ] **Practice Reminders**: Notifications to keep you practicing
- [ ] **Progress Charts**: Visualize your improvement over time
- [ ] **Export**: Download exercises as PDF or MIDI

## Switching to PostgreSQL

1. Update `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

2. Update `.env`:
   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/piano"
   ```

3. Run migrations:
   ```bash
   npm run db:push
   ```

## Contributing

Feel free to open issues or PRs!

## License

MIT
