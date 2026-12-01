# Webora Studio

A MERN website with five public pages and a private dashboard for project inquiries.

## Run locally on Windows

Install Node.js 22.12 or newer and Git. For the database, install MongoDB Community Server as a Windows service or create a MongoDB Atlas database.

1. Open PowerShell in the project folder and run:

   ```powershell
   npm ci
   Copy-Item server/.env.example server/.env
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   notepad server/.env
   ```

2. Paste the generated value into `SESSION_SECRET`. For local MongoDB, keep `MONGODB_URI=mongodb://127.0.0.1:27017/webora_studio` and make sure the MongoDB service is running. For Atlas, create a database user, allow your development IP in Atlas, and paste the database connection string into `MONGODB_URI` with the database name `webora_studio`. URL-encode special characters in the Atlas database password.
3. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`, then create the admin:

   ```powershell
   npm run admin:create
   ```

   Use a unique password of 12 to 128 characters. Quote values in the environment file if they contain spaces or a `#`. Remove `ADMIN_PASSWORD` from the file after account creation. The database stores the salted password hash.
4. Start the frontend and backend:

   ```powershell
   npm run dev
   ```

5. Open [the site](http://localhost:5173). Sign in at [the admin page](http://localhost:5173/admin) with the account from step 3. Submit a test inquiry on the contact page, then filter and update it in the dashboard.

## Build and run one server

```powershell
npm run build
```

For a local build preview, change `APP_ORIGIN` to `http://localhost:3001` in `server/.env`, run `npm start`, and open [http://localhost:3001](http://localhost:3001). Restore the developmental origin `http://localhost:5173` before using `npm run dev` again. Vite proxies API requests to port 3001 during development.

For a public deployment, set `NODE_ENV=production` and set `APP_ORIGIN` to the public HTTPS origin. Supply secrets through the hosting provider's environment settings. Set `TRUST_PROXY=1` only with one trusted reverse proxy that replaces forwarded headers and prevents direct access to Express. The production session cookie requires HTTPS. Express serves the built React app and API from the same origin. Keep the MongoDB database private.

## Project structure

- `client/` contains the React routes, public pages, and admin interface.
- `server/` contains the Express API, Mongoose models, and first-admin script.
- `shared/inquiries.js` contains service options, status options, and inquiry validation shared by both sides.

The portfolio contains labeled demo concepts. Edit the project list in `client/src/main.jsx` when you have real projects to publish.
