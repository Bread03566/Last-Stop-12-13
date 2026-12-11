"""Check the installed ECC catalog, source hashes, role config, and bundles."""

import hashlib
import json
from pathlib import Path
import re
import tomllib


root = Path(__file__).resolve().parent.parent
manifest = json.loads((root / '.ecc/manifest.json').read_text(encoding='utf-8'))
source = root / '.ecc/source'
assert manifest['counts'] == {'skills': 91, 'agents': 18, 'commands': 48}, manifest['counts']
for path, expected in manifest['sha256'].items():
    assert hashlib.sha256((source / path).read_bytes()).hexdigest() == expected, path
for path in manifest['catalog_paths']:
    original = source / path
    if path.startswith('skills/'):
        for base in ['.agents/skills', '.claude/skills']:
            installed = root / base / original.name
            expected = sorted(p.relative_to(original) for p in original.rglob('*') if p.is_file())
            actual = sorted(p.relative_to(installed) for p in installed.rglob('*') if p.is_file())
            assert expected == actual, str(installed)
            for relative in expected:
                assert (original / relative).read_bytes() == (installed / relative).read_bytes(), str(relative)
    else:
        assert original.read_bytes() == (root / '.claude' / path).read_bytes(), path
config = tomllib.loads((root / '.codex/config.toml').read_text(encoding='utf-8'))
assert len(config['agents']) == manifest['counts']['agents']
for role in config['agents'].values():
    settings = tomllib.loads((root / '.codex' / role['config_file']).read_text(encoding='utf-8'))
    assert set(settings) == {'developer_instructions'}
    assert settings['developer_instructions'].strip()
for category, count in manifest['bundle_document_counts'].items():
    bundle = (root / 'docs/ecc' / f'{category}.md').read_text(encoding='utf-8')
    assert len(re.findall(r'<a id="entry-\d+"></a>', bundle)) == count, category
    assert 'MIT License' in bundle
    files = sorted((source / category).rglob('*.md'))
    if category in ['hooks', 'mcp-configs']:
        files += sorted((source / category).rglob('*.json'))
    for file in files:
        assert file.read_text(encoding='utf-8-sig').rstrip() in bundle, str(file)
print(f"ECC verified: {manifest['counts']}; {len(manifest['sha256'])} source files; "
      f"{len(manifest['bundle_document_counts'])} complete bundles; 18 Codex roles.")
