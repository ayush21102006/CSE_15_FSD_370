const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

app.get('/', (req, res) => {
  fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
    if (err) {
      return res.status(500).send('Error loading file');
    }
    res.send(data);
  });
});

app.get('/about', (req, res) => {
  fs.readFile(path.join(__dirname, 'about.html'), (err, data) => {
    if (err) {
      return res.status(500).send('Error loading file');
    }
    res.send(data);
  });
});

app.get('/contact', (req, res) => {
  fs.readFile(path.join(__dirname, 'contact.html'), (err, data) => {
    if (err) {
      return res.status(500).send('Error loading file');
    }
    res.send(data);
  });
});

app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});