import { Command, Ref } from "@/utils";
import { jobsApi } from "@/api";

const jobId = new Ref<string>("");

const jsonFlag = new Ref<boolean>(false);
const yesFlag = new Ref<boolean>(false);

async function stopHandler(self: Command): Promise<void> {
    // Handle dry-run output if --yes flag is not set
    if (!yesFlag.value) {
        if (jsonFlag.value) {
            console.log(
                JSON.stringify(
                    {
                        stopped: false,
                        message: "Pass --yes flag to confirm stop.",
                    },
                    null,
                    2,
                ),
            );
        } else {
            console.log(`Job ${jobId.value} was not stopped. Use the --yes flag to confirm.`);
        }
        return;
    }

    await jobsApi.stopJob(jobId.value);

    if (jsonFlag.value) {
        console.log(JSON.stringify({ job: jobId.value, result: "Job stop request submitted." }));
    } else {
        console.log(`Job ${jobId.value} stop request submitted successfully.`);
    }
}

const stopCommand = new Command({
    name: "stop",
    short: "stop a job by ID",
    long: "Stop a job by its ID.",
    aliases: ["cancel"],
    run: stopHandler,
});

stopCommand.setPos(jobId, {
    name: "job-id",
});

stopCommand.setFlag(jsonFlag, {
    name: "json",
    shortName: "j",
    description: "output in JSON format",
});
stopCommand.setFlag(yesFlag, {
    name: "yes",
    shortName: "y",
    description: "confirm the stop",
});

export { stopCommand };
