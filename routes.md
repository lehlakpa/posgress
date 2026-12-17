# note dont analyze this this is just for the developer test

https://posgress.vercel.app/api/auth/register
{
  "fullname": "Asha Rai",
  "username": "asha",
  "number": "9800000000",
  "gender": "female",
  "date_of_birth": "2000-05-20",
  "password": "StrongPass123",
  "profile_url": null
}

https://posgress.vercel.app/api/auth/login
{
  "username": "asha",
  "password": "StrongPass123"
}

https://posgress.vercel.app/api/auth/me
header: authorization Bearer<accessToken>


https://posgress.vercel.app/api/auth/refresh 
{
  "refreshToken": "<refreshToken>"
}
https://posgress.vercel.app/api/auth/logout
{
  "refreshToken": "<हालको refreshToken>"
}

	/products-get
  {
  "product_name": "Momo",
  "product_description": "Chicken momo",
  "price": 180,
  "images": [
    "https://example.com/momo-1.jpg",
    "https://example.com/momo-2.jpg",
    "https://example.com/momo-3.jpg"
  ]
}

# Frontend API guide

Base URL examples:

- Local: `http://localhost:3000`
- Production: your deployed API origin

All product prices, order line amounts, and totals are in Nepalese Rupees (NPR). Send `price` as a number of rupees; for example, `450` means NPR 450.00.

All JSON endpoints use `Content-Type: application/json`. Authenticated endpoints use:

```http
Authorization: Bearer <accessToken>
```

## Customer QR ordering flow

The QR link opens the public customer products/order page at:

```text
GET /products?table=<qr_token>
```

This browser page does not need authentication. It reads the QR token, displays products for that table, lets the customer change quantities, calculates the total, and submits the order with cash or bank selected. A separate frontend can use the API calls below to implement the same flow.

### Load the table and menu

```http
GET /api/orders/menu/:tableToken
```

No authentication required. Example response:

```json
{
  "success": true,
  "data": {
    "table": { "id": 1, "table_name": "Table 1" },
    "products": [
      {
        "id": 7,
        "product_name": "Coffee",
        "product_description": "Ground coffee",
        "images": ["https://cdn.example.com/coffee-1.jpg", "https://cdn.example.com/coffee-2.jpg"],
        "price": "450.00",
        "currency": "NPR"
      }
    ]
  }
}
```

Use `table.qr_token` from the QR link as `:tableToken`. Keep that token with the cart and send it when submitting the order. The backend calculates the total from current database prices; do not send a client-calculated total as authoritative.

### Submit an order

```http
POST /api/orders
```

No authentication required. Provide the customer's name and 10-digit phone number. `product_id` and `quantity` must be positive integers. `payment_method` must be `cash` or `bank`.

```json
{
  "table_token": "<qr_token>",
  "customer_name": "Asha Rai",
  "customer_number": "9841234567",
  "items": [
    { "product_id": 7, "quantity": 2 },
    { "product_id": 9, "quantity": 1 }
  ],
  "payment_method": "cash"
}
```

Example response:

```json
{
  "success": true,
  "data": {
    "id": 25,
    "table_id": 1,
    "customer_name": "Asha Rai",
    "customer_number": "9841234567",
    "payment_method": "cash",
    "payment_status": "pending",
    "total_amount": "900.00",
    "currency": "NPR",
    "created_at": "2026-12-13T10:00:00.000Z",
    "items": [
      {
        "product_id": 7,
        "product_name": "Coffee",
        "quantity": 2,
        "unit_price": 450,
        "line_total": 900
      }
    ],
    "table_name": "Table 1"
  }
}
```

For bank payment, send `"payment_method": "bank"`. The order is recorded as `pending`; no bank gateway or payment confirmation is connected yet.

## Table management and QR codes

Both table endpoints require an access token.

### Create a table

```http
POST /api/tables
```

```json
{ "table_name": "Table 1" }
```

The response contains `qr_token`, `order_url`, and `qr_image_url`. Show `qr_image_url` as an image or let staff download it for printing. The QR opens the order page with the table already selected. `qr_generator_page` is read from the API's `QR_PYTHON` environment variable.

```json
{
  "success": true,
  "data": {
    "id": 1,
    "table_name": "Table 1",
    "qr_token": "<uuid>",
    "order_url": "https://your-api.example/products?table=<uuid>",
    "qr_image_url": "https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=...",
    "qr_generator_page": "<value from QR_PYTHON environment variable>"
  }
}
```

### List tables

```http
GET /api/tables
```

Returns active tables with their QR URLs. Use `APP_BASE_URL` in the API environment to set the public origin used when building QR links. If unset, the request host is used.

## Products

### List products (public)

```http
GET /api/products
```

For browser navigation with `Accept: text/html`, `GET /products?table=<qr_token>` serves the customer order page instead of product JSON.

### Get one product (public)

```http
GET /products/:id
```

### Add a product (access token required)

```http
POST /products
```

