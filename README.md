# PizzaHub — Pizza Ordering & Delivery Platform

PizzaHub is a role-based pizza ordering and delivery platform where customers can discover approved menu items from local restaurants, place delivery orders, and track order progress. Restaurant vendors can manage their restaurant profile, menu, and incoming orders, while administrators manage users, review menu submissions, and view platform transactions.

The application is split into two independent projects:

- **Client:** Next.js App Router application
- **Server:** Express.js REST API connected to MongoDB

## Live Demo

- **Client website:** https://pizzahub-client-mostakim.vercel.app
- **Server API health check:** https://pizzahub-server-mostakim.vercel.app/

## GitHub Repositories

> Replace the placeholders below with the actual GitHub repository URLs before submitting the project. The repository URLs were not included in the supplied project files.

- **Client repository:** `https://github.com/mostakimcode/pizza-hub-client`
- **Server repository:** `https://github.com/mostakimcode/pizza-hub-server`

## Main Features

### Public Website

- Responsive homepage with a pizza-themed layout.
- Featured menu items loaded from the API.
- Pizza categories and homepage information sections.
- Public menu browsing.
- Search menu items by name.
- Filter menu items by category and location.
- Sort menu items by newest, price ascending, and price descending.
- Loading, empty, and error states.

### Authentication and Authorization

- Email and password registration and login using Better Auth.
- Google sign-in; Google-created accounts are assigned the **customer** role.
- Public email/password registration supports **customer** and **vendor** roles.
- Admin accounts are not available through public registration; an administrator must assign the role securely.
- Password validation requires at least six characters, one uppercase letter, and one lowercase letter.
- JWT generation through Better Auth and JWT verification in the Express API using the Better Auth JWKS endpoint.
- Role-based authorization for customer, vendor, and admin API routes.
- Blocked accounts are prevented from using protected platform features.

### Customer Features

- Browse approved and available menu items.
- View menu item details after signing in.
- Place an order with a delivery date, delivery address, and optional message.
- View personal orders and their statuses.
- Cancel pending orders.
- Add and remove favourite menu items.
- View order status updates.
- Customer checkout is a **demo checkout**: it creates an order request and does not collect card details or charge the customer.

### Vendor Features

- Vendor dashboard with overview information.
- Create, view, update, and delete the vendor's own menu items.
- Upload menu images to ImgBB.
- View menu item approval and availability status.
- Free plan allows up to three active menu items; Premium provides unlimited active menu items.
- View incoming customer orders.
- Accept or reject pending orders.
- Upgrade to Premium through Stripe Checkout.
- Premium includes a vendor badge and featured homepage placement.

### Admin Features

- Admin dashboard and platform overview.
- View and search users.
- Block and unblock accounts.
- Review, approve, or reject submitted menu items.
- Delete menu items when required.
- View platform transactions.

### Profile and Image Upload

- Update profile name and profile image.
- Vendors can update their business name.
- Profile and menu images are uploaded to ImgBB through the Express API. The ImgBB API key is kept on the server.
- Users cannot update their own role, blocked status, or subscription status through profile settings.

### Premium Payment

- Vendors can purchase **Lifetime Premium** through a one-time Stripe Checkout payment.
- The client creates the Checkout Session using the signed-in vendor's Better Auth session.
- After checkout, the success page sends the Checkout Session ID to the Express API.
- The Express API retrieves the session from Stripe, checks ownership and payment status, stores the transaction, and activates Premium.
- Customer food orders do not use Stripe; their checkout is demonstration-only.

> **Payment implementation note:** The supplied code verifies the Stripe Checkout Session after the customer returns to the success page. A Stripe webhook endpoint is not included in the supplied server code yet. Therefore, automatic fulfilment when a payer does not return to the success page, and real-time subscription/payment event synchronization, are not implemented in this version.

## Technology Stack

### Client

- **Next.js 16** 
- **React 19** 
- **Better Auth** 
- **MongoDB Node.js Driver** and **Better Auth MongoDB Adapter** 
- **Tailwind CSS 4** 
- **Framer Motion** 
- **Radix UI Slot**, **class-variance-authority**, **clsx**, and **tailwind-merge** 
- **Lucide React** and **React Icons** 
- **React Hot Toast** 
- **Stripe Node SDK** 
- **Stripe.js** 
### Server

- **Node.js** 
- **Express 5** 
- **MongoDB Node.js Driver** 
- **JOSE** 
- **Stripe Node SDK** 
- **CORS** 
- **dotenv** 
- **Nodemon**

### NPM Packages

**Client dependencies**:

```text
@better-auth/mongo-adapter
@radix-ui/react-slot
@stripe/stripe-js
better-auth
class-variance-authority
clsx
framer-motion
lucide-react
mongodb
next
react
react-dom
react-hot-toast
react-icons
stripe
tailwind-merge
```

**Client development dependencies:**

```text
@tailwindcss/turbopack
babel-plugin-react-compiler
eslint
eslint-config-next
tailwindcss
```

**Server dependencies**:

```text
cors
dotenv
express
jose
mongodb
stripe
```

**Server development dependency:**

```text
nodemon
```

## Database Collections

Better Auth manages authentication records in the `users` collection. The application uses these business collections:

| Collection | Purpose |
|---|---|
| `users` | Better Auth user records, roles, profile information, and subscription details |
| `menuItems` | Vendor menu items, images, prices, locations, approval and availability status |
| `orders` | Customer order requests, delivery information, vendor/customer references, and order status |
| `transactions` | Verified vendor Premium payment records |

## Project Structure

The client and server are maintained as separate projects and should be installed and run independently.

