import { getDatabase } from "../../data/database.js";
import { seedWriter } from "../../data/showcase-seed.js";
import express from "express";
import { randomUUID } from "node:crypto";
import { authenticateUser, createUser } from "../../data/user-dao.js";
import { createUserJWT, getUsernameFromJWT } from "../../data/jwt-util.js";

const router = express.Router();
const isProduction =
  process.env.NODE_ENV === "production" || process.env.APP_MODE === "production";
export const authCookieOptions = {
  httpOnly: true,
  maxAge: 24 * 60 * 60 * 1000,
  sameSite: "lax",
  secure: isProduction,
  path: "/"
};

router.post("/", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (isProduction && username?.trim().toLowerCase() === "showcase") {
      if (password !== "blog-showcase-demo") return res.sendStatus(401);
      const guest = await createUser({ username: "writer-" + randomUUID().slice(0,12),
        fname: "Guest", lname: "Writer", icon:"avatar3.jpg", pwd: randomUUID() });
      if(process.env.SEED_SHOWCASE==="true") await seedWriter(await getDatabase(),guest);
      return res.cookie("authToken", createUserJWT(guest.username), authCookieOptions)
        .json({username: guest.username});
    }
    const user = await authenticateUser(username, password);
    if (!user) return res.sendStatus(401);

    const token = createUserJWT(user.username);
    return res.cookie("authToken", token, authCookieOptions).json({ username: user.username });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.sendStatus(500);
  }
});

router.get("/session", (req, res) => {
  res.set("Cache-Control", "no-store");
  try {
    getUsernameFromJWT(req.cookies.authToken);
    res.json({ signedIn: true });
  } catch {
    res.json({ signedIn: false });
  }
});

router.delete("/", (req, res) => {
  return res.clearCookie("authToken", {path:"/"}).sendStatus(204);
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