```json
{
  "product_name": "Coffee",
  "product_description": "Ground coffee",
  "price": 450,
  "images": [
    "https://cdn.example.com/coffee-front.jpg",
    "https://cdn.example.com/coffee-side.jpg",
    "https://cdn.example.com/coffee-back.jpg"
  ]
}
```

`images` is optional and accepts up to three public `http://` or `https://` image URLs. It may contain fewer than three URLs. The API returns these as `images` on product list, detail, create, and update responses. On update, omitting `images` keeps the existing photos; sending `"images": []` clears them. To upload photo files directly to Cloudflare R2, create the product first and then use the image upload endpoint below.

### Upload a product photo to Cloudflare R2 (access token required)

```http
POST /products/:id/images/:slot
Authorization: Bearer <accessToken>
Content-Type: image/jpeg
```

`:slot` must be `1`, `2`, or `3`. Send the image file bytes as the raw request body (not JSON or multipart form data). PNG, JPEG, and WebP are accepted, up to 5 MB per image.

```js
const response = await fetch(`${API_BASE}/products/${productId}/images/1`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": file.type
  },
  body: file
});
const result = await response.json();
// result.data.images contains the saved Cloudflare public URL(s)
// result.uploaded_image_url is the URL for this upload
```

Repeat with slots `2` and `3` for more photos. Uploading another photo to an occupied slot replaces the URL saved on the product.

### Edit a product (access token required)

```http
PUT /products/:id
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Example: edit product with ID `7`:

```json
{
  "product_name": "Chicken Momo",
  "product_description": "Steamed chicken momo, 10 pieces",
  "price": 220,
  "images": [
    "https://cdn.example.com/chicken-momo-1.jpg",
    "https://cdn.example.com/chicken-momo-2.jpg"
  ]
}
```

Omit `images` to keep the current photos, or send an empty array to remove them. Success response:

```json
{
  "success": true,
  "data": {
    "id": 7,
    "product_name": "Chicken Momo",
    "product_description": "Steamed chicken momo, 10 pieces",
    "price": "220.00",
    "images": [
      "https://cdn.example.com/chicken-momo-1.jpg",
      "https://cdn.example.com/chicken-momo-2.jpg"
    ]
  }
}
```

### Delete a product (access token required)

```http
DELETE /products/:id
Authorization: Bearer <accessToken>
```

Example: delete product with ID `7`:

```http
DELETE /products/7
```

Success response:

```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

Deleting a product referenced by existing order items leaves the order history intact; its product reference becomes empty while the saved product name and price remain on that order.

## Login to get an access token

```http
POST /api/auth/login
```

```json
{ "username": "asha", "password": "StrongPass123" }
```

Read `data.accessToken` from the response and use it in the `Authorization` header for table and product management.

## Common errors

- `400`: invalid/missing input
- `401`: missing or invalid access token on protected routes
- `404`: unknown product or table token
- `500`: server/database error

Database schema changes are in `migrations/003_product_fields.sql`, `migrations/004_tables_and_orders.sql`, and `migrations/005_product_images.sql`; apply the migrations before using the changed product, table, order, and photo APIs.
# Frontend API guide

Base URL examples:

- Local: `http://localhost:3000`
- Production: your deployed API origin

All product prices, order line amounts, and totals are in Nepalese Rupees (NPR). Send `price` as a number of rupees; for example, `450` means NPR 450.00.

All JSON endpoints use `Content-Type: application/json`. Authenticated endpoints use:

```http
Authorization: Bearer <accessToken>
```

## Customer QR ordering flow

The QR link opens the public customer products/order page at:

```text
GET /products?table=<qr_token>
```

This browser page does not need authentication. It reads the QR token, displays products for that table, lets the customer change quantities, calculates the total, and submits the order with cash or bank selected. A separate frontend can use the API calls below to implement the same flow.

### Load the table and menu

```http
GET /api/orders/menu/:tableToken
```

No authentication required. Example response:

```json
{
  "success": true,
  "data": {
    "table": { "id": 1, "table_name": "Table 1" },
    "products": [
      {
        "id": 7,
        "product_name": "Coffee",
        "product_description": "Ground coffee",
        "images": ["https://cdn.example.com/coffee-1.jpg", "https://cdn.example.com/coffee-2.jpg"],
        "price": "450.00",
        "currency": "NPR"
      }
    ]
  }
}
```

Use `table.qr_token` from the QR link as `:tableToken`. Keep that token with the cart and send it when submitting the order. The backend calculates the total from current database prices; do not send a client-calculated total as authoritative.

### Submit an order

```http
POST /api/orders
```

No authentication required. Provide the customer's name and 10-digit phone number. `product_id` and `quantity` must be positive integers. `payment_method` must be `cash` or `bank`.

```json
{
  "table_token": "<qr_token>",
  "customer_name": "Asha Rai",
  "customer_number": "9841234567",
  "items": [
    { "product_id": 7, "quantity": 2 },
    { "product_id": 9, "quantity": 1 }
  ],
  "payment_method": "cash"
}
```

Example response:

