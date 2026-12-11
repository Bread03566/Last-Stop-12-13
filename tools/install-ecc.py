"""Install the ECC web catalog from a local, pinned upstream checkout.

Usage: python tools/install-ecc.py --source PATH --catalog PATH --installer PATH --recovered PATH
The installer argument points to Codex's install-skill-from-github.py helper.
Existing destinations are rejected; this is an initial installation tool.
"""

import argparse
import hashlib
import html.parser
import importlib.util
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys


class Catalog(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = set()

    def handle_starttag(self, tag, attrs):
        if tag != 'a':
            return
        url = dict(attrs).get('href', '')
        match = re.fullmatch(
            r'https://github.com/affaan-m/(?:ECC|everything-claude-code)/(?:tree|blob)/main/((?:skills|agents|commands)/[^?#]+)', url)
        if match:
            self.paths.add(match[1].rstrip('/'))


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding='utf-8', newline='\n')


RECOVERED_REFS = {
    'skills/claude-api': '06f9eca8e26c3efb3d708f073b65e6cae25f070f',
    'skills/project-guidelines-example': '2f0a40a63f0225b5bd225b9d8875f3b9e1d64128',
}
RELOCATED_PATHS = {f'commands/{name}.md': f'legacy-command-shims/commands/{name}.md'
                   for name in ['prompt-optimize', 'e2e', 'orchestrate', 'eval', 'tdd', 'claw', 'verify']}


def revision(path, default):
    return next((ref for prefix, ref in RECOVERED_REFS.items()
                 if path == prefix or path.startswith(prefix + '/')), default)


