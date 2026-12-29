// Run: node --env-file=.env check-live.mjs   (prints no keys or URLs)
const { GEMINI_API_KEY: key, ALUMNX_MCP_URL: url, GEMINI_MODEL: model = 'gemini-3.5-flash' } = process.env;
async function gemini() {
  if (!key) throw Error('GEMINI_API_KEY is not set');
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents: [{ parts: [{ text: 'Reply OK' }] }] }), signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw Error('HTTP ' + r.status);
  return model + ' answered';
}
async function mcp() {
  if (!url) throw Error('ALUMNX_MCP_URL is not set');
  let session;
  let version;
  const call = async body => {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...(session && { 'mcp-session-id': session }), ...(version && { 'mcp-protocol-version': version }) }, body: JSON.stringify({ jsonrpc: '2.0', ...body }), signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw Error('HTTP ' + r.status);
    session = r.headers.get('mcp-session-id') || session;
    const t = await r.text();
    if (!body.id) return;
    const data = t.trimStart().startsWith('{') ? JSON.parse(t) : t.split('\n').filter(l => l.startsWith('data:')).map(l => JSON.parse(l.slice(5))).find(d => d.id === body.id);
    if (!data || data.error) throw Error('no valid response to ' + body.method);
    return data.result;
  };
  const initialized = await call({ id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'check', version: '1' } } });
  version = initialized.protocolVersion || '2025-03-26';
  await call({ method: 'notifications/initialized' });
  const tool = (await call({ id: 2, method: 'tools/list' })).tools.find(t => t.name === 'search_jobs_by_resume');
  if (!tool) throw Error('search_jobs_by_resume is missing');
  return 'resume search found, inputs: ' + JSON.stringify(tool.inputSchema?.properties);
}
for (const [name, fn] of [['Gemini', gemini], ['Alumnx MCP', mcp]]) {
  try { console.log('PASS', name, await fn()); }
  catch (e) { console.log('FAIL', name, e.message); process.exitCode = 1; }
}
