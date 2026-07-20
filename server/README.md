# Taskify API Server

Simple Express.js REST API for the Taskify app.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm run server
```

Or run both server and Expo together:
```bash
npm run dev
```

The API will run on `http://localhost:3000`

## API Endpoints

### GET /tasks
Get all tasks
```bash
curl http://localhost:3000/tasks
```

### GET /tasks/:id
Get a specific task
```bash
curl http://localhost:3000/tasks/1
```

### POST /tasks
Create a new task
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"New Task","category":"Work","date":"2026-07-20","time":"10:00 AM"}'
```

### PATCH /tasks/:id
Update a task (e.g., toggle completed)
```bash
curl -X PATCH http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'
```

### DELETE /tasks/:id
Delete a task
```bash
curl -X DELETE http://localhost:3000/tasks/1
```

## Testing on Physical Device

If testing on a real phone (not emulator), you need to:

1. Find your computer's IP address:
   - Windows: Run `ipconfig` and look for IPv4 Address
   - Mac/Linux: Run `ifconfig` or `ip addr`

2. Update `app/context/GoalsContext.tsx`:
   ```typescript
   const API_URL = 'http://YOUR_IP_ADDRESS:3000';
   // For example: 'http://192.168.1.100:3000'
   ```

3. Make sure your phone and computer are on the same WiFi network

## Note

This is an in-memory database. All data will be lost when the server restarts. For production, you would use a real database like PostgreSQL or MongoDB.
