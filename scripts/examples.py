"""Export small, reproducible examples for the portfolio. See README for usage."""
import argparse
import itertools
import json
import re
import subprocess
import tempfile
from pathlib import Path


def load_examples(digit_file):
    source = digit_file.read_text(encoding='utf-8')
    packed = re.search(r'id="data">([^<]*)</script>', source).group(1)
    data = json.loads(packed)

    def read_digit(row):
        return [int(value, 17) for value in row[1:]]
    records = []
    for label in [5, 8, 3, 7]:
        row = next(r for r in data['test'] if int(r[0]) == label)
        records.append({'label': label, 'pixels': read_digit(row)})

    first = records[0]['pixels']
    moved = [0 if i % 8 == 0 else first[i-1] for i in range(64)]
    references = [read_digit(row) for row in data['train']]

    def neighbors(pixels, aligned):
        views = [pixels]
        if aligned:
            for dx in [-1, 1]:
                views.append([pixels[i-dx] if 0 <= i % 8 - dx < 8 else 0 for i in range(64)])
        def score(i):
            return min(sum((a-b)**2 for a, b in zip(view, references[i])) for view in views)
        return [{'label': int(data['train'][i][0]), 'pixels': references[i]}
                for i in sorted(range(len(references)), key=score)[:5]]

    stages = [{'pixels': img, 'matches': neighbors(img, align)}
              for img, align in [(first, False), (moved, False), (moved, True)]]
    assert [[m['label'] for m in s['matches']] for s in stages] == [
        [5]*5, [9, 9, 9, 5, 9], [5]*5]
    return records, stages


def routes(repo):
    grid = (repo / 'campusroute/maps/quad.txt').read_text().splitlines()
    app = repo / 'build/route'
    cases = {}
    with tempfile.TemporaryDirectory() as folder:
        tmp = Path(folder) / 'map.txt'
        for cleared, stairs, lower in itertools.product([0, 1], repeat=3):
            rows = grid.copy()
            if cleared:
                rows = [row.replace('~', '.') for row in rows]
            if stairs:
                rows = [row.replace('^', '#') for row in rows]
            if lower:
                rows[-2] = '#' * len(rows[0])
            tmp.write_text('\n'.join(rows) + '\n')
            entry = {'rows': rows, 'paths': []}
            for mode in ['steps', 'cost', 'step-free']:
                output = subprocess.check_output([app, tmp, mode], text=True)
                fields = output.splitlines()[0].split()
                entry['paths'].append({'steps': int(fields[1]), 'cost': int(fields[4]),
                                       'moves': output.split('Moves  ')[1].strip()})
            cases[f'{cleared}{stairs}{lower}'] = entry
    return cases


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('campus_repo', type=Path)
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    digits, stages = load_examples(root / 'digitlens/index.html')
    results = {'digits': digits, 'stages': stages, 'routes': routes(args.campus_repo.resolve())}
    (root / 'examples.js').write_text('const examples = ' + json.dumps(results) + ';\n')
