import express from 'express';
import path from 'path';
import axios from 'axios';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory array to persist URL statuses
let dbUrls: any[] = [];

// API Route: Login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'seobagpackindexing' && password === '!123123AASS##@@') {
    res.json({ token: 'mock-jwt-token-abcd' });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// API Route: Submit links to Zindexing
app.post('/api/boost', async (req, res) => {
  const { urls, email } = req.body; 
  if (!urls || urls.length === 0) return res.status(400).json({ error: "No urls provided" });

  // Use provided token or fallback to environment variable
  const apiKey = process.env.ZINDEXING_API_KEY || 'zidx_live_a538183f0066143b4ab9effd';
  const appUrl = process.env.APP_URL || `http://localhost:${PORT}`;

  try {
    const response = await axios.post('https://zindexing.com/v1/boost', {
      urls,
      priority: 'instant',
      webhook_url: `${appUrl}/api/webhook`
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    const batchId = response.data.batchId || `batch_${Date.now()}`;
    
    // Add pending URLs to our database
    const newItems = urls.map((url: string) => ({
      id: `${batchId}_${Buffer.from(url).toString('base64').substring(0, 8)}`,
      batchId,
      url,
      status: 'pending',
      priority: 'instant',
      lastUpdated: new Date().toISOString()
    }));

    dbUrls = [...newItems, ...dbUrls];

    // Simulate async indexing completion + email dispatch
    // This allows prototyping the UI changes without needing the webhook hit from the actual service for real-time visualization
    setTimeout(() => {
        dbUrls = dbUrls.map(u => u.batchId === batchId ? { ...u, status: 'success', lastUpdated: new Date().toISOString() } : u);
        console.log(`[EMAIL DISPATCH] Automated status update email sent to ${email} for Batch ${batchId}.`);
    }, 12000);

    res.json({ batchId, success: true });

  } catch (err: any) {
    console.error("Zindexing API Error:", err?.response?.data || err.message);
    res.status(500).json({ error: "Failed to queue indexing via Zindexing API" });
  }
});

// API Route: Webhook callback from Zindexing
app.post('/api/webhook', (req, res) => {
  const data = req.body;
  if (data && data.batchId) {
     dbUrls = dbUrls.map(u => {
       if (u.batchId === data.batchId) {
          return { ...u, status: data.status || 'success', lastUpdated: new Date().toISOString() };
       }
       return u;
     });
     console.log(`[WEBHOOK RECEIVED] Updates applied for batch ${data.batchId}`);
  }
  res.status(200).send('OK');
});

// API Route: Get statuses
app.get('/api/status', (req, res) => {
  res.json(dbUrls);
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
