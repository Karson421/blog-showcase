import express from "express";
import { authenticateUser } from "../../data/user-dao.js";
import { createUserJWT, getUsernameFromJWT } from "../../data/jwt-util.js";

const router = express.Router();
const isProduction =
  process.env.NODE_ENV === "production" || process.env.APP_MODE === "production";
const authCookieOptions = {
  httpOnly: true,
  maxAge: 24 * 60 * 60 * 1000,
  sameSite: "lax",
  secure: isProduction,
  path: "/"
};

router.post("/", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await authenticateUser(username, password);
    if (!user) return res.sendStatus(401);

    const token = createUserJWT(user.username);
    return res.cookie("authToken", token, authCookieOptions).json({ username: user.username });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.sendStatus(500);
  }
});

router.post("/update", (req, res) => {
  try {
    const username = req.body?.username;
    if (!username) return res.sendStatus(401);
    const token = createUserJWT(username);
    return res.cookie("authToken", token, authCookieOptions).json({ username });
  } catch (error) {
    console.error("Authentication update failed:", error.message);
    return res.sendStatus(500);
  }
});

router.delete("/", (req, res) => {
  return res.clearCookie("authToken", authCookieOptions).sendStatus(204);
});

router.get("/check", (req, res) => {
  try {
    if (!req.cookies.authToken) return res.sendStatus(401);
    getUsernameFromJWT(req.cookies.authToken);
    return res.sendStatus(200);
  } catch {
    return res.sendStatus(401);
  }
});

export default router;
