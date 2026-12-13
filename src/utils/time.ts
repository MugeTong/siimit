export function timestamp2date(timestamp: number, show_ms?: boolean): string {
    return new Date(timestamp).toLocaleString("sv-SE", {
        timeZone: "Asia/Shanghai",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        fractionalSecondDigits: show_ms ? 3 : undefined,
    });
}

/**
 * Parses a duration string into seconds.
 * @param duration - The duration string (e.g. 10m, 5h, 2d, 1h30m).
 * @returns The duration in seconds.
 * @throws Error if the format is invalid.
 */
export function parseDuration(duration: string): number {
    const factorMap = {
        m: 60,
        h: 3600,
        d: 86400,
    } as const;
    type TimeUnit = keyof typeof factorMap;

    const regex = /(\d+)([mhd])/g;
    const matches = [...duration.matchAll(regex)];
    const parsedDuration = matches.map((match) => match[0]).join("");
    if (matches.length === 0 || parsedDuration !== duration) {
        throw new Error(
            `Invalid format. Use number-unit pairs with units ${Object.keys(factorMap).join(", ")} (e.g., 1h30m).`,
        );
    }

    return matches.reduce((total, match) => {
        const unit = match[2] as TimeUnit;
        const value = Number(match[1]) * factorMap[unit];
        const result = total + value;

        if (!Number.isSafeInteger(result)) {
            throw new Error(`Duration exceeds safe integer range: ${duration}`);
        }

        return result;
    }, 0);
}

export async function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
