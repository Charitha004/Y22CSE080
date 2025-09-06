import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useParams,
  useNavigate,
  Link,
} from "react-router-dom";
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
} from "@mui/material";

// ----------------- STORE -----------------
const urlStore = {}; // in-memory store (reset on refresh)

// ----------------- LOGGER -----------------
function logger(message) {
  console.log(`[LOG]: ${message}`);
}

// ----------------- VALIDATOR -----------------
function validateUrl(url) {
  return url.startsWith("http://") || url.startsWith("https://");
}

// ----------------- HOME PAGE -----------------
function Home() {
  const [url, setUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [expiry, setExpiry] = useState(30);
  const [shortUrl, setShortUrl] = useState("");

  const handleShorten = () => {
    if (!validateUrl(url)) {
      alert("Invalid URL. Must start with http/https.");
      return;
    }

    const code = customCode || Math.random().toString(36).substring(2, 8);

    if (urlStore[code]) {
      alert("Shortcode already exists!");
      return;
    }

    const expiryTime = Date.now() + expiry * 60 * 1000;
    urlStore[code] = { original: url, expiry: expiryTime, clicks: [] };

    const newShortUrl = `http://localhost:3000/${code}`;
    setShortUrl(newShortUrl);

    logger(`Created short URL: ${newShortUrl}`);
  };

  return (
    <Paper sx={{ p: 3, mt: 4 }}>
      <Typography variant="h5">URL Shortener</Typography>
      <Box display="flex" flexDirection="column" gap={2} mt={2}>
        <TextField
          label="Original URL"
          fullWidth
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <TextField
          label="Custom Shortcode (optional)"
          fullWidth
          value={customCode}
          onChange={(e) => setCustomCode(e.target.value)}
        />
        <TextField
          label="Validity (minutes)"
          type="number"
          value={expiry}
          onChange={(e) => setExpiry(Number(e.target.value))}
        />
        <Button variant="contained" onClick={handleShorten}>
          Shorten
        </Button>
        {shortUrl && (
          <a href={shortUrl} target="_blank" rel="noreferrer">
            {shortUrl}
          </a>
        )}
      </Box>

      <Box mt={3}>
        <Typography variant="h6">Shortened URLs</Typography>
        {Object.entries(urlStore).map(([code, data]) => (
          <Box key={code} p={1} border="1px solid #ccc" mt={1}>
            <Typography>Shortcode: {code}</Typography>
            <Typography>Original: {data.original}</Typography>
            <Typography>
              Expiry: {new Date(data.expiry).toLocaleString()}
            </Typography>
          </Box>
        ))}
      </Box>
      <Box mt={3}>
        <Button variant="outlined" component={Link} to="/stats">
          View Stats
        </Button>
      </Box>
    </Paper>
  );
}

// ----------------- STATS PAGE -----------------
function Stats() {
  return (
    <Paper sx={{ p: 3, mt: 4 }}>
      <Typography variant="h5">URL Statistics</Typography>
      <Box mt={2}>
        {Object.entries(urlStore).map(([code, data]) => (
          <Box key={code} p={2} border="1px solid #ccc" mt={2}>
            <Typography>Shortcode: {code}</Typography>
            <Typography>Original URL: {data.original}</Typography>
            <Typography>Clicks: {data.clicks.length}</Typography>
            {data.clicks.map((click, idx) => (
              <Typography key={idx}>
                {click.time} — {click.source} — {click.location}
              </Typography>
            ))}
          </Box>
        ))}
      </Box>
      <Box mt={3}>
        <Button variant="outlined" component={Link} to="/">
          Back to Home
        </Button>
      </Box>
    </Paper>
  );
}

// ----------------- REDIRECT PAGE -----------------
function Redirect() {
  const { code } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const record = urlStore[code];

    if (!record) {
      alert("Invalid or expired link!");
      navigate("/");
      return;
    }

    if (Date.now() > record.expiry) {
      alert("Link expired!");
      navigate("/");
      return;
    }

    record.clicks.push({
      time: new Date().toISOString(),
      source: "direct",
      location: "unknown",
    });

    logger(`Redirected to ${record.original}`);
    window.location.href = record.original;
  }, [code, navigate]);

  return null;
}

// ----------------- APP ROUTER -----------------
export default function App() {
  return (
    <Router>
      <Container>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/:code" element={<Redirect />} />
        </Routes>
      </Container>
    </Router>
  );
}
