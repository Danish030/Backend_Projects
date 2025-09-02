require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const dns = require("dns");
// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/public", express.static(`${process.cwd()}/public`));

//url store
let urlStore = {};

app.get("/", function (req, res) {
  res.sendFile(process.cwd() + "/views/index.html");
});

// Your first API endpoint
app.get("/api/hello", function (req, res) {
  res.json({ greeting: "hello API" });
});

app.post("/api/shorturl", function (req, res) {
  const url = req.body.url;
  console.log(url);
  // Access the 'url' field specifically
  // Validate URL format first
  let urlToCheck;
  try {
    urlToCheck = new URL(url);
  } catch (error) {
    return res.json({ error: "invalid url" });
  }

  // Extract hostname for DNS lookup
  const hostname = urlToCheck.hostname;

  dns.lookup(hostname, (err, address, family) => {
    if (err) {
      res.json({ error: "invalid url" });
    } else {
      const shortUrl = Math.floor(Math.random() * 100000);
      urlStore[shortUrl] = url;

      res.json({
        original_url: url,
        short_url: shortUrl,
      });
    }
  });
});

app.get("/api/shorturl/:id", function (req, res) {
  const shortUrl = req.params.id;
  const originalUrl = urlStore[shortUrl];

  if (originalUrl) {
    res.redirect(originalUrl);
  } else {
    res.json({ error: "No short URL found for given input" });
  }
});

app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
