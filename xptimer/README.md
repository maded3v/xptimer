# XP Timer
A minimalist neon productivity timer that converts focused minutes into XP and levels. Built with React + Vite + Tailwind. Data is stored locally in your browser.

## Setup
```bash
cd xptimer
npm install
```

## Run dev server
```bash
npm run dev
```
Then open the URL Vite prints (typically http://localhost:5173).

## Build
```bash
npm run build
```

> Note: Vite 7 warns if Node < 20.19. Upgrade Node to avoid warnings and future issues.

## Upgrade Node (Windows)
- Recommended: run the helper script (needs an elevated PowerShell):
  ```powershell
  powershell -ExecutionPolicy Bypass -File scripts/upgrade-node.ps1
  ```
- Or install manually from https://nodejs.org/en/download (choose LTS/Current x64).

## Project layout
- `src/main.tsx` – React entry
- `src/App.tsx` – dashboard shell and state wiring
- `src/hooks/useTimer.ts` – RAF-driven timer state
- `src/components/*` – Timer card, XP bar, log list
- `src/lib/storage.ts` – localStorage persistence
- `tailwind.config.js`, `src/index.css` – styling/theme

## XP & levels
- 1 XP per minute (ceil at stop; minimum 1 XP)
- Level up every 500 XP; progress bar shows fractional progress

## Known limits
- No backend; data clears if browser storage is reset
- Single timer; overlapping sessions aren’t prevented

## Next ideas
- Add tags per activity and export CSV
- Add “daily streak” badge with gentle animations
- Sync to cloud (Supabase/Firebase) and multi-device history
