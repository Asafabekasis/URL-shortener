const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage for URLs
const urlDatabase = new Map();
const shortCodeToUrl = new Map();

// Generate random short code
function generateShortCode() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return code;
}

// Create short URL
app.post('/api/shorten', (req, res) => {
  const { longUrl } = req.body;
  
  if (!longUrl) {
    return res.status(400).json({ error: 'URL is required' });
  }

  // Check if URL already exists
  if (urlDatabase.has(longUrl)) {
    const existingCode = urlDatabase.get(longUrl);
    return res.json({
      shortCode: existingCode,
      shortUrl: `http://localhost:${PORT}/${existingCode}`,
      longUrl
    });
  }

  // Generate unique short code
  let shortCode = generateShortCode();
  while (shortCodeToUrl.has(shortCode)) {
    shortCode = generateShortCode();
  }

  // Store mappings
  urlDatabase.set(longUrl, shortCode);
  shortCodeToUrl.set(shortCode, longUrl);

  res.json({
    shortCode,
    shortUrl: `http://localhost:${PORT}/${shortCode}`,
    longUrl
  });
});

// Get all URLs
app.get('/api/urls', (req, res) => {
  const urls = Array.from(urlDatabase.entries()).map(([longUrl, shortCode]) => ({
    longUrl,
    shortCode,
    shortUrl: `http://localhost:${PORT}/${shortCode}`
  }));
  res.json(urls);
});

// Redirect from short URL to original URL
app.get('/:shortCode', (req, res) => {
  const { shortCode } = req.params;
  const longUrl = shortCodeToUrl.get(shortCode);

  if (!longUrl) {
    return res.status(404).json({ error: 'Short URL not found' });
  }

  res.redirect(longUrl);
});

app.listen(PORT, () => {
  console.log(`Short URL service running on http://localhost:${PORT}`);
});
