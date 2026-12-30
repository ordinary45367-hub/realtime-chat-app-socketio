import "dotenv/config";
import express from "express";
import cors from "cors";
import session from "express-session";
import { server, app } from "./config/socket.js";
import passport from "./config/passport.js";
import Authrouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import messageRouter from "./routes/message.route.js";
import roomRoutes from "./routes/room.route.js";

// const app = express();
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// Middleware
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  }),
);
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // Set true in production with HTTPS
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    },
  }),
);
// --- Auth Middleware ---
const requireAuth = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};
app.use(passport.initialize());
app.use(passport.session());
app.use("/auth", Authrouter);
app.use("/api/users", userRouter);
app.use("/api/messages", requireAuth, messageRouter);
app.use("/api/room", requireAuth, roomRoutes);

// --- Google OAuth Routes ---
app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] }),
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${CLIENT_URL}?error=oauth_failed`,
  }),
  (_req, res) => {
    res.redirect(CLIENT_URL);
  },
);

app.get("/api/protected", requireAuth, (req, res) => {
  res.json({
    message: `Secret data unlocked for ${req.user.email}`,
    user: req.user,
  });
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
