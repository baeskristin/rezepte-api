import express from "express";
import { logger } from "./middleware/logger.ts";
import { ErrorHandler } from "./middleware/error.ts";
import recipeRoutes from "./recipes/routes.ts";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "../../swagger.ts";
import morgan from "morgan";

const app = express();
const CDN = "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14";
const allowedOrigins = new Set(
    (process.env.FRONTEND_ORIGIN ?? "")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
);

app.use((req, res, next) => {
    const origin = req.header("origin");
    if (origin && allowedOrigins.has(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
        if (req.method === "OPTIONS") {
            res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
            res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-api-key");
            res.sendStatus(204);
            return;
        }
    }
    next();
});

app.use("/swagger", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCssUrl: `${CDN}/swagger-ui.min.css`,
    customJs: [
        `${CDN}/swagger-ui-bundle.min.js`,
        `${CDN}/swagger-ui-standalone-preset.min.js`,
    ],
}));

app.use(express.json());

// app.use(logger);
app.use(morgan("dev"));

app.get("/", (req, res) => {
    res.send("Willkommen bei der Rezepte-API 👋");
});

app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/crash", (req, res) => {
  throw new Error("Absichtlicher Absturz zum Testen");
});

app.use("/recipes", recipeRoutes);

app.use((req, res) => {
  res.status(404).json({
    fehler: `Route ${req.method} ${req.originalUrl} existiert nicht`,
  });
});

app.use(ErrorHandler);

export default app;