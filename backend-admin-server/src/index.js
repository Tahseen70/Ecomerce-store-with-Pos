require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const passport = require("passport");
const fileupload = require("express-fileupload");

const { connectDB } = require("./config/db");
const { corsOptions } = require("./config/cors");
const initializePassport = require("./config/passport");
const { initializeSocket } = require("./config/socket");
const { seedIfEmpty } = require("./seed");

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// Initialize Socket.io
initializeSocket(server);

// Middleware
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(
  fileupload({
    useTempFiles: false,
  }),
);

initializePassport(passport);
app.use(passport.initialize());

// Health Check
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "Concept Eye Wear POS & E-Commerce Backend",
    timestamp: new Date().toISOString(),
  });
});

// Versioned REST API Routes
app.use("/api/v1", require("./routes/authRoutes"));
app.use("/api/v1/admin", require("./routes/userRoutes"));
app.use("/api/v1", require("./routes/productRoutes"));
app.use("/api/v1", require("./routes/orderRoutes"));
app.use("/api/v1", require("./routes/settingRoutes"));
app.use("/api/v1", require("./routes/reviewRoutes"));
app.use("/api/v1", require("./routes/expenseRoutes"));

const startServer = async () => {
  await connectDB();
  await seedIfEmpty();
  server.listen(PORT, () => {
    console.log(`Concept Eye Wear Server running on port ${PORT}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = { app, server, startServer };
