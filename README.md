# Internal Network Chat System

A secure, LAN-based chat application with admin-controlled user management.

## Project Structure
- `server/`: Node.js Express backend + Socket.io + SQLite
- `client/`: React + Vite frontend

## Prerequisites
- Node.js installed
- Network access between devices (if running on LAN)

## Setup & Installation

1.  **Backend Setup**
    ```bash
    cd server
    npm install
    ```

2.  **Frontend Setup**
    ```bash
    cd client
    npm install
    ```

## Running the Application

### 1. Start the Backend Server
This handles the database, authentication, and real-time messaging.
```bash
cd server
npm start
```
*Server runs on port 3000 by default.*

### 2. Start the Frontend Client
To allow other devices on the LAN to access the chat, run with `--host`.
```bash
cd client
npm run dev -- --host
```
*App will be available at `http://localhost:5173` (or your local IP address).*

## ⚠️ Important: Default Admin Credentials

When you first run the server, a default admin account is created automatically.

- **Username:** `admin`
- **Password:** `admin123`

**Login with these credentials to:**
1.  Access the Admin Panel.
2.  Create new user accounts for your team.
3.  Delete users if necessary.

## Features
- **Real-time Messaging:** Instant updates via Socket.io.
- **Admin Control:** Only admins can create users.
- **Secure Auth:** Passwords are hashed; sessions use JWT.
- **Responsive Design:** Works on desktop and mobile.

## 📱 How to Run on Other Devices (LAN)

To access the chat from your phone or another computer on the same Wi-Fi/Network:

### 1. Find your Computer's Local IP Address
- Open a terminal and run: `ipconfig`
- Look for **IPv4 Address**. It usually looks like `192.168.1.X` or `10.0.0.X`.

### 2. Start the Backend
```bash
cd server
npm start
```

### 3. Start the Frontend (Exposed to Network)
```bash
cd client
npm run dev -- --host
```
*The terminal will show something like: `Local: http://localhost:5173` and `Network: http://192.168.1.5:5173`.*

### 4. Connect from another Device
- Open a browser on your phone or other laptop.
- Type in the Network URL from step 3 (e.g., `http://192.168.1.5:5173`).
- You should see the login page!

### ⚠️ Troubleshooting
- **Firewall:** If it doesn't load, your Windows Firewall might be blocking connections. Allow Node.js and the port through the firewall.
- **Same Network:** Ensure both devices are connected to the exact same Wi-Fi name.
