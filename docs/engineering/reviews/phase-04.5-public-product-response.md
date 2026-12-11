# Phase 04.5 evidence packet · Public product response contract

## Review request

Independently assess the separation between public and admin product responses. Which product and variant fields belong in the public list and detail contracts? Evaluate explicit field allowlists at the query and serialization boundaries, identify regressions to watch for, and propose response-contract tests for both public endpoints. Cite the supplied evidence for each finding and identify any additional evidence needed.

## Revision and local changes

- Reviewed Git HEAD `25f8283b2d55947fca76640c390a3b88081f5d54`, on `docs/adaptive-multi-model-review` based on `main`.
- The working tree has Phase 04.4 documentation edits and this packet, plus an unrelated untracked local guide excluded from this review. The index is empty of staged changes. Product source and dependencies are the same as HEAD.

## Expected behavior and constraints

Public responses should include only fields deliberately approved for their endpoint, including nested fields and populated objects. Preserve publication filtering, list pagination and required storefront behavior. Keep the existing fields needed by authorized admin callers. Use only these source excerpts and summaries for the first pass. Do not query live endpoints or use production or customer data. Discuss implementation boundaries and test design without changing product code.

## Source evidence

1. **Public routing and query behavior.** The server mounts the API at `/api`, and the root router mounts `/products`. The two route registrations are `router.get("/", getPublicProducts)` and `router.get("/:slug", getPublicProductBySlug)` with no auth middleware on those registrations. Both queries require active and visible products with either no publication date or a publication date at or before the current time. List uses `.select("-expertReview.content")`, and both queries use `.populate("categoryId", "name slug").lean()`. The list returns `data.items` with `page`, `limit`, `total` and `totalPages`. Detail returns the shaped product in `data` and returns 404 for an unmatched product. Both call `shapeProductForResponse`.

   Source at HEAD: [server mount](../../../backend/server.js#L62), [product mount](../../../backend/routers/index.js#L20), [public route registrations](../../../backend/routers/Storefront/productRouters.js#L8), [public controller](../../../backend/controllers/Storefront/productController.js#L54).

2. **Schema selection and nested fields.** The product schema defines root `cost` with `select: false`. The variant schema declares the following field. The model also declares `related.adminOnlySimilarTags` as an array of lowercase, trimmed strings, and defines inventory quantities and a product-level low-stock threshold.

   ```js
   cost: { type: Number, min: 0, validate: { validator: isIntOrUndef } },
   ```

   Source at HEAD: [variant schema](../../../backend/models/productModel.js#L192), [product schema](../../../backend/models/productModel.js#L275), [related fields](../../../backend/models/productModel.js#L404).

3. **Shared formatter and authenticated callers.** The formatter begins with the excerpt below. It normalizes media and share image, sanitizes overview HTML, derives `reviewExcerpt` by taking the first 240 characters of trimmed `expertReview.plainText`, and deletes `shortDescription`. Admin list and search use `.select("+cost -expertReview.content")`; admin detail uses `.select("+cost")`. Admin read routes require JWT and the admin role. Admin create and update also use the shared formatter.

   ```js
   const base = p && typeof p.toObject === "function" ? p.toObject() : p;
   const { media, primaryMediaUrl } = buildUnifiedMediaForResponse(base || {});
   const shaped = {
     ...(base || {}),
     media,
     titleImage: shapeTitleImageForResponse(base?.titleImage) || base?.titleImage,
     primaryMediaUrl: shapeTitleImageForResponse(base?.titleImage)?.main?.url || primaryMediaUrl,
   };
   ```

   Source at HEAD: [response formatter](../../../backend/controllers/Admin-Panel/Products/product/productHelpers.js#L851), [admin query controller](../../../backend/controllers/Admin-Panel/Products/product/queryProductController.js#L52), [admin routes](../../../backend/routers/Admin-Panel/products/productRouters.js#L18), [admin create](../../../backend/controllers/Admin-Panel/Products/product/createProductController.js#L371), [admin update](../../../backend/controllers/Admin-Panel/Products/product/updateProductController.js#L444).

4. **Known storefront callers.** List renders product cards and `reviewExcerpt`. The detail page uses the media and review fields, and the spec and review tabs read `specifications` and `expertReview.content`. The detail layout separately fetches the same API for SEO metadata. Account for legacy media normalization and for records missing optional fields when defining compatibility.

   Source at HEAD: [list](../../../frontend/src/app/products/page.jsx), [detail](../../../frontend/src/app/products/%5Bslug%5D/page.jsx), [content tabs](../../../frontend/src/components/ProductContentTabs.jsx), [detail metadata](../../../frontend/src/app/products/%5Bslug%5D/layout.jsx).

## Checks and open questions

- With Windows Node `24.13.0`, `node --check` passed for the public controller and router, shared formatter module, admin query controller and product model. The checked-in product-content tests cover normalization and sanitization. No HTTP, database or response-contract test was run for this packet. Phase 02 runtime validation remains open.
- Review which of the optional fields are legitimately public, particularly exact inventory, related-product metadata and rich review data. Flag where MeriJ must decide publication intent. Older records and consumers beyond the linked callers remain unverified.
- Propose complementary serializer and endpoint assertions using synthetic fixtures. Cover both response shapes, nested fields and future extra keys, visibility and publication rules, legacy or incomplete records, authorized admin behavior and the storefront fields that must remain available. Separate properties that can be checked without a database from behavior that needs an isolated integration test.

Return findings with impact, source references, assumptions and proposed verification. Identify trade-offs that require MeriJ's decision.
