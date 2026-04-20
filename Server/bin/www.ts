import mongoose from "mongoose";
import app from "../src/index.js";
import dotenv from "dotenv";
dotenv.config();

const dbUrl: string | undefined = process.env.ATLAS_URI;
const port = process.env.PORT || 3005;

try {
	if (dbUrl) {
		mongoose.connect(dbUrl, { dbName: "Neptunia" });
		console.info("[Database]: Connected to Neptunia");
	}

	app.listen(port, () => {
		console.info(`[Server]: Server is running at http://localhost:${port}`);
	});

	process.on('SIGINT', async () => {
		if (dbUrl) {
			await mongoose.disconnect();
			console.info('[Database]: Neptunia Closed Successfully');
		}
		
		console.info('[Server]: Closing Server');
		process.exit(0);
	})

} catch (e) {
	console.error("[Database]: Could not connect to Neptunia");
	console.dir(e);
	process.exit(1);
}
