# Development roadmap

> Architecture update (2026-12-16): [ADR-012: Python-first execution](../architecture/hybrid-execution.md) supersedes ADR-011. Earlier static diagrams and historical milestone descriptions may differ; the current decision and status take precedence.

[Documentation home](../README.md) · [Complete master plan](../architecture/master-plan.md)

> Design specification — proposed capabilities unless explicitly marked verified.

### 72. Release milestones

| Area | Specification |
| --- | --- |
| v0.1.0 | Python foundation, verified SQLite-to-CSV pipeline, SDK, CLI, basic quality, ClickHouse connector and release checks |
| v0.2.0 | Advanced PyArrow/Polars processing, PostgreSQL/MySQL, file sources, joins, cleaning and quality |
| v0.3.0 | Parquet/JSON, DuckDB, incremental, discovery, checkpoints, initial database destinations |
| v0.4.0 | Introduce Streamlit console, connections, explorer, pipelines, history, metadata, quality visualization |
| v0.5.0 | Additional databases/warehouses, REST, S3/Azure/GCS and writes |
| v0.6.0 | Scheduling, retries, locking, cancellation, recovery, dependencies, monitoring |
| v0.7.0 | Public connector and transformation plugins, custom rules, contributor tooling |
| v0.8.0 | Benchmarks, memory optimization, schema drift, security and resource controls |
| v0.9.0 | Compatibility, docs, API stabilization, bugs and migrations |
| v1.0.0 | Stable tested documented self-hosted release |

### 73. Indicative timeline

![Roadmap](../architecture/diagrams/roadmap.svg)

Illustrative 12-month part-time plan, not a commitment. Phases overlap; full connector reliability may take considerably longer.
