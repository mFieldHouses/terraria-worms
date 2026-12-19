export declare const wormRemoved: CustomEvent<unknown>;
export declare class Vector2 {
    X: number;
    Y: number;
    constructor(X: number, Y: number);
    static Random(): Vector2;
    Angle(to: Vector2): number;
    Length(): number;
    LengthTo(to: Vector2): number;
    Normalize(): Vector2;
    Add(to: Vector2): Vector2;
    Subtract(by: Vector2): Vector2;
    Multiply(withV: Vector2 | number): Vector2;
}
export declare class GiantWorm {
    updateLoopId: number;
    length: number;
    killed: boolean;
    removed: boolean;
    segment_texture_indices: Array<number>;
    rootNode: HTMLElement | undefined;
    positions: Array<Vector2>;
    segments: Array<HTMLElement>;
    velocities: Array<Vector2>;
    rotationSpeeds: Array<number>;
    rotations: Array<number>;
    headVelocity: Vector2;
    opacity: number;
    textures: Array<string>;
    texture_sizes: Array<Vector2>;
    segment_center_offsets: Array<Vector2>;
    constructor(length: number, textures: Array<string>, texture_sizes: Array<Vector2>);
    GetHeadToMouseDirection(): Vector2;
    GetRootNode(): HTMLElement | undefined;
    isOutsidePageBoundaries(): boolean;
    Update(deltaTime: number): void;
    SimulateWorm(deltaTime: number): void;
    SetupBodyPartsSim(): void;
    SimulateBodyParts(deltaTime: number): void;
    Kill(respawn?: boolean): void;
    ApplyPositionToSegment(segmentIdx: number, position: Vector2): void;
}
export declare function CreateGiantWormNode(length: number): GiantWorm;
export declare function CreateDiggerNode(length: number): GiantWorm;
export declare function CreateDevourerNode(length: number): GiantWorm;
export declare function CreateBoneSerpentNode(length: number): GiantWorm;
//# sourceMappingURL=terraria_worm.d.ts.map