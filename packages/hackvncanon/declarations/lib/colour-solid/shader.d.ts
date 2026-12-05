/** Slots of the `u` uniform array, as the Metal `SolidUniforms` fields. */
export declare const uniformCount = 13;
export interface Renderer {
    draw(uniforms: Float32Array, width: number, height: number): void;
    destroy(): void;
}
/** Undefined without WebGL2 or when the shader fails to compile. */
export declare function createRenderer(canvas: HTMLCanvasElement): Renderer | undefined;
//# sourceMappingURL=shader.d.ts.map