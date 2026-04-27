# Backend-SIH

This is the backend service for the SIH project. It provides RESTful APIs for user authentication, patient data management, and offline synchronization using Node.js, Express, and MongoDB.

## Features

- **User Authentication:** Register and login functionalities with password hashing (bcryptjs).
- **Patient Management:** Store and retrieve patient records using their Ayushman ID.
- **Data Synchronization:** Sync APIs to handle offline data synchronization for both users and patients.
- **Mock Data Seeding:** Automatically seeds mock patient data into the database from `patient.json` on server startup.

## Prerequisites

- [Node.js](https://nodejs.org/)
- [MongoDB](https://www.mongodb.com/) running locally on `mongodb://127.0.0.1:27017/myappDB` (or update the URI in `server.js`)

## Installation

1. Clone the repository and navigate into the project directory.
2. Install the required dependencies:
   ```bash
   npm install
   ```
3. Ensure you have a `patient.json` file in the root directory for mock data seeding. The format should be an array of patient objects:
   ```json
   [
     {
       "ayushmanId": "A123456789",
       "name": "John Doe",
       "age": 45,
       "gender": "Male",
       "diseases": ["Hypertension"],
       "medicines": ["Amlodipine"]
     }
   ]
   ```

## Running the Server

Start the application using node:

```bash
node server.js
```

The server will start on port `5000` (http://localhost:5000). On startup, it connects to MongoDB and seeds the mock patients.

## API Documentation

### 1. Home
- **URL:** `/`
- **Method:** `GET`
- **Description:** Verifies that the server is running.

### 2. User Registration
- **URL:** `/register`
- **Method:** `POST`
- **Body:**
  ```json
  {
    "username": "johndoe",
    "password": "secretpassword"
  }
  ```
- **Description:** Registers a new user with a hashed password.

### 3. User Login
- **URL:** `/login`
- **Method:** `POST`
- **Body:**
  ```json
  {
    "username": "johndoe",
    "password": "secretpassword"
  }
  ```
- **Description:** Authenticates a user.

### 4. Get All Patients
- **URL:** `/api/patients`
- **Method:** `GET`
- **Description:** Retrieves a list of all patients in the database.

### 5. Get Patient by Ayushman ID
- **URL:** `/api/patient/:id`
- **Method:** `GET`
- **Description:** Retrieves the details of a specific patient by their Ayushman ID.

### 6. Sync Patients
- **URL:** `/sync/patients`
- **Method:** `POST`
- **Body:** Array of patient objects.
- **Description:** Upserts an array of patients (useful for offline app sync).

### 7. Sync Users
- **URL:** `/sync/users`
- **Method:** `POST`
- **Body:** Array of user objects (`{ "username": "...", "password": "..." }`).
- **Description:** Upserts an array of users and hashes their passwords.

## Dependencies

- `express` - Fast, unopinionated, minimalist web framework for Node.js
- `mongoose` - MongoDB object modeling tool
- `bcryptjs` - Library to help hash passwords
- `dotenv` - Loads environment variables from a `.env` file
- `jsonwebtoken` - JSON Web Token implementation (currently installed but not actively used in `server.js`)
