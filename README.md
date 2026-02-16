# Grindboard

A personal progress tracker dashboard with a terminal/hacker aesthetic. Built with Next.js 14, Tailwind CSS, and shadcn/ui.

## Features

- **Dashboard**: Real-time stats on DSA progress, current streak, and daily focus.
- **Subject Rotation**: Automates a 3-day study cycle (GenAI, LLD, DBMS).
- **Daily Logging**: Track DSA problems (difficulty, topic, status) and subject study notes.
- **Visual Analytics**: Interactive charts, consistency scores, and a GitHub-style heatmap.
- **Deep Analysis**: Identify weak topics, low-confidence subjects, and lazy streaks.
- **Persistence**: Data is saved locally in your browser's `localStorage` for privacy and offline use.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Components**: shadcn/ui + Framer Motion
- **Icons**: Lucide React
- **Charts**: Recharts
- **Date Utilities**: date-fns

## Getting Started

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Logic Protocols

- **DSA Goal**: 2 problems/day.
- **Subject Cycle**: 
  - Day 1: GenAI
  - Day 2: LLD
  - Day 3: DBMS
- **Rotation**: Configurable start date in Settings.

## License

MIT
