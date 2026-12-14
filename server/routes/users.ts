import { Router } from "express";
import { verifyToken, isAdmin, AuthenticatedRequest } from "../middleware";
import { userService } from "../services/userService";
import { handle } from "../utils/http";

const router = Router();
const adminOnly = [verifyToken, isAdmin];

router.get(
  "/",
  ...adminOnly,
  handle(() => userService.list(), "Gagal memuat daftar pengguna"),
);

router.post(
  "/",
  ...adminOnly,
  handle(
    (req) => userService.create(req.body),
    "Gagal membuat pengguna baru",
    201,
  ),
);

router.put(
  "/:id",
  ...adminOnly,
  handle(
    (req) => userService.update(req.params.id, req.body),
    "Gagal memperbarui pengguna",
  ),
);

router.delete(
  "/:id",
  ...adminOnly,
  handle(
    (req) =>
      userService.remove(req.params.id, (req as AuthenticatedRequest).user?.id),
    "Gagal menghapus pengguna",
  ),
);

export default router;
