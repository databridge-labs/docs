from pathlib import Path
import shutil
import re
root = Path(__file__).resolve().parents[1]
target = root / "site_docs"
if target.exists():
    shutil.rmtree(target)
target.mkdir()
for folder in ("project", "requirements", "architecture", "development"):
    shutil.copytree(root / folder, target / folder)
for page in target.rglob("*.md"):
    content = page.read_text(encoding="utf-8")
    content = re.sub(r'\]\((?:\.\./)+README\.md\)', '](https://databridge.xanmoy.com/docs/)', content)
    page.write_text(content, encoding="utf-8")
