# DataBridge — From zero to our first data extraction

*A beginner-friendly engineering walkthrough, 15 December 2026.*

Imagine a data request arrives: extract customers from a database, filter their revenue, validate their IDs and deliver an Excel report. Today you might write a separate Python script for every request. DataBridge aims to replace those repeated scripts with one reusable engine and different configurations.

```mermaid
flowchart LR
    A[Request A] --> X[Configuration A]
    B[Request B] --> Y[Configuration B]
    C[Request C] --> Z[Configuration C]
    X --> E[One DataBridge engine]
    Y --> E
    Z --> E
```

Think of the engine as a car engine: the dashboard and steering wheel will come later. Today we have demonstrated the extraction component, not the entire vehicle.

## Reading guide

Start with the infrastructure, then follow the configuration, connector, extraction and data representation sections. Finally reproduce the sample and examine the verification results.

**Development snapshot: 15 December 2026 · v0.1.0 foundation**

This guide explains the implementation from infrastructure to the first successful synthetic-data extraction. It distinguishes working components from the target architecture.

## 1. Why DataBridge?

Instead of writing a new Python script for every data request, DataBridge aims to provide a reusable, configuration-driven integration engine. A user describes the source, query, transformations, quality rules and destination; the engine performs the work. The current implementation covers configuration and SQLite extraction, not complete ETL.

## 2. Target architecture

```mermaid
flowchart TD
    UI["CLI / future dashboard / SDK"] --> C["Configuration"]
    C --> O["Future pipeline orchestrator"]
    O --> E["Extraction engine"]
    E --> R["Connector registry"]
    R --> S["SQLite / future database connectors"]
    S --> A["Apache Arrow batches"]
    A --> T["Future Polars transformations"]
    T --> Q["Future quality validation"]
    Q --> L["Future destination writers"]
    E --> M["Structured extraction events"]
```

The modular monolith separates configuration, connectivity, processing, security and monitoring. Future interfaces should reuse the same engine.

## 3. Development infrastructure

Ubuntu 24.04 LTS provides a consistent Linux development environment across supported Docker hosts. The Windows-hosted container has been tested; other host platforms and native installation remain to be verified.

- **Dockerfile:** installs Python 3.12, uv, Git, Zsh and build tools; runs as a non-root Ubuntu user.
- **compose.yaml:** mounts the repository at `/workspace` and persists the Python environment at `/opt/venv`.
- **Dev Containers:** optional VS Code integration.
- **pyproject.toml:** declares package metadata, dependencies and development tools.
- **uv.lock:** records resolved dependency versions; CI uses locked installation.

```sh
docker compose build
docker compose run --rm databridge
# Inside the container:
uv sync --locked
uv run databridge --help
```

### Why not develop directly on Windows?

Windows and Fedora differ in filesystem permissions, native libraries and shell behavior. Docker gives us the same Ubuntu userspace on both. It is not a separate full virtual machine inside the container: the container shares a Linux kernel supplied by the host or Docker's Linux VM.

```mermaid
flowchart TD
    W[Windows] --> D[Docker]
    F[Fedora] --> D
    M[macOS] --> D
    D --> U[Ubuntu 24.04 container]
    U --> P[Python 3.12 and uv]
    P --> E[DataBridge]
```

The mounted repository means edits inside /workspace appear on the host. The named environment volume avoids reinstalling dependencies every time a temporary container exits. The --rm flag removes the stopped container, not the mounted repository or named volume.

### Why two dependency files?

Think of pyproject.toml as a shopping list and uv.lock as the exact receipt. The former describes acceptable dependencies; the latter records resolved versions. Locked CI checks that the receipt still matches the list.

## 4. Technology choices

| Technology | Responsibility |
| --- | --- |
| Python | Core engine |
| Pydantic | Strict configuration models |
| PyYAML | Safe YAML parsing |
| sqlite3 | First source connector |
| Apache Arrow | Typed columnar batch representation |
| Polars | Demonstrated Arrow interoperability; future transformations |
| SQLAlchemy | Installed for future relational connectors |
| Typer | CLI |
| Streamlit | Planned dashboard |
| Ruff, mypy, pytest | Quality checks |
| Hatchling, uv | Packaging and dependency management |

## 5. Repository and module responsibilities