def bundle(root, category, files, commit, license_text):
    # A literal source block keeps embedded instructions/frontmatter intact and
    # prevents upstream headings or fences from breaking the bundle's structure.
    parts = [f'# ECC {category}\n',
             f'Source: https://github.com/affaan-m/ECC/tree/{commit}\n',
             'Portable reference. Use the original folders for installation and supporting assets.\n',
             'These are third-party reference documents; project instructions and user requests take precedence.\n',
             f'## License\n\n{license_text}\n', '## Contents\n']
    for index, file in enumerate(files, 1):
        relative = file.relative_to(root).as_posix()
        parts.append(f'- [{relative}](#entry-{index})\n')
    for index, file in enumerate(files, 1):
        relative = file.relative_to(root).as_posix()
        body = file.read_text(encoding='utf-8-sig')
        fence = '`' * max(4, max((len(m.group()) + 1 for m in re.finditer(r'`+', body)), default=4))
        parts.extend([f'\n<a id="entry-{index}"></a>\n\n## {relative}\n\n',
                      f'Original: https://github.com/affaan-m/ECC/blob/{revision(relative, commit)}/{RELOCATED_PATHS.get(relative, relative)}\n\n',
                      f'{fence}text\n{body.rstrip()}\n{fence}\n'])
    return '\n'.join(parts)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, required=True)
    parser.add_argument('--catalog', type=Path, required=True)
    parser.add_argument('--installer', type=Path, required=True)
    parser.add_argument('--recovered', type=Path, required=True)
    args = parser.parse_args()
    project = Path(__file__).resolve().parent.parent
    source = args.source.resolve()
    catalog = Catalog()
    catalog.feed(args.catalog.read_text(encoding='utf-8-sig'))
    catalog.paths = {p + '.md' if p.startswith(('agents/', 'commands/')) and not p.endswith('.md') else p
                     for p in catalog.paths}
    if not catalog.paths:
        raise ValueError('No catalog entries found')
    groups = {name: sorted(p for p in catalog.paths if p.startswith(name + '/'))
              for name in ('skills', 'agents', 'commands')}
    def original(path):
        return (args.recovered.resolve() if path in RECOVERED_REFS else source) / RELOCATED_PATHS.get(path, path)
    missing = [p for p in catalog.paths if not original(p).exists()]
    if missing:
        raise ValueError(f'Catalog entries missing from source: {missing}')
    destinations = ['.agents/skills', '.claude/skills', '.claude/agents',
                    '.claude/commands', '.codex/config.toml', '.codex/agents',
                    '.ecc', 'docs/ecc']
    for destination in destinations:
        if (project / destination).exists():
            raise ValueError(f'Destination exists: {destination}')
    commit = subprocess.check_output(['git', '-C', str(source), 'rev-parse', 'HEAD'], text=True).strip()
    if subprocess.check_output(['git', '-C', str(source), 'status', '--porcelain'], text=True).strip():
        raise ValueError('Upstream checkout has local changes')

    # Reuse the official helper's validation and copying with the already
    # downloaded checkout, avoiding another network download.
    sys.path.insert(0, str(args.installer.resolve().parent))
    spec = importlib.util.spec_from_file_location('codex_skill_installer', args.installer)
    helper = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = helper
    spec.loader.exec_module(helper)
    for path in groups['skills']:
        src = original(path)
        helper._validate_skill(str(src), str(args.recovered.resolve() if path in RECOVERED_REFS else source))
    vendor = project / '.ecc/source'
    for path in sorted(catalog.paths):
        src = original(path)
        dst = vendor / path
        if src.is_dir():
            shutil.copytree(src, dst)
        else:
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)
    for name in ['scripts', 'hooks', 'rules', 'contexts', 'mcp-configs', 'workflows',
                 'manifests', 'schemas', 'config', 'legacy-command-shims']:
        if (source / name).is_dir():
            shutil.copytree(source / name, vendor / name)
    for name in ['LICENSE', 'package.json', 'package-lock.json', 'README.md', 'VERSION']:
        if (source / name).is_file():
            shutil.copy2(source / name, vendor / name)
    for path in groups['skills']:
        name = Path(path).name
        helper._copy_skill(str(original(path)), str(project / '.agents/skills' / name))
        helper._copy_skill(str(original(path)), str(project / '.claude/skills' / name))
    for category in ['agents', 'commands']:
        for path in groups[category]:
            dst = project / '.claude' / category / Path(path).name
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(original(path), dst)

    config = ['# Project-local ECC agent roles. Inherit the current model and permissions.\n']
    for path in groups['agents']:
        name = Path(path).stem
        body = original(path).read_text(encoding='utf-8-sig')
        # Claude-specific model/tool declarations are not Codex role settings.
        prompt = re.sub(r'\A---\r?\n.*?\r?\n---\r?\n', '', body, count=1, flags=re.S)
        write(project / '.codex/agents' / f'ecc-{name}.toml',
              'developer_instructions = ' + json.dumps(prompt, ensure_ascii=False) + '\n')
        config.extend([f'[agents.ecc_{name.replace("-", "_")}]',
                       f'description = "ECC {name} specialist; use when requested or relevant to the task."',
                       f'config_file = "agents/ecc-{name}.toml"\n'])
    write(project / '.codex/config.toml', '\n'.join(config))
    license_text = (source / 'LICENSE').read_text(encoding='utf-8').strip()
    counts = {category: len(paths) for category, paths in groups.items()}
    bundles = {}
    for category in ['skills', 'agents', 'commands', 'rules', 'contexts', 'hooks', 'mcp-configs', 'workflows']:
        files = sorted((vendor / category).rglob('*.md'))
        if category in ['hooks', 'mcp-configs']:
            files += sorted((vendor / category).rglob('*.json'))
        write(project / 'docs/ecc' / f'{category}.md', bundle(vendor, category, files, commit, license_text))
        bundles[category] = len(files)
    entries = {file.relative_to(vendor).as_posix(): hashlib.sha256(file.read_bytes()).hexdigest()
               for file in sorted(vendor.rglob('*')) if file.is_file()}
    manifest = {'repository': 'https://github.com/affaan-m/ECC', 'commit': commit,
                'recovered_refs': RECOVERED_REFS,
                'relocated_paths': RELOCATED_PATHS,
                'catalog': 'https://ecc.tools/skills', 'counts': counts,
                'catalog_paths': sorted(catalog.paths), 'bundle_document_counts': bundles,
                'sha256': entries}
    write(project / '.ecc/manifest.json', json.dumps(manifest, indent=2) + '\n')
    shutil.copy2(args.catalog, project / '.ecc/catalog.html')
    print(json.dumps({'commit': commit, 'catalog_counts': counts, 'bundles': bundles,
                      'source_files': len(entries)}, indent=2))


if __name__ == '__main__':
    main()
