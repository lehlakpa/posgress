import test from "node:test";
import assert from "node:assert/strict";
import { validateProductPayload } from "../src/utils/product-validation.js";

test("normalizes a valid product and fills missing image slots", () => {
  assert.deepEqual(validateProductPayload({
    product_name: "  Coffee  ",
    product_description: "  Fresh roast  ",
    price: "250",
    images: ["https://example.com/coffee.png"]
  }), {
    product_name: "Coffee",
    product_description: "Fresh roast",
    price: 250,
    images: ["https://example.com/coffee.png", null, null],
    imagesProvided: true
  });
});

test("accepts products without images and marks image field as omitted", () => {
  assert.deepEqual(validateProductPayload({ product_name: "Tea", price: 100 }), {
    product_name: "Tea",
    product_description: null,
    price: 100,
    images: [null, null, null],
    imagesProvided: false
  });
});

test("rejects missing names, negative or nonnumeric prices, and invalid images", () => {
  assert.equal(validateProductPayload({ product_name: " ", price: 10 }), null);
  assert.equal(validateProductPayload({ product_name: "Tea", price: -1 }), null);
  assert.equal(validateProductPayload({ product_name: "Tea", price: "abc" }), null);
  assert.equal(validateProductPayload({ product_name: "Tea", price: 10, images: ["file:///tmp/x"] }), null);
  assert.equal(validateProductPayload({ product_name: "Tea", price: 10, images: [null, null, null, null] }), null);
});
