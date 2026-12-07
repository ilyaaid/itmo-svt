import { Router } from "express";
import { login } from "../config.js";

const router = Router();

router.get("/", (req, res) => {
  res.set({
    "Content-Type": "text/plain; charset=UTF-8",
    "Access-Control-Allow-Origin": "*",
  });

  res.send(login);
});

export default router;
