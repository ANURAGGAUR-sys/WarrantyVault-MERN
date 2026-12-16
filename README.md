# WarrantyVault

WarrantyVault is a beginner-friendly MERN application for keeping purchase details, receipts, warranty dates, and repair history together. It was built as an MCA Full Stack Development project and uses a React client with an Express API and MongoDB Atlas.

## Problem Statement

Purchase receipts and warranty information are often kept on paper, in email, or across multiple devices. This makes it difficult to find proof of purchase, remember expiry dates, and track product repairs. WarrantyVault provides one authenticated place to organize this information.

## Objectives

- Replace scattered paper warranty cards and receipts with a searchable digital record.
- Help users see which warranties are active, expiring soon, or expired.
- Keep each user's products, documents, and service history private to their account.
- Demonstrate a straightforward full-stack application using the MERN stack.

## Features

- Register, log in, log out, and edit a user profile.
- Secure password hashing and JWT-protected API routes.
- Add, view, update, search, and delete purchased products.
- Calculate warranty expiry from purchase date and warranty duration.
- Search and filter warranties by status.
- Upload and delete PDF, JPG, JPEG, and PNG receipts (up to 5 MB) with Cloudinary.
- Add, view, edit, and delete product service records.
- View product totals, warranty counts, recent products, upcoming expirations, and category distribution on the dashboard.
- Responsive navigation and layouts for mobile and desktop.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, Tailwind CSS, React Router, Axios |
| UI | Lucide React, Recharts |
| Backend | Node.js, Express.js, JavaScript |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| Receipt storage | Multer, Cloudinary |

## Project Structure

```text
WarrantyVault/
├── client/
│   ├── src/
│   │   ├── components/     # Shared UI and route protection
│   │   ├── context/        # Authentication state
│   │   ├── layouts/        # Authenticated application shell
│   │   ├── pages/          # Landing, dashboard, product and account pages
│   │   ├── services/       # Axios API client
│   │   ├── utils/          # Client-side date helpers
│   │   ├── App.jsx         # Routes
│   │   └── main.jsx        # React entry point
│   ├── .env.example
│   └── package.json
├── server/
│   ├── config/             # MongoDB and Cloudinary setup
│   ├── controllers/        # API request handlers
│   ├── middleware/        # JWT protection and upload validation
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Express API routes
│   ├── utils/              # Token, date and async helpers
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── .gitignore
└── README.md
```

## Requirements

- Node.js `20.19+` or `22.12+` (required by the installed Vite version)
- npm
- MongoDB Atlas account and cluster
- Cloudinary account (needed for receipt uploads)

## MongoDB Atlas Configuration

1. Create a MongoDB Atlas cluster and database user.
2. Allow your development IP address in Atlas Network Access.
3. Copy the cluster connection string from Atlas.
4. Create `server/.env` from `server/.env.example`.
5. Set `MONGODB_URI` to the connection string. Replace its example username, password, and cluster host with your Atlas values.

## Cloudinary Configuration

1. Open the Cloudinary dashboard for your account.
2. Copy the cloud name, API key, and API secret.
3. Put them in the matching fields in `server/.env`.

Receipt upload reports a setup error when Cloudinary is not configured. Do not share or commit your real credentials.

## Environment Variables

### `server/.env`

```env
PORT=5000
CLIENT_URL=http://127.0.0.1:3001
MONGODB_URI=
JWT_SECRET=replace_with_a_long_random_secret
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Use the values from your own MongoDB Atlas and Cloudinary accounts. Choose a long, random `JWT_SECRET`.

### `client/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

Environment files are ignored by Git. The `.env.example` templates contain placeholders and are safe to share.

## Installation

Install backend dependencies:

```powershell
Set-Location D:\FSD\WarrantyVault\server
npm install
```

Install frontend dependencies:

```powershell
Set-Location D:\FSD\WarrantyVault\client
npm install
```

Create the two `.env` files from their `.env.example` templates and enter your local configuration.

## Run the Application

Start the backend in one terminal:

```powershell
Set-Location D:\FSD\WarrantyVault\server
npm start
```

The API listens on `http://localhost:5000`. Its health check is `http://localhost:5000/api/health`.

Start the frontend in another terminal:

```powershell
Set-Location D:\FSD\WarrantyVault\client
npm run dev
```

Vite uses `http://127.0.0.1:3001` with a strict port setting. If that port is in use, stop the other process before starting the frontend.

## API Endpoints

Protected endpoints require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in and receive a JWT |
| GET | `/api/auth/me` | Get the authenticated user |
| PUT | `/api/users/profile` | Update the authenticated user's profile |
| GET, POST | `/api/products` | List or create products |
| GET, PUT, DELETE | `/api/products/:id` | Read, update, or delete an owned product |
| GET | `/api/warranties` | List warranties with optional search/status filters |
| GET | `/api/warranties/expiring` | List expiring-soon and expired warranties |
| POST | `/api/documents/:productId` | Upload a receipt using multipart field `receipt` |
| GET | `/api/documents/:productId` | List receipts for an owned product |
| DELETE | `/api/documents/:id` | Delete an owned receipt |
| POST, GET | `/api/services/:productId` | Create or list service records |
| PUT, DELETE | `/api/services/:id` | Update or delete a service record |
| GET | `/api/dashboard/stats` | Get the authenticated user's dashboard data |

## Database Models

- **User:** name, unique email, hashed password, timestamps.
- **Product:** owner, product and purchase information, warranty duration and expiry.
- **Document:** owner, product, receipt URL, file details, Cloudinary public ID.
- **ServiceRecord:** owner, product, service centre, date, cost, problem, and notes.

The API derives ownership from the verified JWT. It does not accept a client-supplied user ID as authorization.

## Warranty Status Rules

- **Active:** more than 30 days remain.
- **Expiring soon:** 0–30 days remain, including the expiry date.
- **Expired:** the expiry date has passed.

Dates are compared by UTC calendar day to avoid time-of-day offsets changing the status.

## Testing and Build

Run the frontend production build:

```powershell
Set-Location D:\FSD\WarrantyVault\client
npm run build
```

Check backend JavaScript syntax:

```powershell
Set-Location D:\FSD\WarrantyVault\server
Get-ChildItem -Recurse -Filter *.js |
  Where-Object { $_.FullName -notmatch '\\node_modules\\' } |
  ForEach-Object { node --check $_.FullName }
```

The project currently has no automated test script; use the feature checklist and manual verification during development.

## Screenshots

Add screenshots of the landing page, dashboard, product list, warranty tracker, and product details here before submission.

Suggested files:

```text
docs/screenshots/landing-page.png
docs/screenshots/dashboard.png
docs/screenshots/products.png
docs/screenshots/warranty-tracker.png
docs/screenshots/product-details.png
```

## Academic Demonstration Notes

- Explain the request flow: React page → Axios → Express route → controller → Mongoose model → MongoDB.
- Explain that middleware verifies the JWT before protected routes execute.
- Explain that `userId` in database queries comes from the authenticated user, enforcing record ownership.
- Demonstrate a product's expiry calculation and show how the status changes near expiry.
- Demonstrate receipt upload and service history with a product.
