# OPD Token Allocation Engine

A full-stack system for managing hospital OPD tokens with dynamic priority handling, built with Node.js and React.

## 🚀 Features

- **Dynamic Token Allocation**: Handles various patient priorities (Emergency > Paid > Follow-up > Online > Walk-in).
- **Proactive Displacement**: Higher priority patients automatically displace lower priority ones to later slots or waitlists.
- **Cancellation Handling**: Automatically fills opened slots from the waitlist.
- **Liquid Effect UI**: Stunning background visual using `threejs-components`.
- **Simulation Mode**: Built-in script to verify complex scenarios.

## 🛠 Tech Stack

- **Backend**: Node.js, Express, TypeScript (In-memory storage).
- **Frontend**: React (Vite), TypeScript, Tailwind CSS, shadcn/ui.
- **Tools**: Concurrent running of frontend and backend.

## 📂 Structure

```
/
├── backend/            # Express Server
│   ├── src/
│   │   ├── services/   # Allocation & Doctor Logic
│   │   ├── types.ts    # Domain Models
│   │   └── server.ts   # Entry Point
│   └── scripts/        # Simulation Script
├── frontend/           # React App
│   ├── src/
│   │   ├── components/ # UI Components (shadcn)
│   │   ├── App.tsx     # Dashboard Logic
│   │   └── index.css   # Tailwind Setup
│   └── vite.config.ts
└── package.json        # Root script to run all
```

## 🔧 Setup & Run

1. **Install Dependencies** (Root, Backend, and Frontend):
   ```bash
   npm install && npm run install:all
   ```

2. **Start the Application** (Runs both Backend & Frontend):
   ```bash
   npm start
   ```
   - Backend: `http://localhost:3001`
   - Frontend: `http://localhost:5173`

3. **Run Simulation**:
   Navigate to `backend` and run:
   ```bash
   npm run simulate
   ```
   This will run a 3-doctor scenario with Emergency insertion and Cancellation.

## 🧠 Allocation Algorithm

The engine uses a deterministic greedy approach with displacement:
1. **Assign**: Try to fit in the preferred slot.
2. **Search**: If full, search subsequent slots.
3. **Displace**: If all full, find the *lowest priority* token in the target slots. If the new request is higher priority, evict (displace) the lower one and take its place.
4. **Reallocate**: Recursively attempt to book the displaced token in subsequent slots.
5. **Waitlist**: If no slot found, mark as `WAITLISTED`.

## 🎨 UI Design
The frontend uses a **Liquid Effect** background for a premium feel, with glassmorphism cards for the dashboard.
