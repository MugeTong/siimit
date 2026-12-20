import { Command, Ref } from "@/utils";
import { groupsApi, jobsApi, projectsApi } from "@/api";
import { PRIORITIES, type Priority, toPriorityNumber } from "@/types";
import { parseDuration, prettyPrint } from "@/utils";

const jobName = new Ref<string>("");
const projectIdOption = new Ref<string>("");
const imageNameOption = new Ref<string>("");
const groupIdOption = new Ref<string>("");
const priorityOption = new Ref<Priority>("low");
const commandOption = new Ref<string>("");
const gpusOption = new Ref<number>(1);
const maxRunTimeOption = new Ref<string>("");
const nodesOption = new Ref<number>(1);

const jsonFlag = new Ref<boolean>(false);
const yesFlag = new Ref<boolean>(false);

async function submitHandler(self: Command): Promise<void> {
    // Validation of parameters
    if (!PRIORITIES.includes(priorityOption.value)) {
        throw new Error("Invalid priority value");
    }

    if (!/^[a-zA-Z0-9-_:\.]+$/i.test(imageNameOption.value)) {
        throw new Error(
            `Invalid image name. Expected format: name:tag, got ${imageNameOption.value}`,
        );
    }

    if (commandOption.value.trim() === "") {
        throw new Error("Invalid command");
    }

    if (!Number.isInteger(gpusOption.value) || gpusOption.value <= 0 || gpusOption.value > 8) {
        throw new Error("Invalid number of GPUs: must be an integer between 1 and 8");
    }

    const maxRunTime = parseDuration(maxRunTimeOption.value);
    if (!Number.isFinite(maxRunTime) || maxRunTime <= 0) {
        throw new Error("Invalid value for --max-run-time: must be a positive duration");
    }

    if (!Number.isInteger(nodesOption.value) || nodesOption.value <= 0) {
        throw new Error("Invalid value for --nodes: must be a positive integer");
    }

    const projects = await projectsApi.listProjects();
    const project = projects.find((item) => item.projectId === projectIdOption.value);
    if (!project) {
        throw new Error(`Project not found: ${projectIdOption.value}`);
    }

    const priorityNumber = toPriorityNumber(priorityOption.value, project.maxPriority);

    const quotaMap: Record<number, string> = await groupsApi.getQuotaMap(
        groupIdOption.value,
        priorityNumber,
    );
    const selectedQuotaId = quotaMap[gpusOption.value];
    if (!selectedQuotaId) {
        throw new Error(
            `Invalid number of GPUs: ${gpusOption.value}.  ` +
                `Available options for group ${groupIdOption.value} ` +
                `with priority ${priorityOption.value} are: ` +
                `${Object.keys(quotaMap).join(", ")}`,
        );
    }

    // Handle dry-run output if --yes flag is not set
    if (!yesFlag.value) {
        if (jsonFlag.value) {
            console.log(
                JSON.stringify(
                    {
                        validated: true,
                        submitted: false,
                        message: "Pass --yes flag to confirm submission.",
                    },
                    null,
                    2,
                ),
            );
        } else {
            console.log(
                "Parameters validated successfully. Use the --yes flag to confirm submission.",
            );
        }
        return;
    }

    // Submit the job using the API
    const data = await jobsApi.submitJob({
        name: jobName.value,
        projectId: projectIdOption.value,
        imageName: imageNameOption.value,
        groupId: groupIdOption.value,
        quotaId: selectedQuotaId,
        shmGi: gpusOption.value * 200,
        priority: priorityNumber,
        command: commandOption.value,
        maxRunSeconds: maxRunTime,
        nodeCount: nodesOption.value,
    });

    // Handle the results for better display
    const results = {
        ...data,
        status: data.status.toUpperCase(),
    };

    // Output the results
    prettyPrint(results, jsonFlag.value, ["jobId", "name", "status", "priority"]);
}

const submitCommand = new Command({
    name: "submit",
    short: "submit a job",
    long: `Submit a job with the specified parameters.

High-priority jobs can preempt low-priority jobs.`,
    aliases: ["create"],
    run: submitHandler,
});

submitCommand.setPos(jobName, {
    name: "job-name",
});

submitCommand.setOption(projectIdOption, {
    name: "project",
    required: true,
    valueName: "id",
    description: "project ID",
});
submitCommand.setOption(imageNameOption, {
    name: "image",
    required: true,
    valueName: "name:tag",
    description: "name of the image to use",
});
submitCommand.setOption(groupIdOption, {
    name: "group",
    required: true,
    valueName: "id",
    description: "computation group ID",
});
submitCommand.setOption(priorityOption, {
    name: "priority",
    required: true,
    valueName: "level",
    description: "job priority level",
});
submitCommand.setOption(commandOption, {
    name: "command",
    required: true,
    valueName: "string",
    description: "command to execute",
});
submitCommand.setOption(gpusOption, {
    name: "gpus",
    required: true,
    valueName: "number",
    description: "number of GPUs per node",
});
submitCommand.setOption(maxRunTimeOption, {
    name: "max-run-time",
    required: true,
    valueName: "duration",
    description: "maximum time to run (e.g. 10m, 5h, 2d, 1h30m)",
});
submitCommand.setOption(nodesOption, {
    name: "nodes",
    required: false,
    valueName: "number",
    defaultValue: 1,
    description: "number of nodes used",
});

submitCommand.setFlag(jsonFlag, {
    name: "json",
    shortName: "j",
    description: "output in JSON format",
});
submitCommand.setFlag(yesFlag, {
    name: "yes",
    shortName: "y",
    description: "job will be submitted only when this flag is set",
});

export { submitCommand };
