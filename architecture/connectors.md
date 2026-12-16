# Connectivity architecture

[Documentation home](../README.md) · [Complete master plan](../architecture/master-plan.md)

> Design specification — proposed capabilities unless explicitly marked verified.

### 24. Database roadmap

| Area | Specification |
| --- | --- |
| SQLite | sqlite3 / verified |
| PostgreSQL | psycopg / v0.1 |
| MySQL | PyMySQL / v0.1 |
| ClickHouse | clickhouse-connect / planned; configuration committed |
| MariaDB | PyMySQL or compatible / v0.5 |
| SQL Server | pyodbc / v0.5 |
| Oracle | oracledb / v0.5 |
| Snowflake | snowflake-connector-python / v0.5 |
| Redshift | redshift-connector / v0.5 |
| BigQuery | google-cloud-bigquery / v0.5 |
| Databricks | databricks-sql-connector / later |
| MongoDB | pymongo / later |
| Elasticsearch | elasticsearch / later |

Remote access depends on network, authentication, permissions and driver compatibility.

### 25. File formats

| Area | Specification |
| --- | --- |
| CSV / TSV | PyArrow CSV writer verified; reading and TSV planned |
| XLSX | OpenPyXL; tabular data only, no arbitrary workbook preservation guarantee |
| JSON / NDJSON | Polars or standard library |
| Parquet | PyArrow / Polars |
| Arrow IPC | PyArrow |
| Avro / XML | Future, compatible or secure parser |

### 26. Object storage

| Area | Specification |
| --- | --- |
| S3 / MinIO | boto3 |
| Azure Blob | azure-storage-blob |
| ADLS Gen2 | azure-storage-file-datalake |

| Area | Specification |
| --- | --- |
| GCS | google-cloud-storage |

### 27. Connector contract

Explicit capabilities, resource ownership, types, errors and batch semantics. File connectors need not implement SQL.

Current source contract: `open_batches(batch_size)` returns a context manager yielding an iterator of Arrow record batches. The typed registry registers a name, configuration class and factory; mismatches fail explicitly. Discovery and entry-point plugins remain planned.

### 28. Connector execution

![Connector Execution](diagrams/connector-execution.svg)

### 29. Plugin system

Python package entry points for sources, destinations, transformations and quality rules. Plugins execute trusted Python code and are not sandboxed.

```toml
[project.entry-points."databridge.sources"]
custom_database = "custom_connector:CustomConnector"
```

## ClickHouse configuration (execution pending)

```yaml
source:
  type: clickhouse
  host: ${CLICKHOUSE_HOST}
  port: 8443
  secure: true
  username: ${CLICKHOUSE_USER}
  password: ${CLICKHOUSE_PASSWORD}
  database: default
  query: SELECT number AS id FROM numbers(10000)
```

TLS and port 8443 are defaults, not universal server settings. Passwords use SecretStr. Driver installation and Arrow streaming implementation are pending; do not use production credentials in repository examples.
