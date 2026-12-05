import express from "express";
import { searchFreeClassics } from "../controllers/freeClassics.controller.js";

const router = express.Router();

router.get("/", searchFreeClassics);

export default router;
