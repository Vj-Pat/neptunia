import type { Request, Response } from "express";
import mongoose from 'mongoose';
import { execSync } from "node:child_process";

/**
 * Get server status
 * 
 * @param req - Express request object.
 * @param res - Express response object used to send back the comments or handle errors.
 */
async function getStatus(req: Request, res: Response) {
  try {
    const admin = mongoose.connection.db?.admin();
    const ping = await admin?.ping();
    let dbStatus: string;
    const sha = execSync("git rev-parse HEAD").toString().trim();
    
    if(ping?.ok === 1) {
      dbStatus = 'online';
    } else {
      dbStatus = 'offline';
    }

    res.setHeader('Cache-Control', 'public, max-age=300');
    res.status(200).json({
      status: "online",
      db: dbStatus,
      time: new Date().toISOString(),
      // biome-ignore lint/style/useNamingConvention: SHA uppercase
      commitSHA: sha
    });
  } catch (err) {
    res.status(500).json({ message: 'Server is having trouble', err })
  }
};

export { getStatus };