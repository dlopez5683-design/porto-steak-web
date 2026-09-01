require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./src/config/database');
const authRoutes = require('./src/routes/authRoutes');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.get('/api', (req, res) => {
    res.json({
        success: true,
        message: 'API Porto Steak funcionando correctamente'
    });
});

app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(
        `Servidor Porto Steak ejecutándose en http://localhost:${PORT}`
    );
});