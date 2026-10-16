# LPG Store System — API Contract

**Version:** 1.0 (full contract)
**Base URL (dev):** `http://localhost:5000`
**Last updated:** Phase 5

This document is the **single source of truth** for how the frontend talks to the
backend. Both team members must agree to changes here **before** changing code.

---

## Conventions

### Content type
All requests and responses use **JSON**:
```
Content-Type: application/json
```

### Authentication
Protected routes require a **Bearer token** in the header:
```
Authorization: Bearer <token>
```

The token is obtained from `POST /api/auth/login`.

### Success response shape
Every successful response returns the **data directly** (no wrapper):
```json
{ "id": 1, "name": "LPG Tank 11 kg", "price": 850 }
```
Or for lists:
```json
[ { "id": 1, ... }, { "id": 2, ... } ]
```

### Error response shape
Every error uses the same shape:
```json
{
  "error": "Human-readable message",
  "code": "OPTIONAL_MACHINE_CODE"
}
```

### HTTP status codes we use

| Code | Meaning | When |
|---|---|---|
| 200 | OK | Successful GET/PUT/DELETE |
| 201 | Created | Successful POST (new resource) |
| 400 | Bad Request | Validation failed |
| 401 | Unauthorized | Missing/invalid token, wrong credentials |
| 403 | Forbidden | Logged in, but role not allowed |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate (e.g. username taken) |
| 422 | Unprocessable | Business rule violated (e.g. insufficient stock) |
| 500 | Server Error | Unexpected error |

### Roles
- `admin` — full access (users, products, inventory, reports)
- `cashier` — POS, sales, view products only

---

## 1. Authentication

### 1.1 POST /api/auth/login

Log in with username + password. Returns a JWT token and the user's info.

**Auth required:** No

