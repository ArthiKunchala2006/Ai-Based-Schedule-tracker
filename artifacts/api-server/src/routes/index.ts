import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import profileRouter from "./profile";
import plansRouter from "./plans";
import progressRouter from "./progress";
import dashboardRouter from "./dashboard";
import moodRouter from "./mood";
import doubtsRouter from "./doubts";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/profile", profileRouter);
router.use("/plans", plansRouter);
router.use("/progress", progressRouter);
router.use("/dashboard", dashboardRouter);
router.use("/mood", moodRouter);
router.use("/doubts", doubtsRouter);

export default router;
