import { authStorage, discoveryStorage, confStorage } from "@/storage";
import type { ServiceResponse } from "../types";
import { listJobInstances } from "./list-job-instances";
import { fetchWithTimeout } from "@/utils";

type JobLogs = Array<{
    timestamp: number;
    message: string;
}>;

type JobLogsResponse = ServiceResponse<{
    logs: Array<{
        log_id: string;
        message: string;
        node: string;
        pod_name: string;
        time: string;
        timestamp_ms: string;
        timestamp_str: string;
    }>;
    total: number;
}>;

export async function getJobLogs(params: {
    jobId: string;
    direction: "forward" | "backward";
    limit?: number;
}): Promise<JobLogs> {
    const instances = (await listJobInstances(params.jobId)).map((instance) => instance.name);
    if (instances.length === 0) {
        return [];
    }

    const sort = params.direction === "forward" ? "ascend" : "descend";
    const token = await authStorage.load();
    const endpoint = await discoveryStorage.load("train");
    const { baseUrl } = await confStorage.load();
    const url = new URL(endpoint, baseUrl);
    url.searchParams.set("Action", "GetJobLog");
    const response = await fetchWithTimeout(url, {
        headers: {
            Accept: "application/json",
            Authorization: token,
            "x-inspire-client-source": "inspire-cli/5294f02",
        },
        body: JSON.stringify({
            page_size: params.limit ?? 10,
            filter: {
                podNames: instances,
            },
            sorter: [
                { field: "time", sort },
                { field: "log-id.keyword", sort },
            ],
        }),
        method: "POST",
    });

    if (!response.ok) {
        throw new Error(`Failed to get job logs: ${response.status} ${response.statusText}`);
    }

    const payload = (await response.json()) as JobLogsResponse;
    if (!("Result" in payload)) {
        const errorCode = payload.ResponseMetadata.Error.Code;
        const errorMessage = payload.ResponseMetadata.Error.Message;
        throw new Error(`API Error: ${errorCode} - ${errorMessage}`);
    }

    return payload.Result.logs.map((log) => ({
        timestamp: Number(log.timestamp_ms),
        message: log.message,
    }));
}
