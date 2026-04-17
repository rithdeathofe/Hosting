# Minecraft Server Panel

This project provides a simple web-based panel to manage a Minecraft server. It includes a Node.js backend for server control and a React frontend for the user interface.

## Features
- Start/Stop Minecraft server
- Real-time console output via WebSockets
- Send commands to the server
- Basic server status display

## Prerequisites
- Node.js (v18 or higher) and npm
- Java Runtime Environment (JRE) or Java Development Kit (JDK) (v17 or higher) for running the Minecraft server
- A Minecraft server JAR file (e.g., `server.jar` from [Mojang](https://www.minecraft.net/en-us/download/server))

## Setup Instructions

### 1. Clone the repository (or create the files manually)
```bash
git clone <repository-url>
cd minecraft-panel
```

### 2. Backend Setup
Navigate to the `backend` directory and install dependencies:
```bash
cd backend
npm install
```

Place your `server.jar` file inside the `backend/mc-server` directory. If the `mc-server` directory does not exist, create it:
```bash
mkdir mc-server
```
Then move your `server.jar` into `mc-server`.

Start the backend server:
```bash
npm start # Or node index.js
```
The backend will run on `http://localhost:3001`.

### 3. Frontend Setup
Navigate to the `frontend` directory and install dependencies:
```bash
cd ../frontend
npm install
```

Start the frontend development server:
```bash
npm run dev
```
The frontend will typically run on `http://localhost:5173` (check your terminal for the exact URL).

### 4. Access the Panel
Open your web browser and navigate to the address where the frontend is running (e.g., `http://localhost:5173`).

## Usage
- Use the **Start** and **Stop** buttons to control your Minecraft server.
- The console area will display real-time server logs.
- Type commands into the input field at the bottom of the console and press Enter to send them to the Minecraft server.

## Important Notes
- This panel is designed for personal use and basic management. For production environments or advanced features, consider more robust solutions like Pterodactyl or PufferPanel.
- Ensure that the `server.jar` you use is compatible with your Java version.
- The EULA will be automatically accepted upon the first server start.

## Troubleshooting
- If the server fails to start, ensure `server.jar` is in the `backend/mc-server` directory and Java is installed and accessible in your PATH.
- Check the backend console for any error messages.
- Ensure both backend and frontend are running on the correct ports and there are no port conflicts.
