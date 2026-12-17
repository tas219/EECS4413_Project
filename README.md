# EECS4413 Project

A full-stack product storefront built with React, Express, and MongoDB.

## Prerequisites

- [Node.js](https://nodejs.org/) and npm
- Access to a MongoDB database, either a local MongoDB server or MongoDB Atlas
- Git

## Clone the repository

```bash
git clone https://github.com/tas219/EECS4413_Project.git
cd EECS4413_Project
```

## Configure the backend

The backend reads its configuration from `server/.env`. Create that file with:

```env
MONG_URI=mongodb-connection-string
JWT_SECRET=replace-with-a-long-random-secret
PORT=5001
```

Replace the MongoDB value with a connection string for a database you can access. Set `JWT_SECRET` to a private, randomly generated value. Do not commit `.env` or share its secrets.

Email-related features also use EmailJS settings. Configure the relevant values in `server/.env` if you want to use those features:

```env
EMAILJS_SERVICE_ID=
EMAILJS_TEMPLATE_ID=
EMAILJS_RESET_TEMPLATE_ID=
EMAILJS_NEWSLETTER_TEMPLATE_ID=
EMAILJS_PUBLIC_KEY=
EMAILJS_PRIVATE_KEY=
CLIENT_URL=http://localhost:3000
```

## Install dependencies

Run `npm ci` in each application directory. This installs the frontend and backend modules declared in their respective package manifests and lockfiles.

```bash
cd server
npm ci
cd ../client
npm ci
cd ..
```

The frontend dependencies include React, React Router, Axios, and Create React App. The backend dependencies include Express, Mongoose, JWT, bcrypt, dotenv, and Express rate limiting. The backend also uses Nodemon and Concurrently for development.

## Run locally

Make sure MongoDB is available and `server/.env` is configured. From the repository root, start both applications with the backend development script:

```bash
cd server
npm run dev
```

This starts the Express API on [http://localhost:5001](http://localhost:5001) and the React development server on [http://localhost:3000](http://localhost:3000). Open the frontend URL in your browser. The frontend is configured to proxy API requests to the backend on port `5001`.

Alternatively, run each application in a separate terminal:

```bash
# Terminal 1: backend
cd server
npm run server
```

```bash
# Terminal 2: frontend
cd client
npm start
```

The backend connects to MongoDB before it begins listening. If it does not start, check the database connection string and the required `MONG_URI` and `JWT_SECRET` settings.

## Group members

- Julia Da Silva
- Syeda Fatima
- Taisia Zhizhina
- Misheel Tuguldur
