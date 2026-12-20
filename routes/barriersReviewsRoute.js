import { Router } from "express";
import {
    getBarrierReviewsByReviewId, getBarriersReviews, getBarrierReview, createBarrierReview, updateBarrierReview,
    deleteBarrierReview,
    deleteBarrierReviewsByReviewId,
    replaceBarrierReviewsByReviewId,
} from "../controllers/barriersReviewsController.js";
import validateSchema from "../middlewares/validateSchema.js";
import barriersReviewsSchema, { barrierRatingsSchema } from "../schemas/barriersReviewsSchema.js";
import verifyToken, { requireAdmin } from "../middlewares/verifyToken.js";
import { validateNumericParams } from "../middlewares/validateParams.js";
import { asyncHandler } from "../utils/httpError.js";

const barrierReviewRouter = Router();
validateNumericParams(barrierReviewRouter, "id", "reviewId");

barrierReviewRouter.get("/review/:reviewId", asyncHandler(getBarrierReviewsByReviewId));
// Full table dump: admins only
barrierReviewRouter.get("/", requireAdmin, asyncHandler(getBarriersReviews));
barrierReviewRouter.get("/:id", asyncHandler(getBarrierReview));
barrierReviewRouter.post("/", verifyToken, validateSchema(barriersReviewsSchema), asyncHandler(createBarrierReview));
barrierReviewRouter.put("/review/:reviewId", verifyToken, validateSchema(barrierRatingsSchema), asyncHandler(replaceBarrierReviewsByReviewId));
barrierReviewRouter.put("/:id", verifyToken, validateSchema(barriersReviewsSchema), asyncHandler(updateBarrierReview));
barrierReviewRouter.delete("/review/:reviewId", verifyToken, asyncHandler(deleteBarrierReviewsByReviewId));
barrierReviewRouter.delete("/:id", verifyToken, asyncHandler(deleteBarrierReview));

export default barrierReviewRouter;
