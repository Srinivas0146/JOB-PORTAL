// backend/server.js

import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./utils/db.js";
import userRoute from "./routes/user.route.js";
import companyRoute from "./routes/company.route.js";
import jobRoute from "./routes/job.route.js";
import applicationRoute from "./routes/application.route.js";

dotenv.config(); // load env

const app = express();

/* ---------------- CORS (same logic as yours) ---------------- */
const stripTrailingSlash = (u) => (u ? u.replace(/\/+$/, "") : u);

const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map((s) => stripTrailingSlash(s.trim()))
  : ["http://localhost:5173", "http://localhost:5174"];

const corsOptions = {
  origin: function (origin, callback) {
    const normalizedOrigin = stripTrailingSlash(origin);
    if (!origin || allowedOrigins.includes(normalizedOrigin)) {
      callback(null, true);
    } else {
      callback(null, false);
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
/* ------------------------------------------------------------ */

// middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// routes (your originals)
app.use("/api/v1/user", userRoute);
app.use("/api/v1/company", companyRoute);
app.use("/api/v1/job", jobRoute);
app.use("/api/v1/application", applicationRoute);

// health
app.get(["/", "/api/health"], function (req, res) {
  res.status(200).json({ ok: true });
});

const PORT = process.env.PORT || 8000;

// connect once
let isDbConnected = false;
async function ensureDb() {
  if (!isDbConnected) {
    await connectDB();
    isDbConnected = true;
  }
}

// start server (normal Node style for Render)
async function start() {
  try {
    await ensureDb();
    app.listen(PORT, function () {
      // 👇 no backticks here
      console.log("Server running at port " + PORT);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
  }
}

start();

export default app;