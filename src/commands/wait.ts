import { Command, parseDuration, prettyPrint, Ref, sleep, timestamp2date } from "@/utils";
import { jobsApi } from "@/api";
import type { JobStatus } from "@/types";

const jobId = new Ref<string>("");

const forOption = new Ref<"running" | "terminated">("terminated");
const timeoutOption = new Ref<string>("");

const jsonFlag = new Ref<boolean>(false);

const validStatuses = ["running", "terminated"] as const;
type WaitForStatus = (typeof validStatuses)[number];

async function waitHandler(self: Command) {
    if (!validStatuses.includes(forOption.value)) {
        throw new Error(
            `Invalid status: '${forOption.value}'. Valid statuses are: ${validStatuses.join(", ")}`,
        );
    }

    const timeoutDuration = parseDuration(timeoutOption.value);
    if (timeoutDuration <= 0) {
        throw new Error("Timeout duration must be greater than 0");
    }

    const statusMap: Record<WaitForStatus, readonly JobStatus[]> = {
        running: ["running", "succeeded", "failed", "stopped"],
        terminated: ["succeeded", "failed", "stopped"],
    };
    const targetStatuses = statusMap[forOption.value];
    const deadline = Date.now() + timeoutDuration * 1000;

    let checkInterval = 5000;
    let data = await jobsApi.getJob(jobId.value);
    while (!targetStatuses.includes(data.status)) {
        const remaining = deadline - Date.now();
        if (remaining <= 0) {
            throw new Error(
                `Timeout reached at ${timestamp2date(Date.now())}.\n` +
                    `Current status is '${data.status}'.`,
            );
        }

        const delay = checkInterval * (0.8 + Math.random() * 0.2);
        await sleep(Math.min(delay, remaining));

        checkInterval = Math.min(checkInterval * 2, 120000);
        data = await jobsApi.getJob(jobId.value);
    }

    // Handle the results for better display
    const result = {
        ...data,
        status: data.status.toUpperCase(),
        createdAt: timestamp2date(data.createdAt),
        finishedAt: data.finishedAt ? timestamp2date(data.finishedAt) : "N/A",
    };

    // Output the results
    prettyPrint(result, jsonFlag.value, [
        "jobId",
        "jobName",
        "status",
        "priority",
        "createdAt",
        "finishedAt",
    ]);
}

const waitCommand = new Command({
    name: "wait",
    short: "wait for a job to reach a status",
    long: "Wait for a job to reach a specific status.",
    run: waitHandler,
});

waitCommand.setPos(jobId, {
    name: "job-id",
});

waitCommand.setOption(forOption, {
    name: "for",
    required: false,
    valueName: "status",
    defaultValue: "terminated",
    description: `wait for job status: ${validStatuses.join(", ")}`,
});
waitCommand.setOption(timeoutOption, {
    name: "timeout",
    required: true,
    valueName: "duration",
    description: "timeout duration (e.g. 10m, 5h, 2d, 1h30m)",
});

waitCommand.setFlag(jsonFlag, {
    name: "json",
    shortName: "j",
    description: "output in JSON format",
});

export { waitCommand };
