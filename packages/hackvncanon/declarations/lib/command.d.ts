/** What the matcher reads of a command palette item. */
export interface CommandEntry {
    id: string;
    title: string;
    /** Items with the same group show under one heading; none shows no heading. */
    group?: string;
    /** Matched like the title, `keywordPenalty` lower. */
    keywords?: string[];
    /** Shown for every query, above everything the query matched. */
    answer?: boolean;
    disabled?: boolean;
}
export interface CommandGroup<T extends CommandEntry> {
    name: string | undefined;
    items: T[];
}
/** Score of an answer row: above any match. */
export declare const answerScore = 100;
/** A keyword match counts this much less than the same title match. */
export declare const keywordPenalty = 5;
/**
 * The Omnibox matcher (hackvntools-mac Providers.swift `matchScore`): 90
 * when the text starts with the query, 80 when a word does, 60 when it
 * contains it, 40 when the query's characters appear in order, else
 * undefined. Case-insensitive.
 */
export declare function matchScore(query: string, text: string): number | undefined;
/** The best of the title's score and each keyword's, less `keywordPenalty`. */
export declare function itemScore(query: string, item: CommandEntry): number | undefined;
/**
 * Items that do not match the query drop; an empty query matches all at 0.
 * Items sort by score, ties in the given order, and group under their first
 * item, so groups sort by their best score. Answers come first.
 */
export declare function rank<T extends CommandEntry>(items: readonly T[], query: string): CommandGroup<T>[];
/**
 * The next index `delta` steps from `current` among `count` rows, wrapping
 * at both ends; -1 (nothing active) steps to the first or the last row.
 */
export declare function step(current: number, delta: number, count: number): number;
//# sourceMappingURL=command.d.ts.map