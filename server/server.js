const fs = require('fs');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const chatRoutes = require('./routes/chat');

const app = express();
const PORT = process.env.PORT || 5000;
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
const clientIndexPath = path.join(clientDistPath, 'index.html');
const hasBuiltClient = fs.existsSync(clientIndexPath);

app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());

connectDB();

app.use('/api/chat', chatRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    name: 'Aira AI Companion Server',
    timestamp: new Date().toISOString()
  });
});

if (hasBuiltClient) {
  app.use(express.static(clientDistPath));

  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) {
      return next();
    }

    res.sendFile(clientIndexPath);
  });
}

function startServer(port = PORT) {
  return app.listen(port, () => {
    console.log(`\nAira server running on http://localhost:${port}`);
    console.log(`API endpoint: http://localhost:${port}/api/chat`);
    if (hasBuiltClient) {
      console.log(`Frontend served from: ${clientDistPath}`);
    } else {
      console.log('Frontend build not found. Run the client build before production deploy.');
    }
    console.log('Ready to chat!\n');
  });
}

if (require.main === module) {
  startServer(PORT);
}

module.exports = { app, startServer };
