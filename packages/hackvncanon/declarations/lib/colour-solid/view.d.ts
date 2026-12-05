import { type Geometry } from './geometry.ts';
import type { SolidSpace as Space } from '../colour-space.ts';
import { type Vec3 } from './vec.ts';
export interface Aim {
    yaw: number;
    pitch: number;
    /** Camera distance in box units. */
    distance: number;
    /** Radius of the sphere the short side fits. */
    fit: number;
    lookAt: Vec3;
}
export interface Camera {
    position: Vec3;
    right: Vec3;
    up: Vec3;
    forward: Vec3;
    /** Half-tangents of the view, horizontal and vertical. */
    tan: [number, number];
}
export interface Size {
    width: number;
    height: number;
}
/** The view from `aim`; above 0, `flatness` widens it to hold a sheet unrolled from a shell of `sheetRadius`. */
export declare function camera(aim: Aim, size: Size, flatness?: number, sheetRadius?: number): Camera;
/** Where `p` lands in a view of `size`, or undefined behind the camera. */
export declare function project(cam: Camera, size: Size, p: Vec3): {
    x: number;
    y: number;
} | undefined;
export declare function ray(cam: Camera, size: Size, point: {
    x: number;
    y: number;
}): Vec3;
/** Letters beside the solid, at points in its box. */
export declare function axisAnchors(space: Space, geometry: Geometry): [string, Vec3][];
/** Outer cube at 0 % black, inner cube at 100 %, and the edges joining their corners. */
export declare function tesseractEdges(): [Vec3, Vec3][];
//# sourceMappingURL=view.d.ts.map