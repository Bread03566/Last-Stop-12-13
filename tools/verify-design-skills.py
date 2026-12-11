"""Verify the design skill installation and portable bundle without running upstream code."""

import hashlib
import json
from pathlib import Path
import re


root = Path(__file__).resolve().parent.parent
manifest = json.loads((root / '.design-skills/manifest.json').read_text(encoding='utf-8'))
bundle = (root / 'docs/design/skills.md').read_text(encoding='utf-8')
names = set()
for skill in manifest['skills']:
    name = skill['name']
    assert name not in names, name
    names.add(name)
    target = root / '.agents/skills' / name
    original = root / skill['source']
    paths = sorted(p.relative_to(target).as_posix() for p in target.rglob('*') if p.is_file())
    assert paths == sorted(skill['sha256']), name
    for path, expected in skill['sha256'].items():
        assert hashlib.sha256((target / path).read_bytes()).hexdigest() == expected, f'{name}/{path}'
    for file in original.rglob('*'):
        if not file.is_file():
            continue
        relative = file.relative_to(original)
        installed = target / relative
        if name == 'design-taste-frontend' and relative.as_posix() == 'SKILL.md':
            expected = re.sub(r'(?ms)^hooks:\n.*?(?=^---\s*$)', '', file.read_text(encoding='utf-8-sig'), count=1)
            assert installed.read_text(encoding='utf-8') == expected
        else:
            assert installed.read_bytes() == file.read_bytes(), str(relative)
    body = (target / 'SKILL.md').read_text(encoding='utf-8')
    assert re.search(r'^name:\s*[\"\x27]?' + re.escape(name) + r'[\"\x27]?\s*$', body, re.M), name
    assert (target / 'UPSTREAM-LICENSE').is_file(), name
    for file in target.rglob('*.md'):
        assert file.read_text(encoding='utf-8-sig').rstrip() in bundle, str(file)
assert len(names) == 27, len(names)
assert {'gsap-scrolltrigger', 'cinematic-scroll-storytelling', 'animation-vocabulary',
        'emil-design-eng', 'review-animations', 'hyperframes', 'gpt-taste',
        'high-end-visual-design', 'reanimate', 'design-taste-frontend',
        'imagegen-frontend-web'} <= names
assert bundle.count('<a id="skill-') == len(names)
print(f'Verified {len(names)} design skills, all supporting-file hashes, licenses, source copies, and the portable bundle.')
