"""Stage canonical GitHub Markdown for MkDocs without duplicating source files."""
from pathlib import Path
import re
import shutil

root = Path(__file__).resolve().parents[1]
target = root / "site_docs"
if target.exists():
    shutil.rmtree(target)
target.mkdir()
for folder in ("project", "requirements", "architecture", "development", "stylesheets"):
    shutil.copytree(root / folder, target / folder)
shutil.copyfile(root / "README.md", target / "index.md")
home = target / "index.md"
original = home.read_text(encoding="utf-8")
landing = """---
hide:
  - toc
---

# DataBridge documentation

<p class="db-intro">Explore the architecture, configuration and development of DataBridge, an open-source data integration project.</p>

[Project overview](project/overview.md){ .md-button .md-button--primary } [Main website](https://databridge.xanmoy.com/){ .md-button }

## Explore the documentation

<div class="db-doc-grid">
<a href="project/overview/"><strong>Getting started</strong><span>Understand the project, its scope and current capabilities.</span></a>
<a href="architecture/system-design/"><strong>Architecture</strong><span>Explore the execution engine and system design.</span></a>
<a href="architecture/connectors/"><strong>Connectors</strong><span>Learn about source and destination interfaces.</span></a>
<a href="architecture/configuration-and-execution/"><strong>Pipeline configuration</strong><span>Understand configuration and execution workflows.</span></a>
<a href="development/workflow-and-testing/"><strong>Development</strong><span>Build, test and contribute to DataBridge.</span></a>
<a href="project/roadmap/"><strong>Roadmap</strong><span>Track planned capabilities and milestones.</span></a>
</div>

## Project status

DataBridge is in early development. Consult the [roadmap](project/roadmap.md) and [execution architecture](architecture/hybrid-execution.md) for current scope.

"""
home.write_text(landing, encoding="utf-8")
for page in target.rglob("*.md"):
    content = page.read_text(encoding="utf-8")
    content = content.replace("](../README.md)", "](../index.md)")
    content = content.replace("](architecture/diagrams/)", "](architecture/system-design.md)")
    page.write_text(content, encoding="utf-8")
