const express = require("express")
const cookieParser=require("cookie-parser")
const cors=require("cors")
const multer=require("multer")
const mongoose=require("mongoose")
const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        // Requests without an Origin header are not browser CORS requests.
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        const error = new Error(`Origin ${origin} is not allowed by CORS`);
        error.statusCode = 403;
        return callback(error);
    },
    credentials: true,
}));


app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());


const authRouter=require("./routes/auth.routes.js")
const reportRouter=require("./routes/report.routes.js")

app.get("/", (req, res) => {
    res.send("ResumeBuilder server is running!");
});

app.get("/health", (req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;
    return res.status(databaseConnected ? 200 : 503).json({
        status: databaseConnected ? "ok" : "unavailable",
        database: databaseConnected ? "connected" : "disconnected",
    });
});

app.use("/api/auth",authRouter)
app.use("/api/report",reportRouter)

app.use((req, res) => {
    return res.status(404).json({ message: "Route not found." });
});

app.use((error, req, res, next) => {
    console.error("Request error:", error.message);

    if (res.headersSent) {
        return next(error);
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Invalid JSON request body" });
    }

    if (error instanceof multer.MulterError) {
        const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
        const message = error.code === "LIMIT_FILE_SIZE"
            ? "Resume file must be 5 MB or smaller."
            : "The uploaded file could not be processed.";
        return res.status(statusCode).json({ message });
    }

    if (error.code === 11000) {
        return res.status(409).json({ message: "An account already exists with that username or email" });
    }

    const statusCode = error.statusCode || error.status || 500;
    const message = statusCode >= 500
        ? (statusCode === 502 || statusCode === 503
            ? error.message
            : "Internal server error")
        : error.message;

    return res.status(statusCode).json({ message });
});

module.exports = {
    app
};
