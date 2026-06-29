# json-lines-doctor

Validate, compact, and summarize NDJSON / JSONL files from the terminal.

Zero dependencies. Useful before importing logs, analytics exports, LLM datasets, or event streams.

## Quick start

```bash
npx json-lines-doctor events.jsonl
```

```bash
npx json-lines-doctor events.jsonl --fail-on-error
npx json-lines-doctor events.jsonl --format markdown > JSONL_REPORT.md
npx json-lines-doctor events.jsonl --compact > events.compact.jsonl
npx json-lines-doctor events.jsonl --sample 3
cat events.jsonl | npx json-lines-doctor -
```

## Checks

- invalid JSON per line
- blank lines, unless `--allow-blank` is used
- record count and top-level JSON types
- most common object keys

## CLI

```text
json-lines-doctor <file|-> [options]

Options:
  --format <text|json|markdown> Output report format
  --allow-blank                 Ignore blank lines
  --fail-on-error               CI-friendly failure mode
  --compact                     Print normalized compact JSONL if valid
  --sample <n>                  Print first n records as JSON array
```

## License

MIT
