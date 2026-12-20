import "./utils/config.js";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import "./db/index.js";
import "./models/index.js";
import rssFeedRouter from './routes/rssFeedRoute.js';
import userRoute from "./routes/usersRoute.js";
import roleRoute from "./routes/rolesRoute.js";
import reviewRouter from "./routes/reviewsRoute.js";
import placeCategoriesRouter from "./routes/placeCategoriesRoute.js";
import barrierReviewRouter from "./routes/barriersReviewsRoute.js";
import barrierRouter from "./routes/barriersRoute.js";
import FileRouter from "./routes/fileUploadsRoute.js";
import ProfilePhotosRouter from "./routes/profilePhotosRoute.js";
import authRouter from "./routes/authRoute.js";
import { UPLOADS_DIR } from "./controllers/file.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";
import { requireTrustedOrigin, writeLimiter } from "./middlewares/security.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Behind a reverse proxy (e.g. Render) the client IP is in X-Forwarded-For; needed for rate limiting
const trustProxy = process.env.TRUST_PROXY ?? (process.env.NODE_ENV === "production" ? "1" : undefined);
if (trustProxy !== undefined) {
  app.set("trust proxy", /^\d+$/.test(trustProxy) ? Number(trustProxy) : trustProxy);
}

app.disable("x-powered-by");
// The API only serves JSON and images; the frontend on another origin must be able to embed the images
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

const corsOptions = {
  origin: process.env.FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
};

app.use(cors(corsOptions));
app.use(requireTrustedOrigin);
app.use(writeLimiter);
app.use(express.json({ limit: "100kb" }));

app.use('/uploads', express.static(UPLOADS_DIR, {
  dotfiles: "deny",
  index: false,
  maxAge: "7d",
  immutable: true, // file names are random and never reused
}));

app.use("/users", userRoute);
app.use("/roles", roleRoute);
app.use("/reviews", reviewRouter);
app.use("/placeCategories", placeCategoriesRouter);
app.use("/barriersReviews", barrierReviewRouter);
app.use("/barriers", barrierRouter);
app.use("/file-upload", FileRouter);
app.use("/profilePhotos", ProfilePhotosRouter);
app.use("/auth", authRouter);
app.use('/rss', rssFeedRouter);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
