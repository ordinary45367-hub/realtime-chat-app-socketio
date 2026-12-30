# Real-Time Full-Stack Chat Application

A responsive, real-time full-stack messaging application supporting 1-on-1 direct messages, group chat rooms, live online presence, unread message counters, and Cloudinary image uploads.

---

## Features

- **Real-Time Messaging:** Instant 1-on-1 direct messaging and multi-user group rooms powered by Socket.IO.
- **Group Room Management:** Join or leave rooms, view member lists (including a responsive slide-over drawer on mobile and tablet), and add members to existing groups.
- **Image Sharing & Profile Avatars:** Upload and send photos inside chat conversations and update profile pictures in real time with Cloudinary storage.
- **Live Presence & Unread Badges:** Real-time online status indicators and unread message counters for both direct chats and group rooms.
- **Authentication:** Secure local email/password registration and login alongside Google OAuth support.
- **Responsive UI:** Multi-column desktop workspace that adapts cleanly to mobile viewports with bottom navigation and full-screen chat threads.

---

## Tech Stack

- **Frontend:** React, Vite, Socket.IO Client, Axios, Bootstrap, Custom CSS
- **Backend:** Node.js, Express, Socket.IO, Multer
- **Database & ORM:** MySQL, Prisma ORM
- **Media Storage:** Cloudinary

---

## Project Structure

```text
realtime-chat-app-socketio/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── assets/         # Images and static assets
│   │   ├── components/     # Chat UI, Modals, Navigation, Message lists
│   │   ├── context/        # AuthContext, SocketContext, UtilityContext
│   │   └── services/       # Axios API client configuration
│   └── package.json
├── server/                 # Node.js + Express + Socket.IO backend
│   ├── config/             # Prisma, Socket.IO, and Cloudinary setup
│   ├── controllers/        # Auth, User, Room, and Message handlers
│   ├── prisma/             # Prisma database schema
│   ├── routes/             # REST API endpoints
│   └── server.js           # Entry point
└── .gitignore
```

---

## Getting Started

### Prerequisites

- Node.js (v18+)
- MySQL database
- Free [Cloudinary](https://cloudinary.com) account

### 1. Clone the Repository

```bash
git clone https://github.com
cd realtime-chat-app-socketio
```

### 2. Backend Setup (`server/`)

```bash
cd server
npm install
```

Create a `.env` file inside `server/` and add your environment variables:

```env
PORT=3000
DATABASE_URL="mysql://USER:PASSWORD@HOST:PORT/DATABASE_NAME"
JWT_SECRET="your_jwt_secret"

CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
```

Push the Prisma schema to your MySQL database and start the server:

```bash
npx prisma generate
npx prisma db push
npm run dev
```

### 3. Frontend Setup (`client/`)

Open a second terminal window:

```bash
cd client
npm install
npm run dev
```

The client will start on `http://localhost:5173` and connect to the backend at `http://localhost:3000`.
