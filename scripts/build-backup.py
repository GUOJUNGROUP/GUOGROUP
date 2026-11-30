import shutil
import zipfile
from pathlib import Path
from datetime import datetime, timezone

root = Path(r'C:\Users\panli\Documents\deepseek-harness\default-workspace\mingji-bio')
dist = root / 'dist'
backup = root / 'backup-dist'
if backup.exists():
    shutil.rmtree(backup)
shutil.copytree(dist, backup)

headers_path = backup / '_headers'
headers = headers_path.read_text(encoding='utf-8')
headers = headers.replace(
    '/*\n',
    '/*\n  X-Robots-Tag: noindex, nofollow\n',
    1,
)
headers_path.write_text(headers, encoding='utf-8', newline='\n')
(backup / 'robots.txt').write_text(
    '# MJ Lab backup — not for indexing\nUser-agent: *\nDisallow: /\n',
    encoding='utf-8',
    newline='\n',
)

source_dir = backup / '_backup'
source_dir.mkdir(parents=True, exist_ok=True)
zip_path = source_dir / 'mjbiolab-source-2026-11-30.zip'

include_dirs = ['src', 'scripts', 'public', 'data', 'assets', 'worker', '.github']
include_files = [
    'astro.config.mjs', 'package.json', 'pnpm-lock.yaml', 'tsconfig.json',
    'wrangler.toml', 'wrangler.backup.toml', 'README.md', 'DEPLOYMENT.md',
    '.gitignore', '.nvmrc', 'backup-README.md',
]
exclude_parts = {'.git', 'node_modules', 'dist', '.astro', 'shots', 'exports', 'backup-dist'}

with zipfile.ZipFile(zip_path, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for name in include_files:
        path = root / name
        if path.exists():
            zf.write(path, f'mingji-bio/{name}')
    for dirname in include_dirs:
        base = root / dirname
        if not base.exists():
            continue
        for path in base.rglob('*'):
            if not path.is_file() or any(part in exclude_parts for part in path.parts):
                continue
            zf.write(path, f'mingji-bio/{path.relative_to(root).as_posix()}')

print('backup files', sum(1 for p in backup.rglob('*') if p.is_file()))
print('source zip', zip_path.stat().st_size)
print('backup dir', backup)
