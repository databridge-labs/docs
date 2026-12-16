# Configuration and execution

[Documentation home](../README.md) · [Complete master plan](../architecture/master-plan.md)

> Design specification — proposed capabilities unless explicitly marked verified.

### 38. Configuration-driven architecture

Illustrative advanced schema; v0.1 will use a smaller schema.

```yaml
version: 1
pipeline:
  name: customer_orders
  description: Consolidate customer and order records
connections:
  sales_db:
    type: postgresql
    host: ${POSTGRES_HOST}
    port: 5432
    database: sales
    username: ${POSTGRES_USER}
    password: ${POSTGRES_PASSWORD}
    sslmode: verify-full
sources:
  customers:
    connection: sales_db
    query: |
      SELECT customer_id, customer_name, country FROM customers
  orders:
    connection: sales_db
    query: |
      SELECT order_id, customer_id, amount FROM orders
transformations:
  - type: join
    left: orders
    right: customers
    on: [customer_id]
    how: left
    cardinality: many_to_one
    output: customer_orders
  - type: trim
    dataset: customer_orders
    columns: [customer_name, country]
validation:
  dataset: customer_orders
  rules:
    - type: not_null
      columns: [order_id, customer_id]
    - type: unique
      columns: [order_id]
    - type: range
      column: amount
      min: 0
destination:
  type: parquet
  dataset: customer_orders
  path: output/customer_orders.parquet
  mode: overwrite
execution:
  batch_size: 50000
  on_validation_failure: fail
```

### 39. Pipeline lifecycle

![Execution Lifecycle](diagrams/execution-lifecycle.svg)

### 40. Execution status

![Execution State](diagrams/execution-state.svg)

Retries are separate attempts; preserve failure history.

### 41. Verified CLI commands

```bash
databridge --help
databridge version
databridge validate pipeline.yaml
databridge run pipeline.yaml
```

Exit codes: 0 success, 1 handled execution failure, 2 invalid configuration. Other commands, detailed stage-specific codes and dry-run remain planned.

### 42. Verified Python SDK

```python
from databridge import Pipeline, DataBridgeError

try:
    result = Pipeline.from_yaml("pipeline.yaml").run()
    print(result.rows_loaded)
    print(result.duration_seconds)
except DataBridgeError as error:
    print(error)
```

Synchronous execution; secrets resolved at construction. No persistent run history yet.

### Current SQLite configuration

```yaml
version: 1
pipeline:
  name: customers
source:
  type: sqlite
  path: input/example.db
  query: SELECT id, name FROM customers
  schema:
    id: int64
    name: string
transformations:
  rename:
    id: customer_id
quality:
  required_columns: [customer_id]
destination:
  type: csv
  path: output/customers.csv
  mode: error
execution:
  batch_size: 1000
```

Create the source database and output directory first. Paths are relative to the working directory. Explicit SQLite schema avoids ambiguous null-only batches and rejects lossy conversions. The advanced configuration above is a future design, not runnable today.
