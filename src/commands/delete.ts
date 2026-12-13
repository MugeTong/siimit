import { Command, Ref } from "@/utils";
import { jobsApi } from "@/api";

const jobId = new Ref<string>("");

const jsonFlag = new Ref<boolean>(false);
const yesFlag = new Ref<boolean>(false);

async function deleteHandler(self: Command): Promise<void> {
    // Handle dry-run output if --yes flag is not set
    if (!yesFlag.value) {
        if (jsonFlag.value) {
            console.log(
                JSON.stringify(
                    {
                        deleted: false,
                        message: "Pass --yes flag to confirm deletion.",
                    },
                    null,
                    2,
                ),
            );
        } else {
            console.log(`Job ${jobId.value} was not deleted. Use the --yes flag to confirm.`);
        }
        return;
    }

    await jobsApi.deleteJob(jobId.value);

    if (jsonFlag.value) {
        console.log(JSON.stringify({ job: jobId.value, result: "Job has been deleted." }));
    } else {
        console.log(`Job ${jobId.value} deleted successfully.`);
    }
}

const deleteCommand = new Command({
    name: "delete",
    short: "delete a job by ID",
    long: "Delete a job by its ID.",
    aliases: ["remove"],
    run: deleteHandler,
});

deleteCommand.setPos(jobId, {
    name: "job-id",
});

deleteCommand.setFlag(jsonFlag, {
    name: "json",
    shortName: "j",
    description: "output in JSON format",
});
deleteCommand.setFlag(yesFlag, {
    name: "yes",
    shortName: "y",
    description: "confirm the deletion",
});

export { deleteCommand };
