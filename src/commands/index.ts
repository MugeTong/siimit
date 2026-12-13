import { deleteCommand } from "./delete";
import { eventsCommand } from "./events";
import { getCommand } from "./get";
import { groupsCommand } from "./groups";
import { imagesCommand } from "./images";
import { listCommand } from "./list";
import { loginCommand } from "./login";
import { logoutCommand } from "./logout";
import { logsCommand } from "./logs";
import { projectsCommand } from "./projects";
import { stopCommand } from "./stop";
import { submitCommand } from "./submit";
import { waitCommand } from "./wait";

export const commands = [
    loginCommand,
    logoutCommand,
    projectsCommand,
    imagesCommand,
    groupsCommand,
    submitCommand,
    listCommand,
    getCommand,
    stopCommand,
    deleteCommand,
    eventsCommand,
    logsCommand,
    waitCommand,
];
