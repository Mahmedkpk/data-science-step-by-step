"""Checks every lesson: each exercise's answer must pass its own checks, and its starting code must not.
Also reports missing parts, questions without exactly one right answer and questions that don't say why.

    python tools/check_lessons.py            all lessons
    python tools/check_lessons.py 4.3 d:ai   only these
"""
import glob, io, json, os, subprocess, sys, contextlib, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = r"""
const fs = require('fs'), vm = require('vm');
globalThis.window = globalThis;
for (const f of process.argv.slice(1)) vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: f });
process.stdout.write(JSON.stringify({ C: COURSE, stages: OUTLINE.stages, projects: OUTLINE.projects }));
"""
files = [f'{ROOT}/js/outline.js', f'{ROOT}/js/parse.js'] + sorted(glob.glob(f'{ROOT}/content/*.js'))
D = json.loads(subprocess.run(['node', '-e', JS, *files], capture_output=True, text=True, check=True).stdout)
C, only, bad = D['C'], sys.argv[1:], 0


def run(code, check):
    res, ns = [], {}
    ns['ok'] = lambda good, msg: res.append((bool(good), msg))
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        exec(compile(code, 'exercise', 'exec'), ns)
        exec(compile(check, 'check', 'exec'), ns)
    return res


def problem(where, what):
    global bad
    bad += 1
    print(f'  {where}: {what}')


def questions(where, qs):
    for q in qs:
        if sum(a['ok'] for a in q['a']) != 1 or len(q['a']) < 3:
            problem(where, f"question needs one right answer out of three or more: {q['q'][:60]}")
        if not q.get('why') and not all(x.get('f') for x in q['a']):
            problem(where, f"question doesn't say why: {q['q'][:60]}")


lessons = [(m, C['mods'].get(m[0])) for s in D['stages'] for m in s['mods'] if m[0] != '0.1']
units = [(m[0], x, True) for m, x in lessons] + [(m['id'], m, False) for d in C['dirs'].values() for m in d['mods']]
tasks = 0
for name, m, full in units:
    if only and name not in only and name.split(':')[0] not in only:
        continue
    if not m:
        problem(name, 'no lesson yet')
        continue
    for part in ('try', 'idea', 'quiz', 'back') + (() if name[0] == '9' else ('watch',)) if full else ('idea', 'quiz'):
        if not m.get(part):
            problem(name, f'no {part}')
    if m.get('try'):
        questions(name, [{'q': m['try']['q'], 'a': m['try']['a']}])
    questions(name, m['quiz'])
    if full and m['quiz'] and name[0] in '1234567' and sum(q['place'] for q in m['quiz']) != 2:
        problem(name, 'needs exactly two placement questions, marked with " !"')
    for k, c in enumerate(m['code']):
        tasks += 1
        t = time.time()
        try:
            for good, msg in run(c['answer'], c['check']):
                if not good:
                    problem(f'{name} exercise {k + 1}', 'the answer fails: ' + msg)
        except Exception as e:
            problem(f'{name} exercise {k + 1}', f'the answer stops with {type(e).__name__}: {e}')
        if time.time() - t > 8:
            print(f'  {name} exercise {k + 1}: slow, {time.time() - t:.0f} s')
        try:
            if all(g for g, _ in run(c['start'], c['check'])):
                problem(f'{name} exercise {k + 1}', 'the starting code already passes')
        except Exception:
            pass  # unfinished code is allowed to stop
print(f"{len(units)} lessons, {tasks} exercises, {bad} problem{'' if bad == 1 else 's'}")
sys.exit(bool(bad))
