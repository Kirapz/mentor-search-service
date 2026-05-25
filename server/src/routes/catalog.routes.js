import { Router } from "express";
import { getCatalogOptions } from "../controllers/catalog.controller.js";

const router = Router();

router.get("/options", getCatalogOptions);

export default router;