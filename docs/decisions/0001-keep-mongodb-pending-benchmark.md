# ADR 0001 — Retain MongoDB through baseline recovery

**Status** Accepted as an interim decision in Phase 02.

The current catalog, Admin API and media metadata use Mongoose. Retain MongoDB while recovering and validating the baseline. Changing storage now would combine recovery with schema, query and data conversion work.

Reopen this decision in Phase 06. Compare MongoDB, PostgreSQL, MySQL/MariaDB and other justified options on a representative Linux VPS workload. Compare CPU and RAM, latency and throughput for catalog searches and filters, order/payment/inventory concurrency and integrity, scaling, migration and maintenance cost, and backup and restore. Include representative data, measurement conditions and correctness checks with the result. A proposed change requires MeriJ’s approval.