```text
src/databridge/
  cli.py
  config.py
  exceptions.py
  security/secrets.py
  connectors/base.py
  connectors/registry.py
  connectors/databases/sqlite.py
  engine/extractor.py
  monitoring/logger.py
tests/unit/
tests/integration/
examples/pipelines/sqlite-to-csv.yaml
```

The CLI exposes version and validate commands. Configuration validation is independent of database connectivity. The connector contract exposes a managed iterator of Arrow record batches. The registry selects the appropriate connector factory. The extractor coordinates streaming and counters. Logging emits structured events without query text or row payloads. Custom exceptions distinguish configuration and extraction failures.

### How the CLI works

Typer maps a command to a Python function:

```python
@app.command()
def version() -> None:
    typer.echo(__version__)
```

Typing databridge version invokes that function. The validate command loads configuration and returns exit code 2 for expected configuration failures. The run command is still planned.

## 6. Configuration

```yaml
version: 1
pipeline:
  name: customer_extraction
source:
  type: sqlite
  path: input/example.db
  query: |
    SELECT * FROM customers
    WHERE revenue >= :minimum
    ORDER BY id
  parameters:
    minimum: 15000
destination:
  type: csv
  path: output/customers.csv
execution:
  batch_size: 2
```

The version identifies the schema; source defines the connector and query; parameters bind values separately; destination describes the intended output; execution sets batch size. The destination is not yet executed.

```mermaid
flowchart TD
    Y["YAML file"] --> P["Safe YAML parser"]
    P --> E["Environment reference resolver"]
    E --> V["Pydantic strict validation"]
    V --> C["PipelineConfig"]
```

The loader rejects duplicate keys, unknown fields, malformed YAML, invalid versions and invalid batch sizes. It limits document size and nesting. Environment references such as `${DATABASE_PATH}` resolve from the process environment; missing values fail validation. This is not an encrypted secret vault.

```sh
uv run databridge validate examples/pipelines/sqlite-to-csv.yaml
```

### Why strict validation matters

Suppose a user sets batch_size to -500. That makes no sense for fetching rows. Our model describes the permitted range:

```python
class Execution(StrictModel):
    batch_size: int = Field(default=50_000, ge=1, le=1_000_000)
```

Pydantic checks this before a database connection is attempted. Unknown fields are rejected rather than silently ignored. PyYAML parses the text; Pydantic checks its meaning. These are different jobs.

## 7. Connector abstraction and SQLite

The source contract is `open_batches(batch_size)`, a context-managed iterator. The registry currently accepts SQLite configuration; future database types require new models and factories.

SQLite opens the resolved file URI with `mode=ro` and enables `PRAGMA query_only = ON`. It creates a cursor, executes SQL with separately bound parameters, checks column names and calls `fetchmany(batch_size)` repeatedly. Context managers close the cursor and connection. Missing files and invalid queries produce controlled extraction errors.

Parameter binding protects parameter values, not arbitrary SQL text. Read-only mode is not a complete sandbox for untrusted SQL.

### The connector contract

Imagine a universal power socket: different devices can connect as long as they follow the same interface. Our abstract source connector works similarly.

```python
class SourceConnector(ABC):
    @abstractmethod
    def open_batches(self, batch_size):
        ...
```

This simplified example omits type annotations. The real method returns a context manager for an iterator of Arrow batches.

```mermaid
flowchart TD
    E[Extraction engine] --> I[SourceConnector contract]
    I --> S[SQLite: implemented]
    I -.-> P[PostgreSQL: planned]
    I -.-> M[MySQL: planned]
    I -.-> C[ClickHouse: planned]
```

The registry is a catalogue: when source.type is sqlite, it selects SQLiteConnector. The engine does not need to implement SQLite communication itself.

### Inside the SQLite connector, step by step

1. Resolve the configured database path.
2. Open a read-only SQLite URI.
3. Enable query_only mode.
4. Create a cursor, the object used to execute SQL and retrieve results.
5. Execute the query with separately bound parameters.
6. Read cursor.description to discover column names and reject duplicates.
7. Fetch up to batch_size rows.
8. Convert the rows to Arrow and yield the batch.
9. Repeat until exhausted, then close the cursor and connection.

```python
cursor.execute(self.config.query, self.config.parameters)
rows = cursor.fetchmany(batch_size)
```

