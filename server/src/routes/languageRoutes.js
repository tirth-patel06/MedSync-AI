import express from "express";
import { getUserLanguage, updateUserLanguage, listSupportedLanguages } from "../api/languageController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/user", authMiddleware, getUserLanguage);
router.put("/user", authMiddleware, updateUserLanguage);
router.get("/supported", listSupportedLanguages);

export default router;
