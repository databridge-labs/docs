# Hybrid execution architecture

Status: accepted architectural direction, 2026-12-15. Implementation is incremental; planned components are not released functionality.

## Design principles

Reuse established technologies before implementing new algorithms. Benchmark before optimizing. Prefer Arrow standards and explicit ownership, correctness, bounded resource policies and replaceable adapters. DataBridge owns integration semantics, not a new database or general-purpose compute engine.

## System boundaries

```mermaid
flowchart TD
    UI[CLI / SDK / Streamlit] --> P[Python control plane]
    P --> S[Source connectors and pushdown]
    S --> B[Arrow batches]
    P --> N[Native execution adapter]
    B --> N
    N --> A[Arrow C++ Compute / Acero]
    N --> Q[Quality results]
    A --> D[Staged destination writer]
    Q --> P
    D --> C[Commit or rollback]
    C --> M[Python metadata and checkpoints]
```

A modular monolith embeds native execution in the Python process. No mandatory network hop, distributed worker cluster or microservices. Native code does not import application UI modules.

## Responsibility matrix

| Area | DataBridge ownership | Language | Reused technology |
| --- | --- | --- | --- |
| Configuration | Typed pipeline specification, secret references | Python | Pydantic, PyYAML |
| Connectors | Registry, lifecycle, schema and error contracts | Python | SQLAlchemy, vendor drivers, ADBC where mature |
| Orchestration | Run lifecycle, stage ordering, retries, checkpoints | Python | standard library; Tenacity proposed |
| Logical planning | Translate config to typed operations, pushdown policy | Python | Pydantic |
| Native bindings | Ownership, exception mapping, API | C++ / Python | pybind11, Arrow C Data and Stream interfaces |
| Physical execution | Translate operations into supported execution nodes | C++ | Arrow Acero |
| Transformations | Operation semantics, backend selection | C++ / Python | Arrow Compute, Acero; selective Polars |
| Quality | Rule policies, reports, failure handling | Hybrid | Arrow Compute / Acero, optional Polars |
| Resources | Budgets, cancellation, accounting | Hybrid | Arrow MemoryPool and executors |
| Serialization | File format adapters and staging | C++ / Python | Arrow CSV, IPC, Parquet; OpenPyXL |
| Database loading | Transaction and commit policy | Python | vendor drivers / SQLAlchemy |
| Cloud storage | Object publication and authentication | Hybrid | Arrow filesystem, vendor SDKs |
| Metadata | Runs, steps, artifacts, quality, checkpoints | Python | SQLite, SQLAlchemy |
| Scheduling | Trigger and overlap policies | Python | APScheduler proposed |
| Observability | Structured events and metrics | Hybrid | logging, std::chrono |
| CLI / SDK / dashboard | Shared application services | Python | Typer, Rich proposed, Streamlit |
| Plugins | Discovery and versioned contracts | Python | entry points |

## Processing backend policy

Arrow is the common data representation. Arrow C++ Compute and Acero are the target primary native backend. PyArrow remains the reference and interoperability layer. Polars is selective for operations such as pivot, window functions and complex expressions; DuckDB is optional for analytical SQL or supported spilling workloads. Push supported filters and aggregations to the source when correctness and cost permit. Never route every dataset through every backend. Backend selection must be explicit and observable; unsupported operations must fail or use an explicitly configured alternative.

| Operation | Reuse |
| --- | --- |
| Projection and rename | Arrow schema and array references |
| Filtering, safe casting, arithmetic, strings, dates, null handling | Arrow Compute |
| Grouping, aggregation, joins | Acero where supported |
| Sorting, deduplication | Arrow / Polars |
| Pivot, windows | Polars; optional DuckDB |
| Analytical SQL | DuckDB optional |
| Completeness, range, pattern, schema | Arrow kernels and schema APIs |
| Global uniqueness and reconciliation | Supported aggregate/join backends with explicit cross-batch state |

No custom SQL parser, sorting algorithm, hash join, compression codec, database wire protocol, allocator or thread pool without demonstrated unmet requirements. Replace the experimental null-count kernel with Arrow functionality when native integration is ready.

## Interoperability and resource contracts

Use pybind11 for binding functions and errors; Arrow C Data/Stream interfaces for exchanging compatible buffers. Define release ownership and lifetime tests, never retain borrowed pointers after release, and release the GIL only when Python objects and callbacks are not accessed. Zero-copy is conditional on compatible buffers, not a universal guarantee. Validate trusted exporters and schemas. Arrow memory pools account for supported allocations, not total process memory. Global operations may need materialization or disk; no universal bounded-memory promise. Use existing executors, cancellation and resource controls where available.

## Connector and destination strategy

Use sqlite3, psycopg, PyMySQL, MariaDB Connector/Python, pyodbc, python-oracledb, ClickHouse Connect, vendor warehouse connectors, PyMongo, HTTPX and cloud SDKs as required. Prefer Arrow-native extraction when supported. Reuse Arrow CSV/IPC/Parquet writers, OpenPyXL or XlsxWriter for Excel, and established JSON serializers. File writes stage in the destination filesystem and publish only after complete validation; database writes use transactions where supported. Object storage publication semantics are backend-specific. Advance checkpoints only after destination commit; recovery must address the gap between destination commit and metadata commit.

## Execution lifecycle

Validate configuration, resolve secrets, build logical plan, connect, push down supported operations, extract Arrow batches, execute transformations, validate output, stage writes, complete global checks, commit destination, persist checkpoints and run history, report results. On failure stop execution and clean up staged artifacts; do not silently discard conflicting rows. CLI, SDK and Streamlit share this lifecycle.

## Native layout and tooling

```text
native/
  include/databridge/   # core, execution, planning, quality, resources
  src/                 # adapters and native policies
  bindings/python/     # planned pybind11
  tests/
  benchmarks/
  CMakeLists.txt
src/databridge/
  connectors/
  engine/
  quality/
  backends/            # planned
  destinations/        # planned
  orchestration/       # planned
  metadata/            # planned
  dashboard/           # planned
```

C++20, CMake and Ninja are established. Arrow C++ dependency acquisition and version compatibility must be tested before selecting vcpkg or another approach. pybind11, scikit-build-core, GoogleTest, Google Benchmark, clang-format, clang-tidy, sanitizers and cibuildwheel are planned or conditional. Python uses uv, Hatchling currently, Ruff, mypy and pytest. Docker/Ubuntu and GitHub Actions support development. Add modules and dependencies only as needed.

## Implementation status

As of 2026-12-15, the Python foundation, SQLite extraction, C++ scaffold, experimental CPython Arrow capsule bridge, null-count primitive, Python completeness API and streaming validator have passed CI. Projection and renaming were committed; their CI was not checked for this document. The current bridge uses Arrow ABI headers from PyArrow, not linked Arrow C++ or pybind11. Full native execution, Acero, atomic CSV, end-to-end orchestration, metadata, dashboard and wheel packaging remain pending. No performance benchmark or production readiness claim.

## ADR-011: Hybrid execution and technology reuse

Accepted direction superseding Python-only language scope and Polars-primary assumptions in ADR-001 and ADR-004. Keep Python for control and integration, use C++ adapters for native execution where justified, and reuse existing compute libraries. Consequences include native dependency compatibility, ABI and packaging work, memory lifetime testing and platform CI. Avoid redundant implementations; retain a tested reference path. Native integration first, then complete SQLite-to-CSV, early Streamlit console, advanced processing and connectors, reliability, cloud connectivity, plugins and production hardening.

See [technology stack](technology-stack.md), [roadmap](../project/roadmap.md) and [master plan](master-plan.md).
