# Food Ordering App API

A REST API for a food ordering app, built with Node.js, Express and MongoDB (Mongoose).

## Features

- Register and login with bcrypt and JWT
- Role-based access control (customer and admin)
- Food categories and meals (admin managed)
- Shopping cart per user
- Orders with status tracking
- Meal reviews and ratings (delivered orders only)
- Helmet, rate limiting, input validation and central error handling

## Setup

1. Install packages: `npm install`
2. Copy `.env.example` to `.env` and fill in the values
3. Run in development: `npm run dev`
4. Run in production: `npm start`

## Environment variables

| Name | Purpose |
|---|---|
| `PORT` | Port the server runs on (Render sets this itself) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign login tokens |
| `NODE_ENV` | Set to `production` when deployed |
| `CLIENT_URL` | Allowed frontend URL(s), comma separated |

## Endpoints

Routes marked **Auth** need `Authorization: Bearer <token>`.

### Auth
| Method | URL | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |

### Categories
| Method | URL | Access |
|---|---|---|
| GET | `/api/categories` | Public |
| POST | `/api/categories` | Admin |

### Meals
| Method | URL | Access |
|---|---|---|
| GET | `/api/meals` | Public |
| GET | `/api/meals/:id` | Public |
| POST | `/api/meals` | Admin |
| PUT | `/api/meals/:id` | Admin |
| DELETE | `/api/meals/:id` | Admin |

### Cart
| Method | URL | Access |
|---|---|---|
| GET | `/api/cart` | Auth |
| POST | `/api/cart` | Auth |
| PUT | `/api/cart/:mealId` | Auth |
| DELETE | `/api/cart/:mealId` | Auth |
| DELETE | `/api/cart` | Auth |

### Orders
| Method | URL | Access |
|---|---|---|
| POST | `/api/orders` | Auth |
| GET | `/api/orders/my-orders` | Auth |
| GET | `/api/orders/:id` | Owner or admin |
| PUT | `/api/orders/:id/cancel` | Owner (pending only) |
| GET | `/api/orders` | Admin |
| PUT | `/api/orders/:id/status` | Admin |

### Reviews
| Method | URL | Access |
|---|---|---|
| GET | `/api/reviews/meal/:mealId` | Public |
| POST | `/api/reviews` | Auth (delivered orders only) |
| PUT | `/api/reviews/:id` | Owner |
| DELETE | `/api/reviews/:id` | Owner or admin |

### Health
| Method | URL | Access |
|---|---|---|
| GET | `/health` | Public |