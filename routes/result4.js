import { Router, text } from "express";
import { login } from "../config.js";

const router = Router();

router.all("/", text({ type: () => true }), (req, res) => {
  res.json({
    message: login,
    "x-result": req.get("x-test") ?? "",
    "x-body": req.body ?? "",
  });
});

export default router;
