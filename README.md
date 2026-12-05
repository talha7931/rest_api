# Product REST API

Backend-only product CRUD API using Node.js, Express, Mongoose, and MongoDB Atlas.

## Run locally

1. Install Node.js 18 or newer.
2. Copy `.env.example` to `.env` and replace the placeholder `MONGODB_URI` with your MongoDB Atlas connection string. URL-encode special characters in the database username/password.
3. In Atlas, add your current IP address to **Network Access** and create a database user with read/write access to the intended database.
4. Run `npm install`, then `npm start`. The app waits for MongoDB to connect before opening `http://localhost:3000`.
5. Import `postman/Product API.postman_collection.json` in Postman. Set `baseUrl` if needed and run **POST - Create product** first; its test script saves the returned `_id` as `productId` for the following requests.

The service listens on `0.0.0.0` and uses `process.env.PORT` (default 3000).

## Endpoints

| Method | Path | Success |
| --- | --- | --- |
| POST | `/api/products` | 201 Created |
| GET | `/api/products` | 200 OK |
| GET | `/api/products/:id` | 200 OK |
| PUT | `/api/products/:id` | 200 OK |
| DELETE | `/api/products/:id` | 200 OK |

Product fields: `name` (required non-empty string, max 120 characters), `description` (optional string), `price` (required number >= 0), and `quantity` (required non-negative integer). Mongoose adds `createdAt` and `updatedAt`.

## MongoDB Compass

1. In Atlas, open **Database → Connect → Compass** and copy the connection string (or use the same URI configured in `.env`).
2. In MongoDB Compass, choose **New Connection**, paste the Atlas URI, and replace `<password>` with the database user's password. Do not share or commit this URI.
3. Connect and open the database name from the URI, then open the `products` collection. Mongoose creates the collection after the first product is inserted.
4. In Postman, create a product and refresh the Compass collection to see it. Run the GET request, update its `price` or `quantity` with PUT and refresh Compass, then DELETE it and refresh again to confirm removal.

If connection fails, confirm Atlas **Network Access** allows your current IP, the database user credentials are correct, and the URI points to the intended cluster. A local MongoDB service is not needed.

## Diagrams

### Product schema

```mermaid
erDiagram
  PRODUCTS {
    ObjectId _id
    String name
    String description
    Number price
    Number quantity
    Date createdAt
    Date updatedAt
  }
```

### API architecture

```mermaid
flowchart LR
  Postman --> Express_Routes --> Controller --> Mongoose_Model --> MongoDB_Atlas
```

## Deployment on Render

The existing Render web service is configured to deploy from `main`. It uses `npm install` and `npm start`. Set `MONGODB_URI` in the service's **Environment** settings to the same Atlas URI; never set it to a local address. Render supplies `PORT` automatically. A push to `main` starts the automatic deployment.

## Error responses

Errors use `{ "success": false, "error": { "message": "...", "details": [] } }` where details apply. Invalid input and IDs return 400, absent products return 404, duplicate key conflicts return 409, temporary MongoDB outages return 503, and unexpected errors return 500. Invalid JSON returns 400.
