import fs from 'node:fs';

export function inspectJsonLines(text, options = {}) {
  const allowBlank = Boolean(options.allowBlank);
  const lines = String(text ?? '').split(/\r?\n/);
  if (lines.at(-1) === '') lines.pop();
  const errors = [];
  const records = [];
  let blank = 0;
  const keys = new Map();
  const types = new Map();
  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    if (line.trim() === '') {
      blank += 1;
      if (!allowBlank) errors.push({ line: lineNumber, message: 'blank line' });
      return;
    }
    try {
      const value = JSON.parse(line);
      records.push({ line: lineNumber, value });
      const type = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
      types.set(type, (types.get(type) || 0) + 1);
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        for (const key of Object.keys(value)) keys.set(key, (keys.get(key) || 0) + 1);
      }
    } catch (error) {
      errors.push({ line: lineNumber, message: error.message });
    }
  });
  const sortedKeys = [...keys.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([key, count]) => ({ key, count }));
  return { ok: errors.length === 0, summary: { lines: lines.length, records: records.length, blank, errors: errors.length }, errors, keys: sortedKeys, types: Object.fromEntries([...types.entries()].sort()), records };
}

export function compactJsonLines(text, options = {}) {
  const report = inspectJsonLines(text, options);
  if (!report.ok) return { report, output: '' };
  return { report, output: report.records.map(r => JSON.stringify(r.value)).join('\n') + (report.records.length ? '\n' : '') };
}

export function sampleJsonLines(text, limit = 5, options = {}) {
  const report = inspectJsonLines(text, options);
  return { report, sample: report.records.slice(0, limit).map(r => r.value) };
}

export function formatReport(report, format = 'text') {
  const publicReport = { ...report };
  delete publicReport.records;
  if (format === 'json') return JSON.stringify(publicReport, null, 2) + '\n';
  if (format === 'markdown') {
    const lines = ['# JSON Lines Doctor Report', '', `Records: ${report.summary.records} · Errors: ${report.summary.errors} · Blank lines: ${report.summary.blank}`, ''];
    if (report.errors.length) lines.push('## Errors', '', ...report.errors.map(e => `- Line ${e.line}: ${e.message}`), '');
    if (report.keys.length) lines.push('## Top keys', '', '| Key | Count |', '|---|---:|', ...report.keys.slice(0, 20).map(k => `| \`${k.key}\` | ${k.count} |`));
    return lines.join('\n') + '\n';
  }
  const lines = [`JSON Lines Doctor: ${report.ok ? 'ok' : 'errors found'}`, `Lines: ${report.summary.lines}`, `Records: ${report.summary.records}`, `Blank: ${report.summary.blank}`, `Errors: ${report.summary.errors}`];
  if (report.errors.length) lines.push('', 'Errors:', ...report.errors.map(e => `- line ${e.line}: ${e.message}`));
  if (report.keys.length) lines.push('', 'Top keys:', ...report.keys.slice(0, 10).map(k => `- ${k.key}: ${k.count}`));
  return lines.join('\n') + '\n';
}

export function readText(file) { return file === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(file, 'utf8'); }
