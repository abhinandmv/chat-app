# ChatApp

A real-time full-stack chat application built with a microservices backend and a Next.js frontend.

## Architecture

```
Chat Application/
├── frontend/          # Next.js 16 app (TypeScript + Tailwind CSS)
└── backend/
    ├── user/          # User Service  — port 5050
    ├── chat/          # Chat Service  — port 5005
    └── mail/          # Mail Service  — port 5001
```

### Services

| Service | Port | Responsibility |
|---------|------|----------------|
| **User** | 5050 | Auth (OTP login), user management |
| **Chat** | 5005 | Chats, messages, Socket.IO |
| **Mail** | 5001 | Sends OTP emails via RabbitMQ consumer |
| **Frontend** | 3000 | Next.js UI |

---

## Tech Stack

**Frontend**
- Next.js 16, React 19, TypeScript
- Tailwind CSS v4
- Socket.IO client
- Axios, js-cookie, react-hot-toast, moment

**Backend (all services)**
- Node.js, Express 5, TypeScript
- MongoDB + Mongoose
- JWT authentication
- RabbitMQ (via amqplib) — OTP message queue
- Upstash Redis (ioredis) — OTP storage with TTL
- Cloudinary — image uploads (chat service)
- Socket.IO — real-time messaging (chat service)

---

## Features

- OTP-based passwordless login (email verification)
- Real-time messaging with Socket.IO
- Online/offline presence indicators
- Typing indicators
- Image sharing in chats
- Read receipts (single ✓ / double ✓✓)
- Unseen message counts
- Profile name editing

---

## Prerequisites

- Node.js 18+
- Docker (for RabbitMQ)
- MongoDB Atlas account
- Upstash Redis account
- Cloudinary account

---

## Getting Started

### 1. Start RabbitMQ

```bash
docker run -d --hostname rabbitmq --name rabbitmq-container \
  -p 5672:5672 -p 15672:15672 \
  -e RABBITMQ_DEFAULT_USER=admin \
  -e RABBITMQ_DEFAULT_PASS=admin123 \
  rabbitmq:3-management
```

> RabbitMQ Management UI available at `http://localhost:15672`

---

### 2. User Service

```bash
cd backend/user
npm install
npm run dev
```

**`backend/user/.env`**
```env
PORT=5050
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
REDIS_URL=your_upstash_redis_url
Rabbitmq_Host=localhost
Rabbitmq_Username=admin
Rabbitmq_Password=admin123
```

---

### 3. Mail Service

```bash
cd backend/mail
npm install
npm run dev
```

**`backend/mail/.env`**
```env
PORT=5001
Rabbitmq_Host=localhost
Rabbitmq_Username=admin
Rabbitmq_Password=admin123
EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password
```

> Gmail requires an [App Password](https://myaccount.google.com/apppasswords) — not your regular password.

---

### 4. Chat Service

```bash
cd backend/chat
npm install
npm run dev
```

**`backend/chat/.env`**
```env
PORT=5005
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
USER_SERVICE=http://localhost:5050
Cloud_Name=your_cloudinary_cloud_name
Api_Key=your_cloudinary_api_key
Api_Secret=your_cloudinary_api_secret
```

---

### 5. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`

---

## Authentication Flow

```
1. User enters email → POST /api/v1/login
2. User Service generates OTP → stores in Redis (10 min TTL)
3. OTP published to RabbitMQ "send-otp" queue
4. Mail Service consumes queue → sends OTP email
5. User enters OTP → POST /api/v1/verify
6. OTP validated from Redis → JWT token issued
7. Token stored in cookie (15 day expiry)
```

> **Testing tip:** OTPs are visible in the [Upstash data browser](https://console.upstash.com) under the key `otp:<email>` — useful when testing with addresses that don't receive real emails.

---

## API Reference

### User Service (`localhost:5050`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/login` | — | Send OTP to email |
| POST | `/api/v1/verify` | — | Verify OTP, get JWT |
| GET | `/api/v1/me` | Bearer | Get current user |
| GET | `/api/v1/users/all` | Bearer | List all other users |
| GET | `/api/v1/user/:userId` | — | Get user by ID |
| POST | `/api/v1/update/user` | Bearer | Update display name |

### Chat Service (`localhost:5005`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/chat/new` | Bearer | Create or get existing chat |
| GET | `/api/v1/chats/all` | Bearer | Get all chats with latest message |
| POST | `/api/v1/message` | Bearer | Send message (text or image) |
| GET | `/api/v1/message/:chatId` | Bearer | Get messages for a chat |

---

## Socket.IO Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `newMessage` | Server → Client | New message received |
| `messagesSeen` | Server → Client | Messages marked as read |
| `getOnlineUsers` | Server → Client | Updated online user list |
| `typing` | Client → Server | User started typing |
| `stopTyping` | Client → Server | User stopped typing |
| `userTyping` | Server → Client | Other user is typing |
| `userStoppedTyping` | Server → Client | Other user stopped typing |
| `joinChat` | Client → Server | Join a chat room |
| `leaveChat` | Client → Server | Leave a chat room |
