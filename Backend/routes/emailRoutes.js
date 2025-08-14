import express from 'express';
import { sendTestEmail } from '../controllers/emailController.js';

const emailRoutes = express.Router();

emailRoutes.post('/email', sendTestEmail);

export default emailRoutes;
