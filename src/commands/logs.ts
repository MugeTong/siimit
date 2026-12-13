import { Command, Ref, timestamp2date } from "@/utils";
import { jobsApi } from "@/api";

const jobId = new Ref<string>("");

const orderOption = new Ref<LogOrder>("ascend");
const limitOption = new Ref<number>(10);

const jsonFlag = new Ref<boolean>(false);
const headFlag = new Ref<boolean>(false);

const validOrders = ["ascend", "descend"] as const;
type LogOrder = (typeof validOrders)[number];

async function logsHandler(self: Command): Promise<void> {
    if (!validOrders.includes(orderOption.value)) {
        throw new Error("Log order must be either 'ascend' or 'descend'");
    }
    if (!Number.isInteger(limitOption.value) || limitOption.value <= 0) {
        throw new Error("Limit must be a positive integer");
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

    const logs = await jobsApi.getJobLogs({
        jobId: jobId.value,
        limit: limitOption.value,
        direction: headFlag.value ? "forward" : "backward",
    });
    const fetchedOrder: LogOrder = headFlag.value ? "ascend" : "descend";
    if (orderOption.value !== fetchedOrder) {
        logs.reverse();
    }

    if (logs.length === 0) {
        logs.push({
            message: "No logs found for the specified job ID.",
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
            console.log(`[${log.timestamp}] ${log.message}`);
        });
    }
}

const logsCommand = new Command({
    name: "logs",
    short: "get job logs by ID",
    long: "Get job logs by its ID.",
    aliases: ["log"],
    run: logsHandler,
});

logsCommand.setPos(jobId, {
    name: "job-id",
});

logsCommand.setOption(orderOption, {
    name: "order",
    required: false,
    valueName: "order",
    defaultValue: "ascend",
    description: "log order: ascend, descend",
});

logsCommand.setOption(limitOption, {
    name: "limit",
    required: false,
    valueName: "limit",
    defaultValue: 10,
    description: "maximum number of logs to display",
});

logsCommand.setFlag(jsonFlag, {
    name: "json",
    shortName: "j",
    description: "output in JSON format",
});
logsCommand.setFlag(headFlag, {
    name: "head",
    description: "show the earliest logs instead of the latest",
});

export { logsCommand };
