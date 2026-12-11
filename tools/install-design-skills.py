"""Discover and install pinned, project-local design skills from their upstreams."""

import argparse
import json
from pathlib import Path
import urllib.request
import subprocess
import hashlib
import importlib.util
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor


REPOS = [
    'greensock/gsap-skills', 'MengTo/Skills', 'emilkowalski/skills',
    'heygen-com/hyperframes', 'Leonxlnx/taste-skill',
    'Leonxlnx/taste-skill-classics', 'Leonxlnx/imagegen-skills',
    'NiazMorshed2007/reanimate',
]
ROOT = Path(__file__).resolve().parent.parent
STAGING = ROOT / '.design-staging'
SELECTION = {
    'greensock/gsap-skills': ['skills/' + name for name in [
        'gsap-core', 'gsap-frameworks', 'gsap-performance', 'gsap-plugins',
        'gsap-react', 'gsap-scrolltrigger', 'gsap-timeline', 'gsap-utils']],
    'MengTo/Skills': ['agent-skills/web-design/cinematic-scroll-storytelling'],
    'emilkowalski/skills': ['skills/' + name for name in [
        'animation-vocabulary', 'emil-design-eng', 'find-animation-opportunities',
        'improve-animations', 'review-animations']],
    'heygen-com/hyperframes': ['skills/' + name for name in [
        'hyperframes', 'hyperframes-cli', 'hyperframes-registry', 'media-use',
        'remotion-to-hyperframes', 'reverse-any-video', 'slideshow', 'style-sampling']],
    'Leonxlnx/taste-skill': ['skills/taste-skill'],
    'Leonxlnx/taste-skill-classics': ['skills/gpt-tasteskill', 'skills/soft-skill'],
    'Leonxlnx/imagegen-skills': ['skills/imagegen-frontend-web'],
    'NiazMorshed2007/reanimate': ['skills/reanimate'],
}


def save(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(value, encoding='utf-8', newline='\n')


def download():
    jobs = []
    records = []
    for repo, folders in SELECTION.items():
        key = repo.replace('/', '--')
        record = json.loads((STAGING / f'{key}.json').read_text(encoding='utf-8'))
        paths = {entry['path'] for entry in record['tree']}
        for folder in folders:
            if folder + '/SKILL.md' not in paths:
                raise ValueError(f'Missing upstream skill: {repo}/{folder}')
        selected = [entry for entry in record['tree'] if entry['type'] == 'blob' and (
            any(entry['path'].startswith(folder + '/') for folder in folders)
            or entry['path'] in ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'NOTICE', 'README.md', 'package.json'])]
        if not any(Path(e['path']).name.lower().startswith('license') for e in selected):
            raise ValueError(f'No upstream license: {repo}')
        if any(e.get('mode') == '120000' for e in selected):
            raise ValueError(f'Symlink requires review: {repo}')
        records.append({'repo': repo, 'commit': record['commit'], 'folders': folders,
                        'license': record['license']})
        for entry in selected:
            path = entry['path']
            if Path(path).is_absolute() or '..' in Path(path).parts:
                raise ValueError(f'Unexpected source path: {path}')
            destination = ROOT / '.design-skills/source' / key / path
            jobs.append((repo, record['commit'], path, destination))
    def fetch(job):
        repo, commit, path, destination = job
        if destination.exists():
            return
        cached = STAGING / 'checkouts' / repo.replace('/', '--') / path
        if cached.is_file():
            body = cached.read_bytes()
        else:
            for attempt in range(3):
                try:
                    body = request(f'https://raw.githubusercontent.com/{repo}/{commit}/{path}')
                    break
                except Exception:
                    if attempt == 2:
                        raise
                    time.sleep(attempt + 1)
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_bytes(body)
    with ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(fetch, jobs))
    save(ROOT / '.design-skills/sources.json', json.dumps(records, indent=2) + '\n')
    print(f'Downloaded {len(jobs)} files for {sum(len(r["folders"]) for r in records)} skills; ready for inspection.')