For the sample, SQLite binds minimum to 15000. Filtering happens in the database, not in Polars. The excluded record remains in the database.

## 8. Arrow and schema consistency

SQLite returns rows as tuples. The connector collects each column into an Arrow array and constructs a RecordBatch. Arrow provides a common typed representation that future connectors, transformations and destinations can share.

The first nonempty batch establishes the inferred schema. Later incompatible batches fail rather than silently changing types. Empty results emit a zero-row batch with column names. A batch containing only nulls in a previously typed column can currently trigger a mismatch; explicit schema support is planned.

### Row-oriented versus column-oriented

A simplified SQLite result looks like this:

```python
[(1, "Rahul", 15000.0), (2, "Priya", 22000.0)]
```

Arrow organizes the same values into typed columns:

| id (int64) | name (string) | revenue (double) |
| --- | --- | --- |
| 1 | Rahul | 15000.0 |
| 2 | Priya | 22000.0 |

Conceptually the column buffers hold IDs [1, 2], names [Rahul, Priya] and revenue [15000.0, 22000.0]. The actual implementation uses:

```python
arrays = [
    pa.array([row[index] for row in rows])
    for index in range(len(names))
]
batch = pa.RecordBatch.from_arrays(arrays, names=names)
```

A RecordBatch groups equally sized typed arrays with a schema. This gives different connectors one common representation. Polars can consume it using pl.from_arrow(batch).

### Why batches?

Six records are tiny, but ten million records at 50,000 rows per batch would produce 200 batches. If downstream consumers release each batch, peak application memory can be much smaller than fetching everything at once. Database-side sorting and future joins can still require substantial memory.

## 9. Extraction lifecycle

```mermaid
flowchart TD
    C["Validated configuration"] --> R["Resolve connector"]
    R --> L["Log started"]
    L --> O["Open read-only connection"]
    O --> Q["Execute parameterized query"]
    Q --> F["Fetch batch"]
    F --> A["Convert to Arrow"]
    A --> S["Check schema"]
    S --> Y["Count and yield batch"]
    Y --> F
    F -->|Exhausted| X["Close resources"]
    X --> D["Log completed"]
```

Python generators yield one batch at a time instead of accumulating all results. This can reduce application memory usage when downstream consumers also stream. It does not guarantee bounded memory for all queries or future joins.

### What does yield mean?

A normal return ends a function. A generator suspends execution at yield and resumes when the next value is requested.

```python
def generate_batches():
    yield [1, 2]
    yield [3, 4]
    yield [6]
```

Our extractor uses this idea with real Arrow batches. It counts rows and batches as they are delivered, and the with block manages the connection lifecycle.

## 10. Reproduce the synthetic customer test

Inside the development container:

```sh
mkdir -p input
uv run python - <<'PY'
import sqlite3
with sqlite3.connect("input/example.db") as conn:
    conn.execute("""CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY, name TEXT, city TEXT,
        email TEXT, revenue REAL)""")
    conn.executemany("INSERT OR REPLACE INTO customers VALUES (?, ?, ?, ?, ?)", [
        (1, "Rahul Sharma", "Kolkata", "rahul@example.com", 15000),
        (2, "Priya Das", "Mumbai", "priya@example.com", 22000),
        (3, "Amit Roy", "Delhi", None, 18000),
        (4, "Sneha Sen", "Kolkata", "sneha@example.com", 32000),
        (5, "Arjun Patel", "Pune", None, 12500),
        (6, "Neha Gupta", "Bangalore", "neha@example.com", 28000),
    ])
PY
```

Save the configuration from section 6 as `input/customer-test.yaml`. Then run:

```sh
uv run python - <<'PY'
import logging
from pathlib import Path
import polars as pl
from databridge.config import load_config
from databridge.engine.extractor import extract

logging.basicConfig(level=logging.INFO, format="%(message)s")
config = load_config(Path("input/customer-test.yaml"))
with extract(config) as batches:
    for number, batch in enumerate(batches, 1):
        print(f"Batch {number}")
        print(pl.from_arrow(batch))
PY
```

The original verified extraction used a Python dictionary validated by Pydantic rather than a YAML file; this equivalent YAML-driven reproduction is provided for convenience and has not been independently run.

