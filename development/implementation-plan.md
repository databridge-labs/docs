# Initial implementation plan

> Architecture update (2026-12-16): [ADR-012: Python-first execution](../architecture/hybrid-execution.md) supersedes ADR-011. Earlier static diagrams and historical milestone descriptions may differ; the current decision and status take precedence.

[Documentation home](../README.md) · [Complete master plan](../architecture/master-plan.md)

> Design specification — proposed capabilities unless explicitly marked verified.

### 74. Current status

As of 2026-12-16, engine commit `d5b598a` passed CI ([run 49744029835](https://github.com/databridge-labs/databridge/actions/runs/49744029835)). SQLite extraction, explicit schema contracts, projection/rename, completeness checks, atomic CSV staging, source-path protection, unified runner, SDK, CLI and typed connector registry are verified. ClickHouse configuration was committed in `ff934e2`; CI was not checked for that commit. The driver, live connection and remote integration tests remain pending. No public release or production readiness claim.

### 75. v0.1 implementation checklist
- [x] 01. Finalize pyproject.toml
- [x] 02. Configure .gitignore
- [ ] 03. Create .env.example
- [x] 04. Initialize package metadata
- [x] 05. Exception hierarchy
- [x] 06. Configuration models
- [x] 07. YAML loader
- [x] 08. Secret resolution
- [x] 09. Structured logging
- [x] 10. Arrow batch contracts
- [x] 11. Source connector interface
- [x] 12. Connector registry
- [x] 13. SQLite connector
- [x] 14. Extraction engine
- [ ] 15. Destination interface
- [ ] 16. Destination registry
- [x] 17. CSV destination
- [x] 18. Basic schema validation
- [x] 19. Pipeline orchestrator
- [x] 20. CLI
- [x] 21. First end-to-end pipeline
- [ ] 22. PostgreSQL connector
- [ ] 23. MySQL connector
- [ ] 24. ClickHouse connector
- [ ] 25. Excel destination
- [x] 26. Integration tests
- [x] 27. GitHub Actions
- [ ] 28. README and docs
- [x] 29. Build packages
- [ ] 30. Release v0.1.0

### 76. First working milestone

![First Pipeline](../architecture/diagrams/first-pipeline.svg)

| Area | Specification |
| --- | --- |
| Valid YAML | Accepted |
| Invalid YAML | Actionable rejection |
| Missing DB | Safe failure |
| Valid query | Extract records |
| Parameterized query | Safe parameter handling |
| Empty data | Correct handling |
| Schema mismatch | Explicit failure |
| CSV | Published successfully |
| Write failure | No incomplete final file |
| Connections | Resources released |
| Logs | Status and metrics |
| CLI | Correct exit status |
| Tests | Required tests pass |
