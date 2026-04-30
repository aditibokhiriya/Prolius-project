# Frontend Integration Guide

This guide explains how to connect your React frontend to the Node.js/Express backend.

## 1. Connecting API Calls (fetch/axios)

### Using `fetch` (Native JS)

```javascript
// Register User
const registerUser = async (userData) => {
  const response = await fetch('http://localhost:5000/api/users/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  return response.json();
};

// Login User
const loginUser = async (credentials) => {
  const response = await fetch('http://localhost:5000/api/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });
  return response.json();
};
```

### Using `axios` (Recommended)
First, install axios: `npm install axios`

```javascript
import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

// Register
export const register = (formData) => API.post('/users/register', formData);

// Login
export const login = (formData) => API.post('/users/login', formData);
```

## 2. Common Errors and Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `Cannot GET /api...` | You're opening a POST route in a browser. | Use Postman, the provided `test_api.html`, or a frontend form. |
| `CORS Error` | Backend doesn't allow frontend origin. | Ensure `app.use(cors())` is in `server.js`. |
| `ECONNREFUSED` | Server is not running. | Run `npm run dev` in the `backend` folder. |
| `400 Bad Request` | Missing fields or user exists. | Check `req.body` and database status. |
| `401 Unauthorized` | Incorrect password or email. | Verify credentials. |
| `MongooseError` | Couldn't connect to MongoDB. | Ensure MongoDB Compass/Service is running. |

## 3. Step-by-step Presentation Explanation

1. **Environment Setup**: We use `.env` to store sensitive data like `MONGO_URI` and `JWT_SECRET`.
2. **Database Connection**: `mongoose.connect()` establishes a link to your local MongoDB instance.
3. **Data Model**: The `User` model defines what a user looks like and handles password hashing automatically using `bcrypt`.
4. **API Routes**:
   - `POST /register`: Validates data, hashes password, saves user, returns JWT.
   - `POST /login`: Compares hashed passwords, returns JWT if successful.
5. **Main Entry**: `server.js` initializes Express, middleware (CORS, JSON), and starts the server.
6. **Integration**: The frontend sends JSON data to these endpoints and receives a Token for secure access.
