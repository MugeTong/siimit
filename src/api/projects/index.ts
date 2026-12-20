import { authStorage, discoveryStorage, confStorage } from "@/storage";
import type { ServiceResponse } from "../types";
import { checkPriority } from "@/types";
import type { Priority } from "@/types";
import { fetchWithTimeout } from "@/utils";

type ProjectMetadata = {
    projectId: string;
    projectName: string;
    priority: Priority[];
    maxPriority: number;
    remain: number;
    myRemain: number;
};

type ProjectApiMetadata = {
    id: string;
    name: string;
    priority_name: string;
    remain_budget: string;
    member_remain_budget: string;
};

type ListProjectsResponse = ServiceResponse<{
    items: Array<ProjectApiMetadata>;
    total: number;
}>;

async function listProjects(): Promise<Array<ProjectMetadata>> {
    const token = await authStorage.load();
    const endpoint = await discoveryStorage.load("project");
    const { baseUrl, workspaceId } = await confStorage.load();
    const url = new URL(endpoint, baseUrl);
    url.searchParams.set("Action", "GetProjectListV2");
    const response = await fetchWithTimeout(url, {
        headers: {
            Accept: "application/json",
            Authorization: token,
            "x-inspire-client-source": "inspire-cli/5294f02",
        },
        body: JSON.stringify({
            filter: {
                workspace_id: workspaceId,
            },
            page_size: 5000,
        }),
        method: "POST",
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch projects: ${response.statusText}`);
    }
    const payload = (await response.json()) as ListProjectsResponse;
    if (!("Result" in payload)) {
        const errorCode = payload.ResponseMetadata.Error.Code;
        const errorMessage = payload.ResponseMetadata.Error.Message;
        throw new Error(`API Error: ${errorCode} - ${errorMessage}`);
    }

    return payload.Result.items.map((project) => ({
        projectId: project.id,
        projectName: project.name,
        priority: checkPriority(Number(project.priority_name)),
        maxPriority: Number(project.priority_name),
        remain: Number(project.remain_budget),
        myRemain: Number(project.member_remain_budget),
    }));
}

export const projectsApi = {
    listProjects,
};
