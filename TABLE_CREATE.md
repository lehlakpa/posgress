# Table Create API

Dining table सिर्जना गर्दा API ले एउटा QR token बनाउँछ। Response मा आएको QR link ग्राहकले menu हेरेर order गर्ने table सँग जोडिन्छ।

## Endpoint

```http
POST /api/tables
Authorization: Bearer <accessToken>
Content-Type: application/json
```

यो endpoint मा login बाट आएको valid access token चाहिन्छ।

## Request body

`table_name` आवश्यक string हो र खाली हुन मिल्दैन।

```json
{
  "table_name": "Table 1"
}
```

## Success response

सफल हुँदा HTTP `201` आउँछ। `qr_image_url` लाई `<img>` मा देखाउन वा QR छाप्न प्रयोग गर्नुहोस्। ग्राहकले scan गर्दा `order_url` खुल्छ।

```json
{
  "success": true,
  "data": {
    "id": 1,
    "table_name": "Table 1",
    "qr_token": "<uuid>",
    "created_at": "2026-12-13T10:00:00.000Z",
    "order_url": "https://your-api.example/products?table=<uuid>",
    "qr_image_url": "https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=...",
    "qr_generator_page": null
  }
}
```

- `qr_token`: table पहिचान गर्ने unique token। Order flow मा यसलाई table token का रूपमा प्रयोग गरिन्छ।
- `order_url`: ग्राहकका लागि तयार link।
- `qr_image_url`: तयार QR image को URL।
- `qr_generator_page`: API को `QR_PYTHON` environment variable को value; सेट नभए `null`।

## Frontend उदाहरण

```js
const response = await fetch(`${API_BASE}/api/tables`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({ table_name: "Table 1" })
});

const result = await response.json();
if (!response.ok) throw new Error(result.message);

// QR देखाउने
const qrImageUrl = result.data.qr_image_url;
```

QR link मा API को public origin प्रयोग हुन्छ। `APP_BASE_URL` सेट भए त्यसैलाई प्रयोग गरिन्छ; नत्र request को host बाट origin बनाइन्छ। Production मा QR scan गर्दा सही public URL खुलोस् भनेर `APP_BASE_URL` मिलाउनुहोस्।

## सामान्य error

| HTTP status | अर्थ |
| --- | --- |
| `400` | `table_name` छुटेको वा खाली छ |
| `401` | Access token छैन वा मान्य छैन |
| `500` | Table सिर्जना गर्दा server/database error आयो |

Error response को उदाहरण:

```json
{
  "success": false,
  "message": "table_name is required"
}
```
