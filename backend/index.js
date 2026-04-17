const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(cors());
app.use(bodyParser.json());

const SERVER_DIR = path.join(__dirname, 'mc-server');
if (!fs.existsSync(SERVER_DIR)) {
    fs.mkdirSync(SERVER_DIR);
}

let mcProcess = null;
let logs = [];

function broadcast(data) {
    const message = JSON.stringify(data);
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
}

wss.on('connection', (ws) => {
    ws.send(JSON.stringify({ type: 'logs', data: logs.join('') }));
});

app.post('/api/start', (req, res) => {
    if (mcProcess) return res.status(400).json({ error: 'Server already running' });

    const jarPath = path.join(SERVER_DIR, 'server.jar');
    if (!fs.existsSync(jarPath)) {
        return res.status(400).json({ error: 'server.jar not found. Please upload it first.' });
    }

    // Auto-accept EULA
    const eulaPath = path.join(SERVER_DIR, 'eula.txt');
    fs.writeFileSync(eulaPath, 'eula=true');

    mcProcess = spawn('java', ['-Xmx1024M', '-Xms1024M', '-jar', 'server.jar', 'nogui'], {
        cwd: SERVER_DIR
    });

    mcProcess.stdout.on('data', (data) => {
        const str = data.toString();
        logs.push(str);
        if (logs.length > 1000) logs.shift();
        broadcast({ type: 'log', data: str });
    });

    mcProcess.stderr.on('data', (data) => {
        const str = data.toString();
        logs.push(str);
        broadcast({ type: 'log', data: str });
    });

    mcProcess.on('close', (code) => {
        broadcast({ type: 'status', data: 'stopped' });
        mcProcess = null;
    });

    broadcast({ type: 'status', data: 'running' });
    res.json({ message: 'Server starting' });
});

app.post('/api/stop', (req, res) => {
    if (!mcProcess) return res.status(400).json({ error: 'Server not running' });
    mcProcess.stdin.write('stop\n');
    res.json({ message: 'Stop command sent' });
});

app.post('/api/command', (req, res) => {
    const { command } = req.body;
    if (!mcProcess) return res.status(400).json({ error: 'Server not running' });
    mcProcess.stdin.write(command + '\n');
    res.json({ message: 'Command sent' });
});

app.get('/api/status', (req, res) => {
    res.json({ status: mcProcess ? 'running' : 'stopped' });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
});
