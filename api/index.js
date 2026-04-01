/**
 * Vercel serverless entry: default export must be the Express app.
 * https://vercel.com/docs/functions/serverless-functions/runtimes/node-js
 */
import app from '../backend/src/app.js';

export default app;
