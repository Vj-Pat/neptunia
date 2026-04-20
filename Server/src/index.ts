import express, {
	type NextFunction,
	type Express,
	type Request,
	type Response,
} from "express";
import commentsRouter from "./routers/commentsRouter";
import userRouter from "./routers/userRouter";
import imageRouter from "./routers/imageRouter";
import healthRouter from "./routers/healthRouter";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const app: Express = express();

app.use(express.json());

app.use(express.static("client/dist/", { maxAge: 86400 }));

app.use((req, res, next) => {
	res.header("Access-Control-Allow-Origin", "*");
	res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
	res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");

	next();
});

app.get("/", (req: Request, res: Response) => {
	res.send("Express + TypeScript Server");
});

app.use("/api", commentsRouter);
app.use("/api", userRouter);
app.use("/api", imageRouter);
app.use("/health", healthRouter);

const options: swaggerJsdoc.Options = {
	definition: {
	  openapi: "3.0.0",
	  info: {
		title: "Your API Documentation",
		version: "1.0.0",
		description: "API documentation for  Neptunia",
	  },
	},
	apis: ["Server/src/routers/*.ts"], 
  };
  const options2 = {
	swaggerOptions: {
	  supportedSubmitMethods: [] 
	 }
  };
const specs = swaggerJsdoc(options);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs,options2));



app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
	if (err.name === "UnauthorizedError") {
		res.status(401).send("invalid token...");
	} else {
		next(err);
	}
});

app.use(
	(err: Error, req: Request, res: Response, next: express.NextFunction) => {
		console.error(err);
		res.status(500).send("Whoop, something went wrong");
	},
);
//must be the last api route this handles users refreshing the page or typing out the page route
app.get("*", (req: Request, res: Response) => {
	res.redirect(`${req.protocol}://${req.get("host")}/`);
});

export default app;
