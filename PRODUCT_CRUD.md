# Products: Add, Edit र Delete API

यो guide product manage गर्ने frontend का लागि हो। API ले `/api/products` र `/products` दुवै path support गर्छ। तलका उदाहरणमा `/api/products` प्रयोग गरिएको छ।

## साझा कुरा

- Add, edit र delete गर्न login बाट पाएको access token चाहिन्छ।
- Request header: `Authorization: Bearer <accessToken>`
- JSON request मा `Content-Type: application/json` राख्नुहोस्।
- `price` नेपाली रुपैयाँ (NPR) मा number पठाउनुहोस्; जस्तै `450`। Price शून्य वा त्योभन्दा बढी हुनुपर्छ।
- `product_name` खाली हुन मिल्दैन। `product_description` नदिएमा वा खाली भएमा `null` हुन्छ।
- `images` वैकल्पिक हो। बढीमा ३ वटा `http://` वा `https://` URL पठाउन सकिन्छ।

## Product थप्ने र फोटो upload गर्ने

Frontend मा फोटो छान्न `<input type="file" accept="image/png,image/jpeg,image/webp">` प्रयोग गर्नुहोस्। Product पहिले सिर्जना गरेर ID लिनुहोस्; त्यसपछि छानेको फोटो Cloudflare R2 मा upload गर्नुहोस्। Upload सफल भएपछि API ले public URL product record को image slot मा save गर्छ र updated product फर्काउँछ। एउटा product मा बढीमा ३ वटा फोटो राख्न सकिन्छ।

### 1. Product सिर्जना गर्नुहोस्

```http
POST /api/products
Authorization: Bearer <accessToken>
Content-Type: application/json
```

```json
{
  "product_name": "Chicken Momo",
  "product_description": "Steamed chicken momo, 10 pieces",
  "price": 220
}
```

सफल हुँदा HTTP `201` आउँछ:

```json
{
  "success": true,
  "data": {
    "id": 7,
    "product_name": "Chicken Momo",
    "product_description": "Steamed chicken momo, 10 pieces",
    "price": "220.00",
    "images": [],
    "currency": "NPR"
  }
}
```

Response बाट आएको `data.id` लाई photo upload गर्दा प्रयोग गर्नुहोस्।

### 2. छानेको फोटो upload गर्नुहोस्

```http
POST /api/products/:id/images/:slot
Authorization: Bearer <accessToken>
Content-Type: image/jpeg
```

`:id` product ID हो। `:slot` मा `1`, `2`, वा `3` पठाउनुहोस्। फोटोको raw file bytes request body मा पठाउनुहोस्; JSON वा multipart form पठाउनु पर्दैन। PNG, JPEG र WebP स्वीकार हुन्छन्; प्रत्येक फोटो बढीमा 10 MB हुनुपर्छ।

```js
const response = await fetch(`${API_BASE}/api/products/${productId}/images/1`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": file.type
  },
  body: file
});

const result = await response.json();
// result.data मा Cloudflare URL save भएको updated product आउँछ
```

थप फोटोका लागि slot `2` र `3` प्रयोग गर्नुहोस्। एउटै slot मा फेरि upload गर्दा पुरानो URL नयाँ URL ले बदलिन्छ। Upload fail भए product record पहिले नै बनेको हुन्छ; फोटो upload फेरि प्रयास गर्न सकिन्छ।


## Product edit गर्ने

```http
PUT /api/products/:id
Authorization: Bearer <accessToken>
Content-Type: application/json
```

उदाहरण: ID `7` भएको product edit गर्ने:

```json
{
  "product_name": "Chicken Momo",
  "product_description": "Steamed chicken momo, 12 pieces",
  "price": 260
}
```

Edit गर्दा नाम र price सहित पूरा product विवरण पठाउनुहोस्। `images` नपठाए हालका image URL यथावत् रहन्छन्। `"images": []` पठाए सबै image URL हट्छन्।

```json
{
  "success": true,
  "data": {
    "id": 7,
    "product_name": "Chicken Momo",
    "product_description": "Steamed chicken momo, 12 pieces",
    "price": "260.00",
    "images": [],
    "currency": "NPR"
  }
}
```

## Product delete गर्ने

```http
DELETE /api/products/:id
Authorization: Bearer <accessToken>
```

उदाहरण:

```http
DELETE /api/products/7
```

सफल response:

```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

पहिले बनेका order को history रहन्छ; product delete भएपछि order मा product reference खाली हुन सक्छ, तर त्यसबेलाको product name र price सुरक्षित रहन्छ।

## सामान्य error

| HTTP status | अर्थ |
| --- | --- |
| `400` | Product name, price, description वा image URL अमान्य छ |
| `401` | Token छैन वा मान्य छैन |
| `404` | Edit/delete गर्न खोजिएको product भेटिएन |
| `500` | Server वा database error |

Response को error format: `{"success": false, "message": "..."}`।

API ले `images` field मा public URL सीधै पठाउन पनि स्वीकार गर्छ। तर UI मा file छानेर upload गर्दा माथिको upload endpoint प्रयोग गर्नुहोस्।
