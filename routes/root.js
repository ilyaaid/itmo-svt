import { Router } from "express";
import { login } from "../config.js";

const router = Router();

router.get("/", (req, res) => {
  res.set({
    "X-Author": login,
    "Access-Control-Allow-Origin": "*",
  });

  res.type("text/plain").send(login);
});

export default router;
