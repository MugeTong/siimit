import { Command, Ref, timestamp2date } from "@/utils";
import { jobsApi } from "@/api";

const jobId = new Ref<string>("");

const orderOption = new Ref<LogOrder>("ascend");

const jsonFlag = new Ref<boolean>(false);

const validOrders = ["ascend", "descend"] as const;
type LogOrder = (typeof validOrders)[number];

async function eventHandler(self: Command): Promise<void> {
    if (!validOrders.includes(orderOption.value)) {
        throw new Error("Log order must be either 'ascend' or 'descend'");
    }

    if (jobId.value === "!" || jobId.value === "^") {
        const [latestJob] = await jobsApi.listJobs({ limit: 1, offset: 0 });
        if (latestJob) {
            jobId.value = latestJob.jobId;
            if (!jsonFlag.value) {
                console.log(`Fetching details for the latest job with ID: ${jobId.value}`);
            }
        } else {
            console.log("No jobs found.");
            return;
        }
    }

    const logs = await jobsApi.listJobEvents(jobId.value);
    if (orderOption.value === "ascend") {
        logs.reverse();
    }
    const direction = orderOption.value === "descend" ? -1 : 1;
    logs.sort((a, b) => direction * (a.timestamp - b.timestamp));

    if (logs.length === 0) {
        logs.push({
            reason: "Error",
            message: "No event logs found for the specified job ID.",
            timestamp: Date.now(),
        });
    }

    // Handle the logs for better display
    const results = logs.map((log) => ({
        ...log,
        timestamp: timestamp2date(log.timestamp),
    }));

    if (jsonFlag.value) {
        console.log(JSON.stringify(results, null, 2));
    } else {
        results.forEach((log) => {
            console.log(`[${log.timestamp}] ${log.reason} - ${log.message}`);
        });
    }
}

const eventsCommand = new Command({
    name: "events",
    short: "get job events by ID",
    long: "Get job events by its ID.",
    aliases: ["event"],
    run: eventHandler,
});

eventsCommand.setPos(jobId, {
    name: "job-id",
});

eventsCommand.setOption(orderOption, {
    name: "order",
    required: false,
    valueName: "order",
    defaultValue: "ascend",
    description: "log order: ascend, descend",
});

eventsCommand.setFlag(jsonFlag, {
    name: "json",
    shortName: "j",
    description: "output in JSON format",
});

export { eventsCommand };
