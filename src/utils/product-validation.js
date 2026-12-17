function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function parseImages(images) {
  if (images === undefined) return { values: [null, null, null], provided: false };
  if (!Array.isArray(images) || images.length > 3) return null;
  const values = [...images];
  while (values.length < 3) values.push(null);
  if (!values.every((value) => value == null || value === "" ||
      (typeof value === "string" && isHttpUrl(value)))) return null;
  return { values: values.map((value) => value || null), provided: true };
}

export function validateProductPayload(body) {
  const { product_name, product_description, price, images } = body ?? {};
  const numericPrice = Number(price);
  const parsedImages = parseImages(images);

  if (typeof product_name !== "string" || !product_name.trim() || price == null ||
      !Number.isFinite(numericPrice) || numericPrice < 0 ||
      (product_description != null && typeof product_description !== "string") || !parsedImages) {
    return null;
  }

  return {
    product_name: product_name.trim(),
    product_description: product_description?.trim() || null,
    price: numericPrice,
    images: parsedImages.values,
    imagesProvided: parsedImages.provided
  };
}
