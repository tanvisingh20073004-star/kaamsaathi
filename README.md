# kaamsaathi
App
# KAAMSAATHI
### Your Business Partner, Just a Conversation Away

KAAMSAATHI is a voice-first business management companion designed for Indian shopkeepers, street vendors, and small business owners.

It helps users manage customer credit (udhaar), payments, expenses, and daily business summaries through a simple interface with voice interaction.

## The Problem

Many small business owners still manage their daily transactions using notebooks or memory. This can make it difficult to track outstanding payments, remember customer balances, and understand daily earnings.

## Our Solution

KAAMSAATHI provides a simple digital ledger with voice-enabled interactions, helping business owners record and manage transactions more conveniently.

## Key Features

- **Customer Management:** Add and manage customer records.
- **Credit Tracking:** Record customer udhaar and outstanding balances.
- **Payment Tracking:** Record payments received from customers.
- **Expense Management:** Maintain records of business expenses.
- **Daily Summary:** View a summary of daily business activity.
- **Voice Interaction:** Use browser-based speech recognition and speech synthesis where supported.
- **Persistent Storage:** Store business records using SQLite.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express.js |
| Database | SQLite |
| Voice | Web Speech API |
| Deployment | Docker, Docker Compose |

## Project Structure

```text
kaamsaathi/
│
├── kaamsaathi/
│   ├── src/
│   │   ├── App.jsx
│   │   └── App.css
│   ├── Dockerfile
│   └── package.json
│
├── server/
│   ├── server.js
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Git
- Docker Desktop
- Docker Compose

### 1. Clone the repository

```bash
git clone https://github.com/tanvisingh20073004-star/kaamsaathi.git
cd kaamsaathi
```

### 2. Start the application

Run this command from the repository root:

```bash
docker compose up --build
```

Docker Compose builds and starts the frontend and backend services.

### 3. Open the application

- Frontend: http://localhost:4173
- Backend: http://localhost:5000
- Backend health check: http://localhost:5000/api/health

## Environment Variables

The application uses the following configuration variables:

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend API URL used by the frontend |
| `PORT` | Backend server port |
| `DB_PATH` | SQLite database file location |

Example configuration:

```env
VITE_API_URL=http://localhost:5000
PORT=5000
DB_PATH=/app/data/kaamsaathi.db
```

No external AI API key is currently required for the implemented prototype. Voice interaction uses browser capabilities where supported.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| GET | `/api/customers` | Retrieve customers |
| GET/POST | `/api/transactions` | Retrieve or record transactions |
| GET/POST | `/api/expenses` | Retrieve or record expenses |
| GET | `/api/daily-summary` | Retrieve daily business summary |

## Database Persistence

The backend uses SQLite to store application data.

Docker Compose uses a named volume to persist database data across container restarts.

To stop the application:

```bash
docker compose down
```

To start it again:

```bash
docker compose up
```

**Warning:** Running `docker compose down -v` removes the named database volume and its stored data.

## Running Locally Without Docker

### Backend

```bash
cd server
npm install
npm start
```

### Frontend

Open another terminal:

```bash
cd kaamsaathi
npm install
npm run dev
```

Make sure the frontend API URL points to the running backend.

## Future Scope

- Improved regional-language voice support.
- Smart payment reminders.
- Advanced business analytics.
- Multi-device synchronization.
- Optional AI-powered business insights.

## Vision

Our vision is to make everyday business management simpler and more accessible for India's small business community.

**KAAMSAATHI: Your Business Partner, Just a Conversation Away.**