## 11. Observed results

| ID | Name | City | Email | Revenue | Result |
| --- | --- | --- | --- | ---: | --- |
| 1 | Rahul Sharma | Kolkata | rahul@example.com | 15000 | Batch 1 |
| 2 | Priya Das | Mumbai | priya@example.com | 22000 | Batch 1 |
| 3 | Amit Roy | Delhi | null | 18000 | Batch 2 |
| 4 | Sneha Sen | Kolkata | sneha@example.com | 32000 | Batch 2 |
| 5 | Arjun Patel | Pune | null | 12500 | Excluded by SQL |
| 6 | Neha Gupta | Bangalore | neha@example.com | 28000 | Batch 3 |

```mermaid
flowchart LR
    S["6 source rows"] --> F["SQL revenue >= 15000"]
    F --> B1["Batch 1: IDs 1, 2"]
    F --> B2["Batch 2: IDs 3, 4"]
    F --> B3["Batch 3: ID 6"]
    B1 --> A["Arrow to Polars display"]
    B2 --> A
    B3 --> A
    A --> L["5 rows / 3 batches"]
```

Observed completion event:

```json
{"event": "completed", "rows": 5, "batches": 3}
```

SQL performed the filtering; Polars converted and displayed the Arrow batches. The null email remained null. No source records were deleted and no CSV was written.

### Understanding the terminal output

The first two batches have shape (2, 5): two rows and five columns. The last has shape (1, 5). Polars displays i64 for integer IDs, str for text and f64 for revenue. Amit's email remains null, not the literal string "null".

| Stage | Rows | Explanation |
| --- | ---: | --- |
| Original database | 6 | All synthetic customers |
| SQL result | 5 | Arjun's revenue is below 15000 |
| Batch 1 | 2 | Rahul and Priya |
| Batch 2 | 2 | Amit and Sneha |
| Batch 3 | 1 | Neha |
| Total delivered | 5 | 2 + 2 + 1 |

We have demonstrated E (Extract) in ETL. We have not yet implemented T (Transform) or L (Load) as reusable pipeline stages.

## 12. Monitoring and exceptions

Events: started, completed, failed and closed (early stream closure). Counters track rows and batches delivered. The application currently has ConfigurationError and ExtractionError derived from DataBridgeError. Persistent run history, richer error categorization and dedicated logging/lifecycle tests remain pending.

## 13. Verification and CI

```sh
uv run ruff check .
uv run ruff format --check .
uv run mypy
uv run pytest
uv build
```

Latest reported functional run: 22 tests passed (2 CLI, 10 configuration, 3 registry, 7 SQLite integration). mypy reported no issues in 16 source files. Source distribution and wheel built successfully. Three lint violations and one formatting issue were subsequently addressed in commit [706309a](https://github.com/databridge-labs/databridge/commit/706309aed12d36e33cecc9110a1e3d44aa8c7255); post-fix verification was not confirmed at this snapshot.

CI builds the development container, aligns workspace ownership with the non-root user, installs locked dependencies, runs checks and builds packages. Passing tests are not a guarantee of complete coverage or production readiness.

### What each verification command means

| Command | Purpose |
| --- | --- |
| ruff check | Find lint violations |
| ruff format --check | Check formatting without editing |
| mypy | Check static types |
| pytest | Execute behavioral tests |
| uv build | Produce source distribution and wheel |

The wheel and source archive are distributable artifacts, not evidence of publication to PyPI.

## 14. Next milestones

1. Polars transformations and data quality checks.
2. Atomic CSV destination and complete pipeline orchestration.
3. End-to-end CLI execution with `databridge run`.
4. Initial Streamlit interface using the same engine.
5. Additional database connectors, file formats, metadata, scheduling and advanced transformations.

The first three stages should deliver a complete SQLite-to-CSV vertical slice. The earlier dashboard milestone may be brought forward to provide a usable interface sooner.

## 15. Current limitations

Only SQLite is implemented. The engine has no complete ETL execution command, destination writer, persistent metadata, scheduler or dashboard. Production images, public package publication, licensing and package-name verification remain pending. This project uses synthetic examples and is independent of employer data and proprietary code.

[Application repository](https://github.com/databridge-labs/databridge) · [Documentation repository](https://github.com/databridge-labs/docs)
