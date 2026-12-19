import express from "express";
import { createUser,getUsersByUsername,deleteUser,updateUser,getUsers, getIdByUsername} from "../../data/user-dao.js";
import {requiresAuthentication} from "../../middleware/auth-middleware.js";
import { authCookieOptions } from "./api-auth.js";
import { createUserJWT, getUsernameFromJWT } from "../../data/jwt-util.js";
import { authenticateUser } from "../../data/user-dao.js";
import { checkUserExists } from "../../data/user-dao.js";
import { uploadIcon } from "../../middleware/upload-icon-middleware.js";

const router = express.Router();


router.get("/", requiresAuthentication, async (req, res) => {
  const username = getUsernameFromJWT(req.cookies.authToken);
  if (!username) {
    const users = await getUsers();
    return res.json(users);
  }
  const user = await getUsersByUsername(username);
  return res.json(user);
});

router.get("/withoutAuth", requiresAuthentication, async (req, res) => {
  const username = getUsernameFromJWT(req.cookies.authToken);
  if (!username) {
    const users = await getUsers();
    return res.json(users);
  }
  const user = await getUsersByUsername(username);
  return res.json(user);
});

router.post("/register",uploadIcon, async (req, res) => {
  try {
    const data = req.body;
    if (req.file) {
      data.icon = req.file.filename; 
    }
    const user = JSON.parse(JSON.stringify(data));

    const newUser = await createUser(user);
    return res.status(201).location(`/api/users/${newUser.id}`).json(newUser);
  } catch (e) {
    return res.status(400).json({ error: e.message || "Could not create account." });
  }   
});



router.delete("/", requiresAuthentication, async (req, res) => {
  const username = getUsernameFromJWT(req.cookies.authToken);
  const id = await getIdByUsername(username);
  if (!await authenticateUser(username, req.body?.password)) return res.sendStatus(401);
  await deleteUser(id);
  res.clearCookie("authToken",{path:"/"});
  return res.sendStatus(204);
});

router.patch("/", requiresAuthentication, uploadIcon, async (req, res) => {
  const username = getUsernameFromJWT(req.cookies.authToken);
  const id = await getIdByUsername(username);
  if (Object.hasOwn(req.body, "pwd") && (!req.body.pwd || !await authenticateUser(username,req.body.currentPassword))) return res.sendStatus(401);
    const data = req.body;
    if (req.file) {
      data.icon = req.file.filename; 
    }
    const user = JSON.parse(JSON.stringify(data));
  try {
    if (!await updateUser(user, id)) return res.sendStatus(409);
    res.cookie("authToken", createUserJWT(user.username.trim()), authCookieOptions).json(true);
  } catch { res.status(400).json({error:"Could not update profile."}); }
});

router.post("/verify", requiresAuthentication, async (req, res) => {
  const username = getUsernameFromJWT(req.cookies.authToken);
  try {
    const user = await authenticateUser(username, req.body.password);
    if (user) {
      return res.status(200).json({ message: "Valid credentials" });
    } else {
      return res.status(401).json({ error: "Invalid credentials" });
    }
  } catch (e) {
    return res.status(401).json({ error: e.message });
  }
});

router.post("/checkUsernameUnique", async (req, res) => {
  const username = req.body.username;
  const result = await checkUserExists(username);
  if (result) {
    return res.status(400).json({ error: "Username already exists" });
  } else {
    return res.status(200).json({ message: "Username is unique" });
  }
});

router.get("/icon", requiresAuthentication, async (req, res) => {
  const username = getUsernameFromJWT(req.cookies.authToken);
  const user = await getUsersByUsername(username);
  return res.json(user.icon || "avatar3.jpg");
});


export default router;
