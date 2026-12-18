const desiredSegmentScale = 2.5;
const desiredSegmentDistance = 0.9;
const screenGrow = 300;
const segmentTextureWidth = 14;
const segmentTextureHeight = 18;
class Vector2 {
    X;
    Y;
    constructor(X, Y) {
        this.X = X;
        this.Y = Y;
    }
    // Signed angle in degrees
    Angle(to) {
        let dot = this.X * to.X + this.Y * to.Y;
        let cross = this.X * to.Y - this.Y * to.X;
        return Math.atan2(cross, dot) * (180 / Math.PI);
    }
    Length() {
        return Math.sqrt(Math.pow(this.X, 2) + Math.pow(this.Y, 2));
    }
    LengthTo(to) {
        let dif = to.Subtract(this);
        return dif.Length();
    }
    Normalize() {
        let length = this.Length();
        if (length <= 0.00001)
            return this;
        this.X /= length;
        this.Y /= length;
        return new Vector2(this.X, this.Y);
    }
    Add(to) {
        // console.log(to)
        return new Vector2(this.X + to.X, this.Y + to.Y);
    }
    Subtract(by) {
        return new Vector2(this.X - by.X, this.Y - by.Y);
    }
    Multiply(withV) {
        if (typeof (withV) == "number") {
            return new Vector2(this.X * withV, this.Y * withV);
        }
        return new Vector2(this.X * withV.X, this.Y * withV.Y);
    }
}
let mousePos = new Vector2(0, 0);
export class GiantWorm {
    length = 5; // Length of this worm
    segment_texture_indices = []; // Texture index per segment
    rootNode;
    positions = []; // position of every segment
    segments = []; // Actual segment image nodes
    headVelocity;
    textures = [
        "src/Giant_Worm/Giant_Worm_Head.webp",
        "src/Giant_Worm/Giant_Worm_Body.webp",
        "src/Giant_Worm/Giant_Worm_Tail.webp"
    ];
    texture_sizes = [
        new Vector2(18, 24),
        new Vector2(14, 18),
        new Vector2(14, 22)
    ];
    segment_center_offsets = [];
    constructor(length) {
        this.length = length;
        for (let i = 0; i < length; i++) {
            this.segment_texture_indices.push(1);
        }
        this.segment_texture_indices[0] = 0;
        this.segment_texture_indices[this.segment_texture_indices.length - 1] = 2;
        this.headVelocity = new Vector2(0, 0);
        this.rootNode = document.createElement("div");
        // console.log(this.rootNode instanceof Node)
        for (let i = 0; i < length; i++) {
            let img = document.createElement("img");
            let textureSize = this.texture_sizes[this.segment_texture_indices[i]].Multiply(desiredSegmentScale);
            let segmentCenterOffset = new Vector2(textureSize.X / 2, textureSize.Y / 2);
            this.segment_center_offsets[i] = segmentCenterOffset;
            img.src = this.textures[this.segment_texture_indices[i] ?? 0] ?? "";
            img.style.imageRendering = "pixelated";
            img.style.height = `${textureSize.Y}px`;
            img.style.width = `${textureSize.X}px`;
            img.style.position = "absolute";
            img.style.left = "50vh";
            img.style.top = "50vw";
            this.segments.push(img);
            this.positions.push(new Vector2(100, 0));
            this.rootNode.appendChild(img);
        }
    }
    GetHeadToMouseDirection() {
        // console.log(mousePos)
        return mousePos.Subtract(this.positions[0] ?? new Vector2(0, 0));
    }
    GetRootNode() {
        return this.rootNode;
    }
    isOutsidePageBoundaries() {
        return this.positions[0].X < -screenGrow || this.positions[0].X > window.innerWidth + screenGrow || this.positions[0].Y > window.innerHeight + screenGrow;
    }
    Update(deltaTime) {
        // console.log(this.positions[0] ?? new Vector2(0, 0))
        let dv;
        if (this.isOutsidePageBoundaries()) {
            let headToMouse = this.GetHeadToMouseDirection();
            headToMouse.Normalize();
            this.headVelocity = this.headVelocity.Add(headToMouse.Multiply(deltaTime * 0.001));
            dv = this.headVelocity.Multiply(deltaTime * 0.7);
        }
        else {
            this.headVelocity.Y += 0.000981 * deltaTime;
            dv = this.headVelocity.Multiply(deltaTime);
            // dv = this.headVelocity.Multiply(deltaTime * 0.5)
        }
        // let dv = this.headVelocity.Multiply(deltaTime)
        // console.log(this.positions[0])
        this.ApplyPositionToSegment(0, this.positions[0].Add(dv));
        this.segments[0].style.rotate = (this.headVelocity.Angle(new Vector2(0, -1)) * -1).toString() + "deg";
        console.log(this.segments[0].style.rotate);
        for (let i = 1; i < this.segments.length; i++) {
            let desiredDistance = desiredSegmentDistance * this.texture_sizes[this.segment_texture_indices[i]].Y * desiredSegmentScale;
            if (this.positions[i].LengthTo(this.positions[i - 1]) > desiredDistance) {
                let dif = this.positions[i].Subtract(this.positions[i - 1]);
                dif = dif.Normalize();
                this.positions[i] = this.positions[i - 1].Add(dif.Multiply(desiredDistance));
                this.segments[i].style.rotate = (dif.Angle(new Vector2(0, -1)) * -1 + 180).toString() + "deg";
                // this.positions[i] = this.positions[i - 1]!
            }
            this.ApplyPositionToSegment(i, this.positions[i]);
        }
    }
    ApplyPositionToSegment(segmentIdx, position) {
        this.positions[segmentIdx] = position;
        // console.log(this.positions[segmentIdx])
        this.segments[segmentIdx].style.left = (position.X - this.segment_center_offsets[segmentIdx].X).toString() + "px";
        this.segments[segmentIdx].style.top = (position.Y - this.segment_center_offsets[segmentIdx].Y).toString() + "px";
    }
}
export function CreateGiantWormNode(length) {
    let worm = new GiantWorm(length);
    return worm;
}
onmousemove = (e) => {
    mousePos.X = e.pageX;
    mousePos.Y = e.pageY;
};
//# sourceMappingURL=giant_worm.js.map