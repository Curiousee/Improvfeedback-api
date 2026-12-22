
import express from 'express';
import dotenv from 'dotenv';
import bodyParser from 'body-parser';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import userRoutes from './routes/userRoutes.js';
import mongoose from 'mongoose';
import { pathToFileURL } from 'node:url';
const app = express();

dotenv.config();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('views', 'public');
app.set('view engine', 'ejs');
app.set('trust proxy', 1);

app.use(session({
    secret: process.env.SESSION_SECRET || 'change-this-session-secret',
    resave: false,
    saveUninitialized: false,
    store: process.env.DB_CONNECT || process.env.MONGO || process.env.MONGODB_URI
        ? MongoStore.create({
            mongoUrl: process.env.DB_CONNECT || process.env.MONGO || process.env.MONGODB_URI,
            touchAfter: 24 * 3600
        })
        : undefined,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
    }
}));

app.use('/', userRoutes);

const PORT = process.env.PORT || 5000;

const mongoUri = process.env.DB_CONNECT
    || process.env.MONGO
    || process.env.MONGODB_URI;

if (!mongoUri) {
    console.error('Database connection error: MongoDB URI is not configured');
} else {
    mongoose.connect(mongoUri)
    .then(() => {
        console.log('Database connected');
    })
    .catch(err => {
        console.error('Database connection error:', err);
    });
}

const isDirectRun = process.argv[1]
    && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on port ${PORT}`);
    });
}

export default app;
