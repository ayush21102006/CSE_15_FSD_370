const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const bookRoutes = require('./routes/bookRoutes');
const issueRoutes = require('./routes/issueRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '100kb' }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('combined'));

app.get('/health', (req, res) => res.status(200).json({ success: true, message: 'Library API is healthy.' }));
app.use('/api/books', bookRoutes);
app.use('/api/issues', issueRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
