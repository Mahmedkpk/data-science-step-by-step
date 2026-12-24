/* Python and SQL that run inside the page. Python is Pyodide in a worker, so a runaway loop can be stopped. */
(function () {
  // OUTLINE.engines names a folder with a copy of both engines, for places where a page may only fetch its own files
  const HOME = window.OUTLINE && OUTLINE.engines ? new URL(OUTLINE.engines, document.baseURI).href : '';
  const PY = HOME || 'https://cdn.jsdelivr.net/pyodide/v0.28.0/full/';
  const SQLJS = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/';
  const WORKER = `
    importScripts('${PY}pyodide.js');
    let ready = loadPyodide({ indexURL: '${PY}' });
    onmessage = async (e) => {
      const { id, code, check, pk } = e.data; let out = '';
      const say = (s) => postMessage({ id, status: s });
      try {
        const py = await ready;
        if (pk.length) { say('Fetching ' + pk.join(', ') + '. The first time takes a little while.'); await py.loadPackage(pk); }
        say('Running');
        py.setStdout({ batched: (s) => { out += s + '\\n'; } }); py.setStderr({ batched: () => {} });
        const ns = py.globals.get('dict')();
        py.runPython("_r=[]\\ndef ok(good, msg):\\n    _r.append([bool(good), msg])\\n", { globals: ns });
        await py.runPythonAsync(code, { globals: ns });
        const user = out;
        if (check) { try { await py.runPythonAsync(check, { globals: ns }); } catch (err) { py.runPython("_r.append([False, 'The check could not finish: ' + " + JSON.stringify(String(err.message).trim().split('\\n').pop()) + "])", { globals: ns }); } }
        const res = check ? JSON.parse(py.runPython('import json; json.dumps(_r)', { globals: ns })) : [];
        postMessage({ id, done: true, out: user, res });
      } catch (err) {
        const lines = String(err.message || err).trim().split('\\n'), at = lines.filter((l) => l.includes('File "<exec>"')).pop();
        postMessage({ id, done: true, out, err: (at ? 'Line ' + (at.match(/line (\\d+)/) || [])[1] + '. ' : '') + lines.pop() });
      }
    };`;
  let w = null, n = 0, live = null;
  function start() {
    w = new Worker(URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })));
    w.onmessage = (e) => { if (!live || e.data.id !== live.id) return; if (e.data.done) { const l = live; live = null; clearTimeout(l.t); l.res(e.data); } else live.status(e.data.status); };
    w.onerror = (e) => { if (live) { const l = live; live = null; l.res({ out: '', err: 'Python could not start here. Check your connection, or open the lab in Colab.', dead: true }); } w = null; e.preventDefault && e.preventDefault(); };
  }
  function stop(why) { if (w) w.terminate(); w = null; if (live) { const l = live; live = null; clearTimeout(l.t); l.res({ out: '', err: why || 'Stopped.' }); } }
  window.runPy = (code, check, pk, status) => new Promise((res) => {
    if (live) stop('Stopped to run again.');
    if (!w) { status('Starting Python. The first run downloads it, about 10 MB.'); start(); }
    live = { id: ++n, res, status, t: setTimeout(() => stop('Stopped after 2 minutes. Is there a loop that never ends?'), 120000) };
    w.postMessage({ id: n, code, check, pk });
  });
  window.stopPy = () => stop();

  const load = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load ' + src)); document.head.append(s); });
  let db = null;
  window.openDb = () => db || (db = (async () => {
    await Promise.all([load(SQLJS + 'sql-wasm.js'), window.SQL311 ? 0 : load('data/sql311.js')]);
    // fetched here because sql.js never says so when its own download fails
    const got = await fetch((HOME || SQLJS) + 'sql-wasm.wasm'); if (!got.ok) throw new Error('Could not load the SQL engine');
    const SQL = await initSqlJs({ wasmBinary: await got.arrayBuffer() }), d = new SQL.Database();
    d.run('CREATE TABLE requests (id TEXT PRIMARY KEY, requested TEXT, closed TEXT, status TEXT, source TEXT, dept TEXT, service TEXT, comm_code TEXT); CREATE TABLE communities (comm_code TEXT PRIMARY KEY, name TEXT, class TEXT, sector TEXT, ward INTEGER, population INTEGER); BEGIN');
    const a = d.prepare('INSERT INTO requests VALUES (?,?,?,?,?,?,?,?)'); SQL311.requests.forEach((r) => a.run(r)); a.free();
    const b = d.prepare('INSERT INTO communities VALUES (?,?,?,?,?,?)'); SQL311.communities.forEach((r) => b.run(r)); b.free();
    d.run('COMMIT'); return d;
  })().catch((e) => { db = null; throw e; }));
  window.runSql = async (q) => { const d = await openDb(), r = d.exec(q); return r.length ? r[r.length - 1] : { columns: [], values: [] }; };
})();
