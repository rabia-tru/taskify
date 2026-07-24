# 📋 Taskify - Task Management App

A full-stack task management application built with React Native (Expo) and Node.js.

## ✨ Features

- ✅ Add, edit, and delete tasks
- ✅ Mark tasks as complete/incomplete
- ✅ Calendar strip for date selection
- ✅ Filter goals by status (All, Active, Completed)
- ✅ Explore goal templates by category
- ✅ Real-time sync across screens
- ✅ Optimistic UI updates
- ✅ Dark theme with beautiful UI
- ✅ REST API backend integration
- ✅ PostgreSQL database for persistent storage
- 🔜 User authentication (coming soon)
- 🔜 Push notifications (coming soon)

## 🛠️ Tech Stack

- **Frontend:** React Native, Expo (~54.0.34), Expo Router, TypeScript
- **Backend:** Node.js, Express.js
- **State Management:** React Context API
- **Styling:** StyleSheet with custom theme
- **Icons:** Expo Vector Icons (Ionicons)
- **Database:** PostgreSQL with node-postgres (pg)

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- npm or yarn
- Expo CLI
- Expo Go app (for mobile testing)
- **PostgreSQL (v14+)** - [Download here](https://www.postgresql.org/download/)

### Installation

1. Clone the repository
```bash
git clone https://github.com/rabia-tru/taskify.git
cd taskify
```

2. Install dependencies
```bash
npm install
```

3. **Set up PostgreSQL Database**

```bash
# Start PostgreSQL service (Windows: automatic, Mac/Linux: sudo systemctl start postgresql)

# Create database
psql -U postgres
CREATE DATABASE taskify_db;
\q

# Run database schema
psql -U postgres -d taskify_db -f server/database/schema.sql
```

4. **Configure environment variables**

```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env with your database credentials
# DB_USER=postgres
# DB_PASSWORD=your_password
# DB_NAME=taskify_db
```

See `server/database/setup.md` for detailed PostgreSQL setup instructions.

5. Start the application

**Option 1: Run both frontend and backend together**
```bash
npm run dev
```

**Option 2: Run separately**

```bash
# Terminal 1: Start backend
npm run server

# Terminal 2: Start Expo
npm start
```

4. Open the app
- Press `a` for Android emulator
- Press `i` for iOS simulator  
- Scan QR code with Expo Go app on your phone

### 📱 Testing on Physical Device

1. Find your computer's IP address:
   - **Windows**: Run `ipconfig` and look for IPv4 Address
   - **Mac/Linux**: Run `ifconfig` or `ip addr`

2. Update `app/_context/GoalsContext.tsx`:
   ```typescript
   const API_URL = 'http://YOUR_IP_ADDRESS:3000';
   // Example: 'http://192.168.1.100:3000'
   ```

3. Ensure your phone and computer are on the **same WiFi network**

4. Scan the QR code from Expo Go app

## 🗂️ Project Structure

```
task/
├── app/
│   ├── _context/          # Shared state management
│   │   └── GoalsContext.tsx
│   ├── components/        # Reusable components
│   │   ├── CalendarStrip.tsx
│   │   ├── Header.tsx
│   │   └── TaskList.tsx
│   ├── index.tsx          # Home screen
│   ├── explore.tsx        # Explore screen
│   ├── mygoals.tsx        # My Goals screen
│   └── _layout.tsx        # Root layout with tabs
├── server/
│   ├── index.js           # Express API server
│   └── README.md          # API documentation
├── assets/                # Images and icons
└── package.json
```

## 🔌 API Endpoints

### Base URL
- **Local**: `http://localhost:3000`
- **Mobile**: `http://YOUR_IP:3000`

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/tasks` | Get all tasks |
| GET | `/tasks/:id` | Get task by ID |
| POST | `/tasks` | Create new task |
| PATCH | `/tasks/:id` | Update task |
| DELETE | `/tasks/:id` | Delete task |

See `server/README.md` for detailed API documentation.

## 📝 Available Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Start Expo development server |
| `npm run server` | Start Express API server |
| `npm run dev` | Run both frontend and backend |
| `npm run android` | Open on Android |
| `npm run ios` | Open on iOS |
| `npm run web` | Open in web browser |
| `npm run lint` | Run ESLint |

## 🎨 Color Scheme

- **Primary**: `#FF6C22` (Orange)
- **Background**: `#0D0E12` (Dark)
- **Card Background**: `#1E1F25`
- **Text Primary**: `#FFFFFF`
- **Text Secondary**: `#7D7F88`
- **Success**: `#4CAF50`

## 🔄 State Management

The app uses React Context API for state management:
- `GoalsContext` provides tasks and CRUD operations
- Optimistic updates for better UX
- Fallback to local data if API fails
- Shared state across all screens

## 🚧 Future Enhancements

- [ ] Add PostgreSQL database integration
- [ ] User authentication and authorization
- [ ] Task reminders/notifications  
- [ ] Task categories management
- [ ] Search and filter functionality
- [ ] Task priority levels
- [ ] Due date reminders
- [ ] Dark/Light theme toggle
- [ ] Export tasks to calendar
- [ ] Offline support with AsyncStorage
- [ ] Task attachments and notes

## 📝 License

MIT

## 👨‍💻 Author

Built with ❤️ by [rabia-tru](https://github.com/rabia-tru)

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

---

**Database**: PostgreSQL is now integrated! All tasks are persisted to the database. See `server/database/setup.md` for setup instructions.