**Request body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Success response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "fullName": "System Administrator",
    "role": "admin"
  }
}
```

**Error responses:**
- `400` — missing username or password
  ```json
  { "error": "Username and password are required" }
  ```
- `401` — wrong credentials
  ```json
  { "error": "Invalid username or password" }
  ```
- `403` — account disabled
  ```json
  { "error": "Account is disabled" }
  ```

---

### 1.2 GET /api/auth/me

Return the currently logged-in user's info. Used by the frontend to verify a
token is still valid on page refresh.

**Auth required:** Yes

**Success response (200):**
```json
{
  "id": 1,
  "username": "admin",
  "fullName": "System Administrator",
  "role": "admin"
}
```

**Error responses:**
- `401` — no token / bad token
  ```json
  { "error": "Authentication required" }
  ```

---

### 1.3 POST /api/auth/logout

Optional for JWT (tokens are stateless). The frontend simply deletes the token.

**Auth required:** Yes

**Success response (200):**
```json
{ "message": "Logged out" }
```

---

## 2. Products

### 2.1 GET /api/products

List all active (non-archived) products. Supports optional search + category filter.

**Auth required:** Yes
**Allowed roles:** admin, cashier

**Query parameters (all optional):**
| Name | Type | Example | Notes |
|---|---|---|---|
| `search` | string | `11kg` | Case-insensitive name match |
| `category` | string | `11kg` | Exact category match |
| `includeArchived` | boolean | `true` | Admin-only; defaults to `false` |

**Success response (200):**
```json
[
  {
    "id": 3,
    "name": "LPG Tank 11 kg",
    "size": "11kg",
    "category": "11kg",
    "costPrice": 650,
    "sellingPrice": 850,
    "fullStock": 18,
    "emptyStock": 8,
    "lowStockThreshold": 5,
    "imageUrl": "https://placehold.co/300x300?text=11kg",
    "isArchived": false,
    "createdAt": "2026-10-16T12:00:00.000Z",
    "updatedAt": "2026-10-16T12:00:00.000Z"
  }
]
```

**Error responses:**
- `401` — not logged in

---

### 2.2 GET /api/products/:id

Get a single product by ID.

**Auth required:** Yes
**Allowed roles:** admin, cashier

**Success response (200):** same shape as one item above.

**Error responses:**
- `404` — product not found
  ```json
  { "error": "Product not found" }
  ```

---

### 2.3 POST /api/products

Create a new product.

**Auth required:** Yes
**Allowed roles:** admin

**Request body:**
```json
{
  "name": "LPG Tank 22 kg",
  "size": "22kg",
  "category": "22kg",
  "costPrice": 1200,
  "sellingPrice": 1550,
  "fullStock": 10,
  "emptyStock": 0,
  "lowStockThreshold": 3,
  "imageUrl": "https://placehold.co/300x300?text=22kg"
}
```

**Success response (201):**
```json
{
  "id": 5,
  "name": "LPG Tank 22 kg",
  ...
}
```

**Error responses:**
- `400` — missing required fields
  ```json
  { "error": "name, size, category, and sellingPrice are required" }
  ```
- `403` — not an admin
  ```json
  { "error": "Admin access required" }
  ```

---

### 2.4 PUT /api/products/:id

Update a product. Send only the fields you want to change.

**Auth required:** Yes
**Allowed roles:** admin

**Request body (example):**
```json
{
  "sellingPrice": 900,
  "lowStockThreshold": 4
}
```

**Success response (200):** updated product.

**Error responses:**
- `404` — product not found
- `403` — not an admin

---

### 2.5 PATCH /api/products/:id/archive

Soft-delete a product. We never hard-delete — the row stays, `is_archived` becomes `true`.

**Auth required:** Yes
**Allowed roles:** admin

**Request body:** none

**Success response (200):**
```json
{ "message": "Product archived", "id": 5 }
```

---

## 3. Inventory

### 3.1 GET /api/inventory/movements

List stock movements (history log).

**Auth required:** Yes
**Allowed roles:** admin, cashier

**Query parameters (all optional):**
| Name | Type | Notes |
|---|---|---|
| `productId` | number | Filter to a single product |
| `type` | string | `in` / `out` / `adjustment` / `exchange_in` / `exchange_out` |
| `from` | ISO date | Start of range |
| `to` | ISO date | End of range |

**Success response (200):**
```json
[
  {
    "id": 1,
    "productId": 3,
    "type": "in",
    "quantity": 10,
    "fullStockAfter": 20,
    "emptyStockAfter": 5,
    "reason": "Delivery from supplier",
    "userId": 1,
    "createdAt": "2026-10-16T10:00:00.000Z"
  }
]
```

---

### 3.2 POST /api/inventory/adjust

Record a stock adjustment (add or remove full tanks, add or remove empty tanks).

**Auth required:** Yes
**Allowed roles:** admin

**Request body:**
```json
{
  "productId": 3,
  "fullDelta": 10,
  "emptyDelta": 0,
  "reason": "Delivery from supplier"
}
```

> `fullDelta` and `emptyDelta` can be positive or negative.
> The server will refuse if the resulting stock would be negative.

**Success response (200):**
```json
{
  "productId": 3,
  "fullStock": 28,
  "emptyStock": 8,
  "movementId": 12
}
```

**Error responses:**
- `404` — product not found
- `422` — result would be negative
  ```json
  { "error": "Adjustment would result in negative full stock" }
  ```

---

### 3.3 POST /api/inventory/exchange

Record a tank exchange: customer returns an empty tank and receives a full tank.

**Auth required:** Yes
**Allowed roles:** admin, cashier

**Request body:**
```json
{
  "productId": 3,
  "quantity": 1,
  "refillPrice": 150
}
```

**Success response (200):**
```json
{
  "productId": 3,
  "quantity": 1,
  "fullStock": 17,
  "emptyStock": 9,
  "amountCharged": 150
}
```

**Error responses:**
- `422` — not enough full stock
  ```json
  { "error": "Insufficient full tank stock" }
  ```

---

## 4. Sales / POS

### 4.1 POST /api/sales

Complete a sale. The server:
1. Validates the cart
2. Checks stock for every item
3. Inserts a `sales` row and `sale_items` rows
4. Decrements product stock
5. Inserts `inventory_movements` rows
6. Returns the finished sale (with receipt number)

**All steps run in a single SQL transaction.** If any step fails, everything rolls back.

**Auth required:** Yes
**Allowed roles:** admin, cashier

**Request body:**
```json
{
  "items": [
    { "productId": 3, "quantity": 1 },
    { "productId": 2, "quantity": 2 }
  ],
  "cashReceived": 2000,
  "paymentMethod": "cash"
}
```

**Success response (201):**
```json
{
  "id": 45,
  "receiptNumber": "R-000045",
  "cashierId": 2,
  "cashierName": "Jane Cashier",
  "subtotal": 1690,
  "total": 1690,
  "cashReceived": 2000,
  "change": 310,
  "paymentMethod": "cash",
  "items": [
    { "productId": 3, "name": "LPG Tank 11 kg", "quantity": 1, "unitPrice": 850, "lineTotal": 850 },
    { "productId": 2, "name": "LPG Tank 5 kg",  "quantity": 2, "unitPrice": 420, "lineTotal": 840 }
  ],
  "createdAt": "2026-10-16T14:00:00.000Z"
}
```

**Error responses:**
- `400` — empty cart
  ```json
  { "error": "Cart cannot be empty" }
  ```
- `422` — insufficient stock
  ```json
  { "error": "Insufficient stock for LPG Tank 11 kg", "code": "INSUFFICIENT_STOCK", "productId": 3, "available": 0, "requested": 1 }
  ```
- `422` — cash insufficient
  ```json
  { "error": "Cash received is less than total", "code": "INSUFFICIENT_CASH" }
  ```

---

### 4.2 GET /api/sales

List sales transactions.

**Auth required:** Yes
**Allowed roles:** admin, cashier

**Query parameters (all optional):**
| Name | Type | Notes |
|---|---|---|
| `from` | ISO date | Filter by date range |
| `to` | ISO date | |
| `receiptNumber` | string | Search by receipt |
| `cashierId` | number | Filter by cashier |

**Success response (200):**
```json
[
  {
    "id": 45,
    "receiptNumber": "R-000045",
    "cashierId": 2,
    "total": 1690,
    "itemCount": 2,
    "createdAt": "2026-10-16T14:00:00.000Z"
  }
]
```

---

### 4.3 GET /api/sales/:id

Get a single sale with all line items.

**Auth required:** Yes
**Allowed roles:** admin, cashier

**Success response (200):** same shape as `POST /api/sales` response.

**Error responses:**
- `404` — sale not found

---

## 5. Reports

### 5.1 GET /api/reports/daily

Daily sales summary.

**Auth required:** Yes
**Allowed roles:** admin

**Query parameters:**
| Name | Type | Required | Notes |
|---|---|---|---|
| `date` | YYYY-MM-DD | No | Defaults to today |

**Success response (200):**
```json
{
  "date": "2026-10-16",
  "totalSales": 12340.50,
  "transactionCount": 17,
  "averageTransaction": 725.91,
  "topProducts": [
    { "productId": 3, "name": "LPG Tank 11 kg", "quantitySold": 8, "revenue": 6800 }
  ]
}
```

---

### 5.2 GET /api/reports/monthly

Monthly sales summary.

**Auth required:** Yes
**Allowed roles:** admin

**Query parameters:**
| Name | Type | Required | Notes |
|---|---|---|---|
| `year` | YYYY | No | Defaults to current year |
| `month` | 1-12 | No | Defaults to current month |

**Success response (200):**
```json
{
  "year": 2026,
  "month": 10,
  "totalSales": 234000.00,
  "transactionCount": 312,
  "averageTransaction": 750.00,
  "dailyBreakdown": [
    { "date": "2026-10-01", "total": 12000, "count": 15 },
    { "date": "2026-10-02", "total": 9800,  "count": 12 }
  ]
}
```

---

### 5.3 GET /api/reports/best-sellers

Top-selling products in a date range.

**Auth required:** Yes
**Allowed roles:** admin

**Query parameters:**
| Name | Type | Notes |
|---|---|---|
| `from` | ISO date | Required |
| `to` | ISO date | Required |
| `limit` | number | Defaults to 10 |

**Success response (200):**
```json
[
  { "productId": 3, "name": "LPG Tank 11 kg", "quantitySold": 120, "revenue": 102000 }
]
```

---

### 5.4 GET /api/reports/stock

Current stock report (full tanks, empty tanks, low-stock flags).

**Auth required:** Yes
**Allowed roles:** admin

**Success response (200):**
```json
[
  {
    "productId": 3,
    "name": "LPG Tank 11 kg",
    "fullStock": 18,
    "emptyStock": 8,
    "lowStockThreshold": 5,
    "isLowStock": false
  }
]
```

---

### 5.5 GET /api/reports/inventory-movements

Inventory movement report (same rows as `GET /api/inventory/movements`, but with
aggregates for a date range).

**Auth required:** Yes
**Allowed roles:** admin

**Query parameters:**
| Name | Type | Notes |
|---|---|---|
| `from` | ISO date | Required |
| `to` | ISO date | Required |

**Success response (200):**
```json
{
  "range": { "from": "2026-10-01", "to": "2026-10-31" },
  "summary": {
    "totalIn": 120,
    "totalOut": 98,
    "totalAdjustments": 4,
    "totalExchanges": 22
  },
  "movements": [
    { "id": 1, "productId": 3, "type": "in", "quantity": 10, "createdAt": "..." }
  ]
}
```

---

## Change log

| Date | Change | Author |
|---|---|---|
| Phase 5 | Initial full API contract (auth, products, inventory, sales, reports) | Team |