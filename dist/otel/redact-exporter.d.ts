/**
 * Export-side redaction choke point. Wraps the OTLP trace/log exporters so
 * every string attribute, event attribute, span name, status message and log
 * body is passed through `redactSecrets` right before it leaves the process —
 * whatever code path produced it (clampAttr, setLlmAttrs, error messages,
 * lifecycle logs, the diag bridge).
 *
 * The SDK's span/log objects are not mutated: each is replaced by a derived
 * object (prototype = original) with redacted own properties, so methods such
 * as `spanContext()` and getters keep working for the OTLP transformer.
 */
import type { ExportResult } from "@opentelemetry/core";
import type { LogRecordExporter, ReadableLogRecord } from "@opentelemetry/sdk-logs";
import type { ReadableSpan, SpanExporter } from "@opentelemetry/sdk-trace-base";
export declare function redactSpan(span: ReadableSpan): ReadableSpan;
export declare function redactLogRecord(rec: ReadableLogRecord): ReadableLogRecord;
export declare class RedactingSpanExporter implements SpanExporter {
    private readonly inner;
    constructor(inner: SpanExporter);
    export(spans: ReadableSpan[], resultCallback: (result: ExportResult) => void): void;
    shutdown(): Promise<void>;
    forceFlush(): Promise<void>;
}
export declare class RedactingLogRecordExporter implements LogRecordExporter {
    private readonly inner;
    constructor(inner: LogRecordExporter);
    export(logs: ReadableLogRecord[], resultCallback: (result: ExportResult) => void): void;
    shutdown(): Promise<void>;
}
