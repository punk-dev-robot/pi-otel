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
import { isRedactionEnabled, redactAttributes, redactSecrets, redactValue, } from "../redact.js";
function derive(src, props) {
    const out = Object.create(src);
    for (const [k, v] of Object.entries(props)) {
        // defineProperty, not assignment: an inherited setter (sdk-logs LogRecord)
        // must not run on the derived object.
        Object.defineProperty(out, k, {
            value: v,
            enumerable: true,
            writable: false,
            configurable: true,
        });
    }
    return out;
}
export function redactSpan(span) {
    if (!isRedactionEnabled())
        return span;
    return derive(span, {
        name: redactSecrets(span.name),
        attributes: redactAttributes(span.attributes) ?? {},
        events: span.events.map((e) => ({
            ...e,
            name: redactSecrets(e.name),
            attributes: redactAttributes(e.attributes),
        })),
        status: span.status?.message !== undefined
            ? { ...span.status, message: redactSecrets(span.status.message) }
            : span.status,
    });
}
export function redactLogRecord(rec) {
    if (!isRedactionEnabled())
        return rec;
    return derive(rec, {
        body: redactValue(rec.body),
        attributes: redactAttributes(rec.attributes) ?? {},
    });
}
export class RedactingSpanExporter {
    inner;
    constructor(inner) {
        this.inner = inner;
    }
    export(spans, resultCallback) {
        this.inner.export(spans.map(redactSpan), resultCallback);
    }
    shutdown() {
        return this.inner.shutdown();
    }
    forceFlush() {
        return this.inner.forceFlush?.() ?? Promise.resolve();
    }
}
export class RedactingLogRecordExporter {
    inner;
    constructor(inner) {
        this.inner = inner;
    }
    export(logs, resultCallback) {
        this.inner.export(logs.map(redactLogRecord), resultCallback);
    }
    shutdown() {
        return this.inner.shutdown();
    }
}
//# sourceMappingURL=redact-exporter.js.map