```json
{
  "success": true,
  "data": {
    "id": 25,
    "table_id": 1,
    "customer_name": "Asha Rai",
    "customer_number": "9841234567",
    "payment_method": "cash",
    "payment_status": "pending",
    "total_amount": "900.00",
    "currency": "NPR",
    "created_at": "2026-12-13T10:00:00.000Z",
    "items": [
      {
        "product_id": 7,
        "product_name": "Coffee",
        "quantity": 2,
        "unit_price": 450,
        "line_total": 900
      }
    ],
    "table_name": "Table 1"
  }
}
```

For bank payment, send `"payment_method": "bank"`. The order is recorded as `pending`; no bank gateway or payment confirmation is connected yet.

## Table management and QR codes

Both table endpoints require an access token.

### Create a table

```http
POST /api/tables
```

```json
{ "table_name": "Table 1" }
```

The response contains `qr_token`, `order_url`, and `qr_image_url`. Show `qr_image_url` as an image or let staff download it for printing. The QR opens the order page with the table already selected. `qr_generator_page` is read from the API's `QR_PYTHON` environment variable.

```json
{
  "success": true,
  "data": {
    "id": 1,
    "table_name": "Table 1",
    "qr_token": "<uuid>",
    "order_url": "https://your-api.example/products?table=<uuid>",
    "qr_image_url": "https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=...",
    "qr_generator_page": "<value from QR_PYTHON environment variable>"
  }
}
```

### List tables

```http
GET /api/tables
```

Returns active tables with their QR URLs. Use `APP_BASE_URL` in the API environment to set the public origin used when building QR links. If unset, the request host is used.

## Products

### List products (public)

```http
GET /api/products
```

For browser navigation with `Accept: text/html`, `GET /products?table=<qr_token>` serves the customer order page instead of product JSON.

### Get one product (public)

```http
GET /products/:id
```

### Add a product (access token required)

```http
POST /products
```

```json
{
  "product_name": "Coffee",
  "product_description": "Ground coffee",
  "price": 450,
  "images": [
    "https://cdn.example.com/coffee-front.jpg",
    "https://cdn.example.com/coffee-side.jpg",
    "https://cdn.example.com/coffee-back.jpg"
  ]
}
```

`images` is optional and accepts up to three public `http://` or `https://` image URLs. It may contain fewer than three URLs. The API returns these as `images` on product list, detail, create, and update responses. On update, omitting `images` keeps the existing photos; sending `"images": []` clears them. To upload photo files directly to Cloudflare R2, create the product first and then use the image upload endpoint below.

### Upload a product photo to Cloudflare R2 (access token required)

```http
POST /products/:id/images/:slot
Authorization: Bearer <accessToken>
Content-Type: image/jpeg
```

`:slot` must be `1`, `2`, or `3`. Send the image file bytes as the raw request body (not JSON or multipart form data). PNG, JPEG, and WebP are accepted, up to 5 MB per image.

```js
const response = await fetch(`${API_BASE}/products/${productId}/images/1`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": file.type
  },
  body: file
});
const result = await response.json();
// result.data.images contains the saved Cloudflare public URL(s)
// result.uploaded_image_url is the URL for this upload
```

Repeat with slots `2` and `3` for more photos. Uploading another photo to an occupied slot replaces the URL saved on the product.

### Edit a product (access token required)

```http
PUT /products/:id
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Example: edit product with ID `7`:

```json
{
  "product_name": "Chicken Momo",
  "product_description": "Steamed chicken momo, 10 pieces",
  "price": 220,
  "images": [
    "https://cdn.example.com/chicken-momo-1.jpg",
    "https://cdn.example.com/chicken-momo-2.jpg"
  ]
}
```

Omit `images` to keep the current photos, or send an empty array to remove them. Success response:

```json
{
  "success": true,
  "data": {
    "id": 7,
    "product_name": "Chicken Momo",
    "product_description": "Steamed chicken momo, 10 pieces",
    "price": "220.00",
    "images": [
      "https://cdn.example.com/chicken-momo-1.jpg",
      "https://cdn.example.com/chicken-momo-2.jpg"
    ]
  }
}
```

### Delete a product (access token required)

```http
DELETE /products/:id
Authorization: Bearer <accessToken>
```

Example: delete product with ID `7`:

```http
DELETE /products/7
```

Success response:

```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

Deleting a product referenced by existing order items leaves the order history intact; its product reference becomes empty while the saved product name and price remain on that order.

## Login to get an access token

```http
POST /api/auth/login
```

```json
{ "username": "asha", "password": "StrongPass123" }
```

Read `data.accessToken` from the response and use it in the `Authorization` header for table and product management.

## Common errors

- `400`: invalid/missing input
- `401`: missing or invalid access token on protected routes
- `404`: unknown product or table token
- `500`: server/database error

Database schema changes are in `migrations/003_product_fields.sql`, `migrations/004_tables_and_orders.sql`, and `migrations/005_product_images.sql`; apply the migrations before using the changed product, table, order, and photo APIs.
