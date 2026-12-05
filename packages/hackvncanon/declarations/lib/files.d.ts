/**
 * True when a file matches an `accept` list as an `<input type=file>` reads
 * it: MIME types, `type/*` wildcards and `.extensions`. An empty list takes
 * any file.
 */
export declare function accepts(file: {
    name: string;
    type: string;
}, accept?: string): boolean;
/** A file name without its extension. */
export declare function stem(name: string): string;
/**
 * A name split so the middle can be cut: the head shrinks with an ellipsis
 * and the tail, the last `keep` characters, stays whole.
 */
export declare function splitForMiddle(name: string, keep?: number): [string, string];
/**
 * The text of a file in its detected encoding: UTF-16 by its byte order
 * mark, else UTF-8, else Windows-1252.
 */
export declare function decodeText(bytes: Uint8Array): string;
/**
 * Opens the file picker for one text file and resolves with its text, or
 * undefined when the picker is cancelled. `accept` is an `<input type=file>`
 * accept list, the file types the tool takes.
 */
export declare function pickTextFile(accept: string): Promise<string | undefined>;
//# sourceMappingURL=files.d.ts.map