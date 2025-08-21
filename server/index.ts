import express from 'express';
import { createRoutes } from './routes';
import { MemStorage } from './storage';

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.static('dist'));

const storage = new MemStorage();
app.use(createRoutes(storage));

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile('index.html', { root: 'dist' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Server running on port ${port}`);
});