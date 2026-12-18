declare class Vector2 {
    X: number;
    Y: number;
    constructor(X: number, Y: number);
    Angle(to: Vector2): number;
    Length(): number;
    LengthTo(to: Vector2): number;
    Normalize(): Vector2;
    Add(to: Vector2): Vector2;
    Subtract(by: Vector2): Vector2;
    Multiply(withV: Vector2 | number): Vector2;
}
export declare class GiantWorm {
    length: number;
    segment_texture_indices: Array<number>;
    rootNode: Element;
    positions: Array<Vector2>;
    segments: Array<HTMLElement>;
    headVelocity: Vector2;
    textures: Array<string>;
    texture_sizes: Array<Vector2>;
    segment_center_offsets: Array<Vector2>;
    constructor(length: number);
    GetHeadToMouseDirection(): Vector2;
    GetRootNode(): Element;
    isOutsidePageBoundaries(): boolean;
    Update(deltaTime: number): void;
    ApplyPositionToSegment(segmentIdx: number, position: Vector2): void;
}
export declare function CreateGiantWormNode(length: number): GiantWorm;
export {};
//# sourceMappingURL=giant_worm.d.ts.map