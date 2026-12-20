const desiredSegmentScale = 2.5;
const desiredSegmentDistance = 0.85;
const screenGrow = 300;
export const wormRemoved = new CustomEvent("wormRemoved");
export class Vector2 {
    X;
    Y;
    constructor(X, Y) {
        this.X = X;
        this.Y = Y;
    }
    static Random() {
        return new Vector2(Math.random() * 2 - 1, Math.random() * 2 - 1);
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
let mouseClicked = false;
export class GiantWorm {
    updateLoopId = 0;
    length = 5; // Length of this worm
    killed = false;
    removed = false;
    segment_texture_indices = []; // Texture index per segment
    rootNode;
    positions = []; // position of every segment
    segments = []; // Actual segment image nodes
    velocities = []; // only used for death animations
    rotationSpeeds = []; // only used for death animations
    rotations = []; // only used for death animations
    headVelocity;
    opacity = 1;
    textures = [
        "src/Giant_Worm/Giant_Worm_Head.png",
        "src/Giant_Worm/Giant_Worm_Body.png",
        "src/Giant_Worm/Giant_Worm_Tail.png"
    ];
    texture_sizes = [
        new Vector2(18, 24),
        new Vector2(14, 18),
        new Vector2(14, 22)
    ];
    segment_center_offsets = [];
    constructor(length, textures) {
        this.length = length;
        this.textures = textures;
        this.texture_sizes = [];
        this.segments = [];
        // generate texture sizes array
        for (let idx in textures) {
            let imgElement = document.createElement("img");
            imgElement.src = textures[idx];
            this.texture_sizes.push(new Vector2(imgElement.width, imgElement.height));
        }
        for (let i = 0; i < length; i++) {
            this.segment_texture_indices.push(1);
        }
        this.segment_texture_indices[0] = 0;
        this.segment_texture_indices[this.segment_texture_indices.length - 1] = 2;
        this.headVelocity = new Vector2(0, 0);
        this.rootNode = document.createElement("div");
        this.rootNode.style.visibility = "hidden";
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
            img.style.left = "0px";
            img.style.top = "0px";
            img.style.userSelect = "none";
            img.draggable = false;
            this.segments.push(img);
            this.positions.push(new Vector2(window.innerWidth * Math.random(), window.innerHeight * (1.5 + Math.random() * 0.8)));
        }
        // add elements in reverse order to make sure the head is the last to get added and thus always on top the other segments of this worm
        for (let i = length - 1; i >= 0; i--) {
            console.log(i);
            console.log(length);
            this.rootNode.appendChild(this.segments[i]);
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
        if (this.removed)
            return;
        // console.log(this.positions[0] ?? new Vector2(0, 0))
        if (this.killed) {
            this.SimulateBodyParts(deltaTime);
        }
        else {
            this.SimulateWorm(deltaTime);
        }
        this.rootNode.style.visibility = "visible";
    }
    SimulateWorm(deltaTime) {
        let dv;
        if (this.isOutsidePageBoundaries()) {
            let headToMouse = this.GetHeadToMouseDirection();
            headToMouse.Normalize();
            this.headVelocity = this.headVelocity.Add(headToMouse.Multiply(deltaTime * 0.003)).Multiply(1.0 - (deltaTime * 0.0001));
            dv = this.headVelocity.Multiply(deltaTime * 0.7);
        }
        else {
            this.headVelocity.Y += 0.000981 * deltaTime;
            dv = this.headVelocity.Multiply(deltaTime);
            dv = this.headVelocity.Multiply(deltaTime * 0.5);
        }
        // let dv = this.headVelocity.Multiply(deltaTime)
        // console.log(this.positions[0])
        this.ApplyPositionToSegment(0, this.positions[0].Add(dv));
        // if (this.GetHeadToMouseDirection().Length() < 20) {
        //     document.body.style.cursor = "none"
        // }
        this.segments[0].style.rotate = (this.headVelocity.Angle(new Vector2(0, -1)) * -1).toString() + "deg";
        // console.log(this.segments[0]!.style.rotate)
        for (let i = 1; i < this.segments.length; i++) {
            let desiredDistance = desiredSegmentDistance * this.texture_sizes[this.segment_texture_indices[i]].Y * desiredSegmentScale;
            if (this.positions[i].LengthTo(this.positions[i - 1]) > desiredDistance) {
                let dif = this.positions[i].Subtract(this.positions[i - 1]);
                dif = dif.Normalize();
                this.positions[i] = this.positions[i - 1].Add(dif.Multiply(desiredDistance));
                this.segments[i].style.rotate = (dif.Angle(new Vector2(0, -1)) * -1 + 180).toString() + "deg";
                // this.positions[i] = this.positions[i - 1]!
            }
            if (this.positions[i].LengthTo(mousePos) < 50 && mouseClicked) {
                this.Kill();
                break;
            }
            this.ApplyPositionToSegment(i, this.positions[i]);
        }
    }
    SetupBodyPartsSim() {
        for (let i = 0; i < this.length; i++) {
            this.velocities.push(Vector2.Random().Multiply(0.4));
            this.rotations.push(0);
            this.rotationSpeeds.push((Math.random() * 2 - 1));
        }
    }
    SimulateBodyParts(deltaTime) {
        for (let i = 0; i < this.length; i++) {
            this.velocities[i].Y += deltaTime * 0.000981 * 2;
            this.ApplyPositionToSegment(i, this.positions[i].Add(this.velocities[i].Multiply(deltaTime)));
            this.rotations[i] += this.rotationSpeeds[i] * deltaTime;
            this.segments[i].style.rotate = this.rotations[i].toString() + "deg";
            this.segments[i].style.opacity = this.opacity.toString();
        }
        this.opacity -= (deltaTime / 3) / 1000;
    }
    Kill(respawn = true) {
        setTimeout(() => {
            for (let i = 0; i < this.length; i++) {
                this.rootNode.removeChild(this.segments[i]);
            }
            this.GetRootNode().remove();
            // let garbage collection clean up memory
            this.segments = [];
            this.rootNode = undefined;
            this.removed = true;
            clearInterval(this.updateLoopId);
        }, 3000);
        if (respawn) {
            window.dispatchEvent(wormRemoved);
        }
        this.killed = true;
        this.SetupBodyPartsSim();
    }
    ApplyPositionToSegment(segmentIdx, position) {
        this.positions[segmentIdx] = position;
        // console.log(this.positions[segmentIdx])
        this.segments[segmentIdx].style.left = (position.X - this.segment_center_offsets[segmentIdx].X).toString() + "px";
        this.segments[segmentIdx].style.top = (position.Y - this.segment_center_offsets[segmentIdx].Y).toString() + "px";
    }
}
export function CreateWormNode(length, dirName) {
    let worm = new GiantWorm(length, [
        "src/" + dirName + "/Head.png",
        "src/" + dirName + "/Body.png",
        "src/" + dirName + "/Tail.png"
    ]);
    return worm;
}
// export function CreateGiantWormNode(length : number) : GiantWorm {
//     let worm = new GiantWorm(
//         length,
//         [
//             "src/Giant_Worm/Head.png",
//             "src/Giant_Worm/Body.png",
//             "src/Giant_Worm/Tail.png"
//         ],
//         [
//             new Vector2(18, 24),
//             new Vector2(14, 18),
//             new Vector2(14, 22)
//         ]
//     )
//     return worm
// }
// export function CreateDiggerNode(length : number) : GiantWorm {
//     let worm = new GiantWorm(
//         length,
//         [
//             "src/Digger/Head.png",
//             "src/Digger/Body.png",
//             "src/Digger/Tail.png"
//         ],
//         [
//             new Vector2(30, 34),
//             new Vector2(18, 28),
//             new Vector2(18, 36)
//         ]
//     )
//     return worm
// }
// export function CreateDevourerNode(length : number) : GiantWorm {
//     let worm = new GiantWorm(
//         length,
//         [
//             "src/Devourer/Head.png",
//             "src/Devourer/Body.png",
//             "src/Devourer/Tail.png"
//         ],
//         [
//             new Vector2(30, 36),
//             new Vector2(22, 26),
//             new Vector2(22, 32)
//         ]
//     )
//     return worm
// }
// export function CreateBoneSerpentNode(length : number) : GiantWorm {
//     let worm = new GiantWorm(
//         length,
//         [
//             "src/Bone_Serpent/Head.png",
//             "src/Bone_Serpent/Body.png",
//             "src/Bone_Serpent/Tail.png"
//         ],
//         [
//             new Vector2(42, 76),
//             new Vector2(42, 24),
//             new Vector2(22, 24)
//         ]
//     )
//     return worm
// }
// mousePos = document.mouse
onmousemove = (e) => {
    mousePos.X = e.pageX;
    mousePos.Y = e.pageY;
};
onmousedown = (e) => {
    if (e.button == 0) {
        mouseClicked = true;
    }
};
onmouseup = (e) => {
    if (e.button == 0) {
        mouseClicked = false;
    }
};
//# sourceMappingURL=terraria_worm.js.map