def install(installer):
    records = json.loads((ROOT / '.design-skills/sources.json').read_text(encoding='utf-8'))
    sys.path.insert(0, str(installer.resolve().parent))
    spec = importlib.util.spec_from_file_location('design_codex_installer', installer)
    helper = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = helper
    spec.loader.exec_module(helper)
    skills = []
    for record in records:
        repo_root = ROOT / '.design-skills/source' / record['repo'].replace('/', '--')
        for folder in record['folders']:
            original = repo_root / folder
            body = (original / 'SKILL.md').read_text(encoding='utf-8-sig')
            match = re.search(r'^name:\s*[\"\x27]?([a-z0-9-]+)[\"\x27]?\s*$', body, re.M)
            if not match or not body.startswith('---'):
                raise ValueError(f'Invalid skill metadata: {original}')
            name = match[1]
            target = ROOT / '.agents/skills' / name
            if target.exists():
                raise ValueError(f'Skill already exists: {name}')
            helper._validate_skill(str(original), str(repo_root))
            skills.append({'name': name, 'repo': record['repo'], 'commit': record['commit'],
                           'path': folder, 'source': str(original.relative_to(ROOT)).replace('\\', '/'),
                           'opt_in': bool(re.search(r'^disable-model-invocation:\s*true', body, re.M))})
    for skill in skills:
        original = ROOT / skill['source']
        target = ROOT / '.agents/skills' / skill['name']
        helper._copy_skill(str(original), str(target))
        # The original Taste header contains a shell-based hook for another
        # client. Keep the upstream snapshot intact and make invocation manual
        # in the shared project copy; its browser checks remain available.
        skill['adaptations'] = []
        if skill['name'] == 'design-taste-frontend':
            skill_file = target / 'SKILL.md'
            body = skill_file.read_text(encoding='utf-8-sig')
            adapted = re.sub(r'(?ms)^hooks:\n.*?(?=^---\s*$)', '', body, count=1)
            if body == adapted:
                raise ValueError('Taste hook header changed; inspect before adapting')
            save(skill_file, adapted)
            skill['adaptations'].append('Removed client-specific hooks frontmatter; run supporting checks manually.')
        repo_root = ROOT / '.design-skills/source' / skill['repo'].replace('/', '--')
        for name in ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'NOTICE']:
            if (repo_root / name).is_file():
                (target / ('UPSTREAM-' + name)).write_bytes((repo_root / name).read_bytes())
        skill['sha256'] = {p.relative_to(target).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
                           for p in sorted(target.rglob('*')) if p.is_file()}
    save(ROOT / '.design-skills/manifest.json', json.dumps({'skills': skills}, indent=2) + '\n')
    parts = ['# Design and motion skills\n',
             'Portable source reference. Install the original skill folders for discovery and executable supporting assets.\n',
             'Select guidance for the task. Project requirements and user instructions take precedence.\n',
             '## Contents\n']
    for index, skill in enumerate(skills, 1):
        parts.append(f'- [{skill["name"]}](#skill-{index})\n')
    for index, skill in enumerate(skills, 1):
        parts.append(f'\n<a id="skill-{index}"></a>\n\n## {skill["name"]}\n')
        original = ROOT / skill['source']
        target = ROOT / '.agents/skills' / skill['name']
        repo_root = ROOT / '.design-skills/source' / skill['repo'].replace('/', '--')
        files = sorted(target.rglob('*.md'))
        files += [p for p in sorted(target.iterdir()) if p.name.startswith('UPSTREAM-') and p not in files]
        for file in files:
            relative = file.relative_to(target).as_posix()
            upstream = relative.removeprefix('UPSTREAM-') if relative.startswith('UPSTREAM-') else skill['path'] + '/' + relative
            parts.append(f'\n### {relative}\n\nSource: https://github.com/{skill["repo"]}/blob/{skill["commit"]}/{upstream}\n')
            body = file.read_text(encoding='utf-8-sig')
            fence = '`' * max(4, max((len(m.group()) + 1 for m in re.finditer(r'`+', body)), default=4))
            parts.append(f'\n{fence}text\n{body.rstrip()}\n{fence}\n')
    save(ROOT / 'docs/design/skills.md', '\n'.join(parts))
    print(json.dumps({'installed': [s['name'] for s in skills], 'count': len(skills)}, indent=2))


