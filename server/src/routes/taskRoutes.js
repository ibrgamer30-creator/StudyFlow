import { Router } from "express";
import { validateId } from "../middleware/validateId.js";
import {
  listTasks,
  getTask,
  create,
  replace,
  patch,
  remove,
} from "../controllers/taskController.js";

const router = Router();

router.get("/", listTasks);
router.get("/:id", validateId, getTask);
router.post("/", create);
router.put("/:id", validateId, replace);
router.patch("/:id", validateId, patch);
router.delete("/:id", validateId, remove);

export default router;
