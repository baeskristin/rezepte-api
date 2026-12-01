import express from "express";
import app from "./backend/src/app.ts";

const vercelApp = express();
vercelApp.use(app);

export default vercelApp;
