# Render backend setup

Create a **Web Service** from this repository with these settings:

- **Root Directory:** `backend`
- **Runtime:** Node.js (`backend/package.json` requires Node `>=20.19.0`)
- **Build Command:** `npm ci`
- **Start Command:** `npm start`
- **Health Check Path:** `/health`

## Persistent uploads

Create a Render persistent disk and mount it at:

- **Disk mount path:** `/var/data/uploads`
- **Environment variable:** `UPLOADS_DIR=/var/data/uploads`

The app serves files from that directory at `/uploads/...`. Without this disk, uploaded product/category/banner/diary files may disappear when the service is redeployed or restarted. The default `UPLOADS_DIR` remains the existing `backend/uploads` folder for local development.

## Environment variables

Set secret values in Render's Environment page; do not put production values in the repo. Required for a normal production setup:

- `MONGODB_URI`
- `JWT_SECRET`
- `ADMIN_PASSWORD` (at least 12 characters; required for admin sign-in)
- `GOOGLE_CLIENT_ID` (same OAuth client ID as the storefront)
- `FRONTEND_URL`
- `CORS_ORIGINS` (comma-separated storefront and admin origins)
- `UPLOADS_DIR`
- `NODE_ENV=production`
- `COOKIE_SAME_SITE=none` when frontend and API are on separate sites; production cookies require HTTPS

Set these when the corresponding feature is enabled:

- Cashfree: `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, `CASHFREE_ENV`
- Resend email: `RESEND_API_KEY`, `EMAIL_FROM` (`SMTP_PASSWORD` is accepted only as a legacy API-key variable when it starts with `re_`)
- Cloudinary uploads (only when enabled): `USE_CLOUDINARY_UPLOADS`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- Optional storefront/email and commerce settings: `STORE_URL`, `PUBLIC_API_URL`, `BACKEND_PUBLIC_URL`, `ENABLE_COD`, `FREE_SHIPPING_THRESHOLD`, `SHIPPING_FEE`, `ORDER_COUPON_CODE`, `ORDER_COUPON_PERCENT`, `LOGIN_RATE_LIMIT`, `PORT`
- Tests only: `TEST_MONGODB_URI` must point to a separate test database; never use the production URI for tests.

## Database and health

- In MongoDB Atlas Network Access, allow the outbound IP addresses used by the Render service (or the appropriate approved network range for your deployment plan).
- `/health` returns HTTP 200 when MongoDB is connected and HTTP 503 with a degraded status while the database is unavailable. Render should only report the service healthy after its database connection is established.
- Render supplies `PORT`; the server listens on `process.env.PORT`.

## Free-tier wake-up

Render free web services spin down after about 15 minutes without traffic. The first request after a spin-down can take 30-60 seconds while the service wakes.

- **Keep-alive monitor:** In UptimeRobot, cron-job.org, or a similar HTTP monitor, create a `GET` monitor for `https://kyraa-backend.onrender.com/api/health` every 10 minutes, timeout 60 seconds, expecting HTTP 200 and the response body `online`. This keeps the backend warm; Render's free 750 instance hours cover roughly a 31-day month, so little headroom remains for extra restarts.
- **Storefront fallback:** The storefront shows the last cached homepage catalog immediately even when that cache is old, then refreshes in the background once the backend wakes. Product, cart, checkout, and sign-in API requests wait through a cold start and retry transient wake-up failures, and show a `Starting store...` notice while a request is still waiting.
