# Architecture

| Area | Entry and ownership |
| --- | --- |
| Next.js storefront and admin | [Routes and layouts](../frontend/src/app/), [shared UI and editors](../frontend/src/components/), [Axios client](../frontend/src/common/apiClient.js). The storefront and admin share a Persian RTL application. |
| Express API | [Bootstrap](../backend/server.js), [router](../backend/routers/index.js), [controllers](../backend/controllers/) and [middleware](../backend/middlewares/). Browser requests use the configured API base URL. |
| MongoDB | [Mongoose models](../backend/models/) cover users, OTP, categories, products, option/tag/currency catalogs and media metadata. Variants and product content are embedded. The current database decision is recorded in [ADR 0001](decisions/0001-keep-mongodb-pending-benchmark.md). |
| Object storage | [Media client](../frontend/src/lib/adminMedia.js) requests a presigned upload, uploads the object, and calls the API to save its metadata. [Storage client](../backend/utils/cloudSpace.js) uses S3-compatible operations. |
| Auth and roles | [Auth routes](../backend/routers/Auth/authRouters.js) provide password and OTP flows. API authorization uses [JWT middleware](../backend/middlewares/authTokenMid.js) and the [admin role check](../backend/middlewares/adminOnlyMid.js). |

Catalog, admin and media are the current product scope in source. Checkout, orders and payments are future phases. Implementation and operational gaps are tracked in the [roadmap and backlog](roadmap.md).
