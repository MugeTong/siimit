export const JOB_STATUSES = [
    "queuing",
    "creating",
    "running",
    "succeeded",
    "failed",
    "stopped",
] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

export function isJobStatus(value: string): value is JobStatus {
    return JOB_STATUSES.includes(value as JobStatus);
}

const LOW_PRIORITY_LEVEL = 3;
export const PRIORITIES = ["low", "high"] as const;
export type Priority = (typeof PRIORITIES)[number];

export function checkPriority(value: number): Array<Priority> {
    if (value <= LOW_PRIORITY_LEVEL) {
        return ["low"];
    }
    return ["low", "high"];
}

export function resolvePriority(value: number): Priority {
    if (value <= LOW_PRIORITY_LEVEL) {
        return "low";
    }
    return "high";
}

export function toPriorityNumber(priority: Priority, maxPriority: number): number {
    if (!Number.isFinite(maxPriority) || maxPriority < 1) {
        throw new Error(`Invalid project max priority: ${maxPriority}.`);
    }
    if (priority === "low") {
        return Math.min(LOW_PRIORITY_LEVEL, maxPriority);
    }
    if (maxPriority <= LOW_PRIORITY_LEVEL) {
        throw new Error(
            `High priority is not supported for this project (max priority: ${maxPriority}).`,
        );
    }
    return maxPriority;
}