def request(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'project-design-skill-installer'})
    with urllib.request.urlopen(req, timeout=90) as response:
        return response.read()


def discover(repo):
    metadata = json.loads(request(f'https://api.github.com/repos/{repo}'))
    branch = metadata['default_branch']
    commit = json.loads(request(f'https://api.github.com/repos/{repo}/commits/{branch}'))['sha']
    tree = json.loads(request(f'https://api.github.com/repos/{repo}/git/trees/{commit}?recursive=1'))
    if tree.get('truncated'):
        raise ValueError(f'Truncated source tree: {repo}')
    record = {'repo': repo, 'commit': commit, 'branch': branch,
              'license': (metadata.get('license') or {}).get('spdx_id'),
              'tree': tree['tree']}
    (STAGING / (repo.replace('/', '--') + '.json')).write_text(json.dumps(record, indent=2), encoding='utf-8')
    return {'repo': repo, 'commit': commit, 'license': record['license'],
            'skills': [x['path'] for x in tree['tree'] if x['path'].endswith('SKILL.md')],
            'licenses': [x['path'] for x in tree['tree'] if Path(x['path']).name.lower() in ['license', 'license.md', 'license.txt']]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--discover', action='store_true')
    parser.add_argument('--prepare', action='store_true')
    parser.add_argument('--summary', action='store_true')
    parser.add_argument('--download', action='store_true')
    parser.add_argument('--install', action='store_true')
    parser.add_argument('--installer', type=Path)
    args = parser.parse_args()
    STAGING.mkdir(exist_ok=True)
    if args.download:
        download()
    elif args.install:
        if not args.installer:
            parser.error('--install requires --installer')
        install(args.installer)
    elif args.summary:
        for file in sorted(STAGING.glob('*.json')):
            record = json.loads(file.read_text(encoding='utf-8'))
            skills = [x['path'] for x in record['tree'] if x['path'].endswith('SKILL.md')]
            print(json.dumps({'repo': record['repo'], 'skills': skills if len(skills) < 30 else f'{len(skills)} skills'}))
    elif args.prepare:
        # Git's transport avoids relying on GitHub's unauthenticated API quota.
        for repo in REPOS:
            inventory = STAGING / (repo.replace('/', '--') + '.json')
            if inventory.exists():
                continue
            checkout = STAGING / 'checkouts' / repo.replace('/', '--')
            checkout.parent.mkdir(parents=True, exist_ok=True)
            if not checkout.exists():
                subprocess.run(['git', 'clone', '--depth', '1', f'https://github.com/{repo}.git', str(checkout)], check=True)
            commit = subprocess.check_output(['git', '-C', str(checkout), 'rev-parse', 'HEAD'], text=True).strip()
            paths = subprocess.check_output(['git', '-C', str(checkout), 'ls-tree', '-r', '--name-only', 'HEAD'], text=True).splitlines()
            record = {'repo': repo, 'commit': commit, 'license': None,
                      'tree': [{'path': p, 'type': 'blob'} for p in paths]}
            inventory.write_text(json.dumps(record, indent=2), encoding='utf-8')
            print(json.dumps({'repo': repo, 'commit': commit,
                              'skills': [p for p in paths if p.endswith('SKILL.md')]}), flush=True)
    elif args.discover:
        with ThreadPoolExecutor(max_workers=4) as pool:
            for record in pool.map(discover, REPOS):
                print(json.dumps(record), flush=True)


if __name__ == '__main__':
    main()
