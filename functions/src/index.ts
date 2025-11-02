import * as functions from "firebase-functions";
import next from "next";
import { Request, Response } from "express";

// Set up Next.js app for SSR
const dev = process.env.NODE_ENV !== "production";
const app = next({ dev, conf: { distDir: ".next" } });
const handle = app.getRequestHandler();

// Firebase Function to handle SSR requests
export const nextjsServer = functions.https.onRequest(async (req: Request, res: Response) => {
  await app.prepare();  // Prepare Next.js app for SSR
  handle(req, res);     // Handle the request with Next.js
});
