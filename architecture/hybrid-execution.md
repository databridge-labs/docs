# Execution architecture — Python-first

## ADR-012: Python-first execution

Accepted 2026-12-16. Supersedes ADR-011 (hybrid Python/C++), retained in Git history. All custom engine code is Python. The experimental C++ scaffold and build requirements were removed. PyArrow and Polars may use native implementations internally; no custom C++, Rust or Java runtime is required. Reconsider native extensions only after profiling demonstrates a concrete need.

As of 2026-12-16, engine commit `d5b598a` passed CI ([run 49744029835](https://github.com/databridge-labs/databridge/actions/runs/49744029835)). SQLite extraction, explicit schema contracts, projection/rename, completeness checks, atomic CSV staging, source-path protection, unified runner, SDK, CLI and typed connector registry are verified. ClickHouse configuration was committed in `ff934e2`; CI was not checked for that commit. The driver, live connection and remote integration tests remain pending. No public release or production readiness claim.

## Architecture

```mermaid
flowchart TD
    A[Python SDK / CLI] --> B[Pipeline runner]
    B --> C[Configuration and path checks]
    C --> D[Typed source registry]
    D --> E[Arrow record batches]
    E --> F[Projection and rename]
    F --> G[Schema and completeness validation]
    G --> H[Stage CSV]
    H --> I[Close source]
    I --> J[Atomic publication]
    J --> K[PipelineResult]
```

The runner uses ExitStack so publication follows successful source closure. Failure before publication preserves existing output. No-clobber mode requires filesystem hard-link support; overwrite uses atomic replacement. Directory synchronization is best effort. Preflight path checks are not race-proof. Cleanup failures may leave temporary files.

## Technology policy

| Area | Technology |
| --- | --- |
| Configuration | Pydantic, PyYAML |
| Execution | Python context managers, PyArrow |
| Data representation | Arrow record batches |
| Advanced processing | Selective Polars; optional DuckDB only if justified |
| Connectivity | sqlite3; ClickHouse Connect planned; vendor drivers as needed |
| Interfaces | Typer CLI and Python SDK; Streamlit deferred |
| Packaging and tests | uv, Hatchling, Ruff, mypy, pytest |
| Metadata and scheduling | Planned SQLite, APScheduler and retry policies |

Reuse existing algorithms and protocols. Push supported operations to sources where appropriate. Batch size is not a hard memory limit; global joins, sorting and uniqueness may require materialization or spill. No performance claims without benchmarks.

## Next milestones

Complete ClickHouse connector and synthetic integration tests; verify installation and documentation; extend processing and destinations; add metadata, reliability and scheduling; then build the native Streamlit console. No distributed infrastructure or custom native extensions without demonstrated need.
