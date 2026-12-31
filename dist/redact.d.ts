/**
 * Secret redaction for exported telemetry content.
 *
 * Applied at two layers:
 *   1. `clampAttr` (attrs.ts) — every content attribute/event value pi-otel
 *      builds (prompts, tool input/output, gen_ai messages) passes through it
 *      before truncation, so a secret is never cut in half by the 60 KB clamp.
 *   2. The redacting exporters (otel/redact-exporter.ts) — the export-side
 *      choke point: every string attribute, event attribute, status message
 *      and log body pi-otel's SDK exports is scrubbed again, so a path that
 *      skips `clampAttr` cannot leak.
 *
 * Replacement format: `[REDACTED:<kind>:<sha256-hex-prefix-8>]`, e.g.
 * `[REDACTED:ops:3f9a1c0e]`. Zero characters of the secret are kept; the
 * 8-hex sha256 prefix lets you correlate occurrences and check a candidate
 * secret locally (`printf %s "$secret" | sha256sum | cut -c1-8`). Note that
 * a low-entropy value (e.g. a short password in `PASSWORD=...`) is
 * guess-confirmable from its hash prefix; provider tokens are not.
 *
 * Output is idempotent: already-redacted markers are never re-matched.
 */
/** Process-global switch; set from config (`redact` / PI_OTEL_REDACT). */
export declare function setRedactionEnabled(on: boolean): void;
export declare function isRedactionEnabled(): boolean;
/** Mask secrets in a string. No-op when redaction is disabled. */
export declare function redactSecrets(input: string): string;
/** Redact a string or string[] attribute value; other types pass through. */
export declare function redactValue<T>(v: T): T;
/** Redact a command line: each argument, and the value after a secret flag. */
export declare function redactArgs(args: string[]): string[];
/** Shallow-copy an attributes record with every string value redacted. */
export declare function redactAttributes<T extends Record<string, unknown>>(attrs: T | undefined): T | undefined;
