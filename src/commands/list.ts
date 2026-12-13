import { Command, Ref } from "@/utils";
import { jobsApi } from "@/api";
import { prettyPrint, timestamp2date } from "@/utils";
import { isJobStatus, JOB_STATUSES } from "@/types";

const limitOption = new Ref<number>(-1);
const offsetOption = new Ref<number>(-1);
const keywordOption = new Ref<string>("");
const statusOption = new Ref<string>("");
const jsonFlag = new Ref<boolean>(false);

async function listHandler(self: Command): Promise<void> {
    // Parameter validation
    let limit;
    let offset;
    if (!Number.isInteger(limitOption.value) || limitOption.value < 1 || limitOption.value > 5000) {
        throw new Error("Job limit must be an integer between 1 and 5000");
    } else {
        limit = limitOption.value;
    }
    if (!Number.isInteger(offsetOption.value) || offsetOption.value < 0) {
        throw new Error("Job offset must be a non-negative integer");
    } else {
        offset = offsetOption.value;
    }
    if (limit + offset > 5000) {
        throw new Error("Job limit + offset must not exceed 5000");
    }

    let status;
    if (statusOption.value !== "" && !isJobStatus(statusOption.value)) {
        throw new Error(`Invalid job status for filtering: '${statusOption.value}'`);
    } else {
        status = statusOption.value === "" ? undefined : statusOption.value;
    }

    // Fetch the job list from the API
    const data = await jobsApi.listJobs({
        keyword: keywordOption.value === "" ? undefined : keywordOption.value,
        status: status,
        limit: limit,
        offset: offset,
    });

    // Handle the results for better display
    const results = data.map((job) => ({
        ...job,
        status: job.status.toUpperCase(),
        createdAt: timestamp2date(job.createdAt),
        finishedAt: job.finishedAt ? timestamp2date(job.finishedAt) : "N/A",
    }));

    // Output the results
    prettyPrint(results, jsonFlag.value, [
        "jobId",
        "jobName",
        "status",
        "priority",
        "createdAt",
        "finishedAt",
    ]);
}

const listCommand = new Command({
    name: "list",
    short: "list job queues",
    long: "List all job queues and their statuses.",
    aliases: ["ls"],
    run: listHandler,
});

listCommand.setOption(limitOption, {
    name: "limit",
    required: false,
    valueName: "number",
    defaultValue: 10,
    description: "number of jobs displayed",
});
listCommand.setOption(offsetOption, {
    name: "offset",
    required: false,
    valueName: "number",
    defaultValue: 0,
    description: "number of jobs to skip",
});
listCommand.setOption(keywordOption, {
    name: "keyword",
    required: false,
    valueName: "string",
    description: "filter by a keyword in name or job ID",
});
listCommand.setOption(statusOption, {
    name: "status",
    required: false,
    valueName: "status",
    description: `filter by status: ${JOB_STATUSES.join(", ")}`,
});

listCommand.setFlag(jsonFlag, {
    name: "json",
    shortName: "j",
    description: "output in JSON format",
});

export { listCommand };
