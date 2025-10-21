export function formatDate(date){
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

// Generate a stable pseudo-random percentage (0-100) from a string seed (e.g., batch id)
export function seededPercentage(seed) {
    if (!seed) return 0;
    // simple hash
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seed.length; i++) {
        h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    }
    const pct = Math.abs(h % 101); // 0-100
    return pct;
}

// Compute a dynamic progress percentage that starts from a seeded value
// and linearly approaches 100% over `durationMs` milliseconds starting from `startTime`.
// - seed: string used to compute starting percentage (e.g., batch id)
// - startTime: Date or timestamp (ms) - when progression begins (commonly batch.createdAt)
// - durationMs: how long until it reaches 100% (default: 1 hour)
export function dynamicProgress({ startTime, durationMs, numberOfOutputs, perOutputMs = 6000 }) {
    // If no explicit startTime provided, do not start progress
    if (!startTime) return 0;

    // Always calculate duration from numberOfOutputs if provided
    if (numberOfOutputs) {
        durationMs = Math.max(1000, Number(numberOfOutputs) * Number(perOutputMs));
    } else {
        // fallback duration 1 minute if no numberOfOutputs
        durationMs = durationMs ?? 60 * 1000;
    }

    // Parse start time
    const start = new Date(startTime).getTime();
    const now = Date.now();

    if (isNaN(start) || start > now) {
        return 0;
    }

    const elapsed = now - start;
    const fraction = Math.min(1, elapsed / durationMs);
    const pct = Math.round(fraction * 100);

    return Math.min(100, Math.max(0, pct));
}

// localStorage helpers to manage a started timestamp per batch
export function getStartedAt(batchId) {
    try {
        const v = localStorage.getItem(`batch-started-${batchId}`);
        return v ? v : null;
    } catch {
        return null;
    }
}

export function setStartedAt(batchId, timestamp = Date.now()) {
    try {
        localStorage.setItem(`batch-started-${batchId}`, new Date(timestamp).toISOString());
    } catch {
        // ignore
    }
}

export function clearStartedAt(batchId) {
    try {
        localStorage.removeItem(`batch-started-${batchId}`);
    } catch {
        // ignore
    }
}

// Check if a batch has completed processing
export function isBatchComplete({ startTime, numberOfOutputs, perOutputMs = 6000 }) {
    if (!startTime) return false;
    
    const durationMs = Math.max(1000, Number(numberOfOutputs) * Number(perOutputMs));
    const start = new Date(startTime).getTime();
    const now = Date.now();
    
    if (isNaN(start) || start > now) return false;
    
    return (now - start) >= durationMs;
}