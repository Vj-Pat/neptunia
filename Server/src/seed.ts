import { getNasaRovers } from "./controllers/imagesController";

import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const dbUrl: string | undefined = process.env.ATLAS_URI;

async function main() {
  try {
    if (dbUrl) {
      await mongoose.connect(dbUrl, { dbName: "Neptunia" });
      console.info("[Database]: Connected to Neptunia");
      
      console.info("[Database]: Seeding Started");
      await getNasaRovers();
      console.info("[Database]: Successfully Seeded");

      await mongoose.disconnect();
      console.info("[Database]: Disconnected from Neptunia");
    }
  } catch (e) {
    console.error("[Database]: Unable to Seed Neptunia");
    console.dir(e);
    process.exit(1);
  }
}

// Run the main function
main();
