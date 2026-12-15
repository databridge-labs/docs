# Technology stack

> Architecture update (2026-12-15): [ADR-011 and hybrid execution](hybrid-execution.md) governs language boundaries, backend choices and current implementation status. Earlier diagrams and milestone descriptions are illustrative where they differ.

[Documentation home](../README.md) · [Complete master plan](../architecture/master-plan.md)

> Design specification — proposed capabilities unless explicitly marked verified.

### 19. Languages

Python 3.12 control plane and C++20 execution plane; SQL, YAML, TOML and JSON as appropriate. Reuse existing native libraries rather than implement general-purpose compute algorithms.

### 20. Frameworks

Pydantic typed validation; Typer CLI; Streamlit native console; SQLAlchemy relational abstraction.

### 21. Processing technologies

Arrow C++ Compute and Acero are the target primary native backend; PyArrow provides interchange and reference operations. Polars is selective, DuckDB optional for analytical SQL, Pandas optional for compatibility.

### 22. Native engines

Python orchestrates C++ execution via planned pybind11 and Arrow C Data/Stream interfaces. Actual performance depends on workload, memory and measured overhead.

![Native Processing](diagrams/native-processing.svg)

### 23. Technology inventory

| Area | Specification |
| --- | --- |
| Configuration | YAML, Pydantic, PyYAML |
| Interfaces | Typer, Streamlit |
| Processing | Arrow C++ / Acero, PyArrow; selective Polars; optional DuckDB and Pandas |
| Database | SQLAlchemy, SQLite metadata |
| Files / HTTP | OpenPyXL, HTTPX |
| Secrets | python-dotenv, optional OS keyring |
| Scheduling / retries | APScheduler, Tenacity (proposed) |
| Standard library | logging, importlib.metadata, pathlib, uuid |
| Packaging | uv, Hatchling (current), uv.lock; scikit-build-core (planned native packaging) |
| Testing | Pytest, pytest-cov, Testcontainers |
| Quality | Ruff, mypy, pre-commit |

| Area | Specification |
| --- | --- |
| Documentation | MkDocs Material |
| Version control / CI | Git, GitHub, GitHub Actions |
| Deployment | Docker, Compose, PyPI, GHCR |
| Security | Dependabot, CodeQL, pip-audit |
| License | Apache-2.0 (engine repository license) |