```text
PizzaHub/
├── client/
│   ├── src/
│   │   ├── app/
│   │   │   ├── api/
│   │   │   │   ├── auth/[...all]/
│   │   │   │   └── checkout_sessions/
│   │   │   ├── browse/
│   │   │   ├── dashboard/
│   │   │   │   ├── admin/
│   │   │   │   ├── customer/
│   │   │   │   └── vendor/
│   │   │   ├── login/
│   │   │   ├── menu/[id]/
│   │   │   ├── payment/
│   │   │   ├── profile/
│   │   │   ├── signup/
│   │   │   └── lib/
│   │   └── components/
│   ├── package.json
│   └── .env                  # Local only; do not commit
│
└── server/
    ├── index.js
    ├── package.json
    └── .env                  # Local only; do not commit
```

## Requirements

- Node.js **20.9 or later** (Node.js 22 LTS is recommended).
- npm.
- MongoDB Atlas database or another reachable MongoDB deployment.
- Google OAuth credentials for Google sign-in.
- ImgBB API key for menu and profile image uploads.
- Stripe account and API key for testing the vendor Premium Checkout flow.

## Installation and Local Setup

Clone the two repositories into sibling folders, or place the client and server folders inside one local `PizzaHub` directory.

```text
PizzaHub/
├── client/
└── server/
```

### 1. Configure the Server

Open a terminal in the server directory:

```bash
cd server
npm install
```

Start the Express server:

```bash
npm run dev
```

The server runs locally at `http://localhost:8000`.

Check the API health endpoint:

```text
http://localhost:8000/
```

Expected response:

```json
{
  "success": true,
  "message": "PizzaHub API is running."
}
```


### 2. Configure the Client

Open a second terminal in the client directory:

```bash
cd client
npm install
```

Start the Next.js development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.



## Available Scripts

### Client

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the Next.js application for production |
| `npm run start` | Run the production build locally |
| `npm run lint` | Run ESLint |

### Server

| Command | Description |
|---|---|
| `npm run dev` | Start Express with Nodemon |
| `npm start` | Start Express with Node.js |

## API Overview

The Express API exposes the following main endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/` | API health check |
| `GET` | `/menu-items` | Public menu list with search, filtering, pagination/limit, and sorting |
| `GET` | `/menu-items/:id` | Retrieve an approved, available menu item (authenticated) |
| `POST` | `/uploads/image` | Upload a vendor menu image to ImgBB |
| `POST` | `/uploads/profile-image` | Upload an authenticated user's profile image to ImgBB |
| `GET/POST/PATCH/DELETE` | `/vendor/menu-items...` | Vendor menu item management |
| `POST` | `/orders` | Place a customer order request |
| `GET` | `/orders/my` | Retrieve the signed-in customer's orders |
| `PATCH` | `/orders/:id/cancel` | Cancel an eligible pending order |
| `GET` | `/vendor/orders` | Retrieve orders for the signed-in vendor |
| `PATCH` | `/vendor/orders/:id/status` | Accept or reject a pending vendor order |
| `GET/POST/DELETE` | `/favorites...` | Manage customer favourites |
| `GET` | `/dashboard/overview` | Role-specific dashboard overview |
| `GET/PATCH` | `/admin/users...` | Admin user management and blocking |
| `GET/PATCH/DELETE` | `/admin/menu-items...` | Admin menu review and moderation |
| `GET` | `/admin/transactions` | View platform transactions |
| `GET/PATCH` | `/profile` | Retrieve and update the current user's profile |
| `POST` | `/payments/checkout-verify` | Verify a Stripe Checkout Session and activate Lifetime Premium |

### Menu Search and Sorting

The `/menu-items` endpoint accepts query parameters for menu search and filtering. The client uses:

- `search` — search menu items by name.
- `category` — filter by category.
- `location` — filter by restaurant location.
- `sort` — sort by `newest`, `price_asc`, `price_desc`, or `featured`.
- `limit` — maximum number of items returned.

Example:

```text
GET /menu-items?search=chicken&category=Meat%20Lovers&location=Dhaka&sort=price_asc&limit=20
```

## Authentication and API Security Flow

1. The user signs in or registers through Better Auth in the Next.js application.
2. The client obtains a JWT through the Better Auth JWT client plugin.
3. The client API helper sends the JWT in the `Authorization: Bearer <token>` header when calling protected Express endpoints.
4. Express verifies the token using `jose` and the Better Auth JWKS endpoint at `${CLIENT_URL}/api/auth/jwks`.
5. Express loads the current user from MongoDB and uses the stored role and blocked status; it does not trust a role sent by the browser.
6. Role middleware restricts vendor and admin operations. Resource ownership is checked for protected updates and deletes.

## Deployment

The client and server are deployed as separate Vercel projects.

- **Client Vercel project:** deploy the Next.js repository with the Next.js framework preset.
- **Server Vercel project:** deploy the Express repository with the server entry point exported from `index.js`.
- Set the client `NEXT_PUBLIC_SERVER_URL` to the deployed server URL.
- Set the server `CLIENT_URL` to the deployed client URL. This must match the frontend origin used by Better Auth and CORS.
- Set the client `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to the deployed client URL.
- Add all required environment variables to the correct Vercel project and redeploy after changing them.
- Add the production client URL and `/api/auth/callback/google` redirect URI to the Google OAuth web client configuration.
- Configure MongoDB Atlas network access so the deployed client/server functions can reach the database.

Live URLs are listed at the top of this README.

## Current Implementation Notes

- Customer checkout is a local/demo-style order flow; no customer card data is collected and no customer payment is processed.
- Vendor Premium uses a one-time Stripe Checkout payment and is activated after the backend verifies the completed, paid Checkout Session.
- Admin role assignment is a manual/owner-controlled operation and is not offered in public registration.

