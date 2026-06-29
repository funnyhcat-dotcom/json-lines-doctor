#!/usr/bin/env node
import { inspectJsonLines, compactJsonLines, sampleJsonLines, formatReport, readText } from '../src/index.js';

function help() { return `json-lines-doctor\n\nValidate and summarize NDJSON/JSONL files.\n\nUsage:\n  json-lines-doctor <file|-> [options]\n\nOptions:\n  --format <text|json|markdown> Output report format (default: text)\n  --allow-blank                 Do not treat blank lines as errors\n  --fail-on-error               Exit non-zero when invalid lines are found\n  --compact                     Print normalized compact JSONL if valid\n  --sample <n>                  Print first n records as JSON array\n  -h, --help                    Show help\n`; }
const args = process.argv.slice(2);
if (args.includes('-h') || args.includes('--help') || args.length === 0) { process.stdout.write(help()); process.exit(0); }
let file = null, format = 'text', fail = false, compact = false, allowBlank = false, sample = null;
for (let i = 0; i < args.length; i += 1) {
  const a = args[i];
  if (a === '--format') format = args[++i] || format;
  else if (a === '--fail-on-error') fail = true;
  else if (a === '--compact') compact = true;
  else if (a === '--allow-blank') allowBlank = true;
  else if (a === '--sample') sample = Number(args[++i] || 5);
  else if (!a.startsWith('-') && !file) file = a;
  else { console.error(`Unknown option: ${a}`); process.exit(2); }
}
if (!['text', 'json', 'markdown'].includes(format)) { console.error('Invalid --format'); process.exit(2); }
try {
  const text = readText(file);
  const opts = { allowBlank };
  if (compact) {
    const result = compactJsonLines(text, opts);
    if (result.report.ok) process.stdout.write(result.output);
    else process.stdout.write(formatReport(result.report, format));
    if (fail || !result.report.ok) process.exit(result.report.ok ? 0 : 1);
  } else if (sample !== null) {
    const result = sampleJsonLines(text, sample, opts);
    process.stdout.write(JSON.stringify(result.sample, null, 2) + '\n');
    if (fail && !result.report.ok) process.exit(1);
  } else {
    const report = inspectJsonLines(text, opts);
    process.stdout.write(formatReport(report, format));
    if (fail && !report.ok) process.exit(1);
  }
} catch (error) { console.error(`json-lines-doctor: ${error.message}`); process.exit(1); }
