# Kyraa Style deployment checklist

## Vercel projects

- **Storefront root:** `frontend`; build command `npm run build`; output directory `dist`.
- **Admin root:** `admin`; build command `npm run build`; output directory `dist`.
- Set the environment variables for the Production environment and redeploy after changes. Vite embeds `VITE_*` settings at build time.
- Storefront variables: `VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID`.
- Admin variables: `VITE_API_URL`, `VITE_STORE_URL`.
- `VITE_API_URL` should point at the deployed backend API base (including `/api` if required by that backend). Keep the Google client ID identical to backend `GOOGLE_CLIENT_ID`.

## Backend host

- Run the Express backend on a persistent Node host. Admin images are saved locally under `/uploads`; the host must provide a persistent disk mounted for that directory, or the upload implementation must be changed to durable object storage before using ephemeral serverless storage.
- Set MongoDB Atlas Network Access to allow the backend host's outbound IP addresses. Keep database credentials only in the host's secret environment settings.
- Configure `CORS_ORIGINS` as a comma-separated list containing the storefront and admin production origins. Development defaults cover `http://localhost:3000` and `http://localhost:5175`.
- Backend environment variable names: `MONGODB_URI`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`, `FRONTEND_URL`, `STORE_URL`, `CORS_ORIGINS`, `PORT`, `NODE_ENV`, `COOKIE_SAME_SITE`, `LOGIN_RATE_LIMIT`, `RESEND_API_KEY`, `EMAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, `CASHFREE_ENV`, `ENABLE_COD`, `USE_CLOUDINARY_UPLOADS`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `PUBLIC_API_URL`, `BACKEND_PUBLIC_URL`, `FREE_SHIPPING_THRESHOLD`, `SHIPPING_FEE`, `ORDER_COUPON_CODE`, `ORDER_COUPON_PERCENT`.

## Google OAuth

- In Google Cloud Console, add authorized JavaScript origins for `http://localhost:3000`, the production Vercel storefront URL, and `https://kyraastyle.com` (also add `https://www.kyraastyle.com` if the site uses that hostname).
- During OAuth consent screen testing, add the intended test accounts. Publish the app when it is ready for public sign-in.

## Payments and email

- Set `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, and `CASHFREE_ENV` on the backend host; use production credentials and production mode only when the Cashfree account is enabled for live payments.
- Set `RESEND_API_KEY` and a verified `EMAIL_FROM` sender on the backend host. If SMTP order mail is enabled, also set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, and `SMTP_PASSWORD`.
- Keep Razorpay variables configured only if Razorpay remains enabled: `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.

## Final checks

- Verify backend health and database connectivity from the deployed host.
- Test Vercel deep links such as `/collection/women/...` and admin routes such as `/diaries/new`.
- Confirm upload persistence after a backend restart and check payment, email, Google sign-in, CORS, and image delivery against production origins.
