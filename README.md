# Crash Game - Full Stack Application

A real-time multiplayer crash game built with React, Node.js, Socket.io, and MongoDB.

## 🚀 Features

- Real-time multiplayer gameplay with Socket.io
- React frontend with Vite and Tailwind CSS
- Express.js backend with JWT authentication
- MongoDB Atlas database
- Docker support for development and production

## 📋 Prerequisites

- Docker and Docker Compose
- Node.js 20+ (if running without Docker)
- MongoDB Atlas account

## 🛠️ Local Development Setup

### 1. Clone the repository

```bash
git clone 
cd crash-game
```

### 2. Setup Backend

```bash
cd crash-server-3
cp .env.example .env
# Edit .env and add your MongoDB URI and JWT secret
npm install
```

### 3. Setup Frontend

```bash
cd ../front
cp .env.local.example .env.local
# Edit .env.local if needed
npm install
```

### 4. Run with Docker (Recommended)

```bash
# From project root
docker-compose up --build
```

Access the application:
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

### 5. Run without Docker

**Terminal 1 - Backend:**
```bash
cd crash-server-3
npm start
```

**Terminal 2 - Frontend:**
```bash
cd front
npm run dev
```

## 🌐 Production Deployment

Deployed at: https://apollo7.innothinklabs.com

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment instructions.

## 📁 Project Structure

```
crash-game/
├── crash-server-3/       # Backend (Node.js + Express + Socket.io)
│   ├── index.js
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
├── front/                # Frontend (React + Vite)
│   ├── src/
│   ├── package.json
│   ├── Dockerfile.dev
│   └── .env.local.example
├── docker-compose.yml
└── README.md
```

## 🔧 Environment Variables

### Backend (.env)
- `PORT` - Server port (default: 3000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `NODE_ENV` - Environment (development/production)
- `FRONTEND_URL` - Frontend URL for CORS

### Frontend (.env.local)
- `VITE_API_URL` - Backend API URL
- `VITE_SOCKET_URL` - Socket.io server URL

## 📦 Tech Stack

**Frontend:**
- React 19
- Vite
- Tailwind CSS 3
- Socket.io Client
- Axios
- React Router

**Backend:**
- Node.js
- Express 5
- Socket.io
- MongoDB + Mongoose
- JWT Authentication
- bcrypt

**DevOps:**
- Docker & Docker Compose
- Nginx (production)
- Let's Encrypt SSL

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is private and proprietary.

## 👥 Authors

- Wissem Chihaoui From InnoThinkLabs - Initial work

## 🙏 Acknowledgments

- Socket.io for real-time communication
- MongoDB for database
- React team for the amazing framework