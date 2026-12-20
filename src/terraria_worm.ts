const desiredSegmentScale = 2.5
const desiredSegmentDistance : number = 0.85

const screenGrow = 300

let onlyMoveOutsideScreen : boolean = true

export function SetOnlyMoveOutsideScreen(state : boolean) {
    onlyMoveOutsideScreen = state
}

export const wormRemoved = new CustomEvent("wormRemoved")

export class Vector2 {
    X
    Y

    constructor(X : number, Y : number) {
        this.X = X
        this.Y = Y
    }

    static Random() : Vector2 {
        return new Vector2(Math.random() * 2 - 1, Math.random() * 2 - 1)
    }

    // Signed angle in degrees
    Angle(to: Vector2): number {
        let dot = this.X * to.X + this.Y * to.Y;
        let cross = this.X * to.Y - this.Y * to.X;

        return Math.atan2(cross, dot) * (180 / Math.PI);
    }

    Length() : number {
        return Math.sqrt(Math.pow(this.X, 2) + Math.pow(this.Y, 2))
    }

    LengthTo(to : Vector2) : number {
        let dif : Vector2 = to.Subtract(this)

        return dif.Length()
    }

    Normalize() : Vector2 {
        let length = this.Length()

        if (length <= 0.00001) return this

        this.X /= length
        this.Y /= length
        return new Vector2(this.X, this.Y)
    }

    Add(to : Vector2) : Vector2 {
        // console.log(to)
        return new Vector2(this.X + to.X, this.Y + to.Y)
    }

    Subtract(by : Vector2) : Vector2 {
        return new Vector2(this.X - by.X, this.Y - by.Y)
    }
    
    Multiply(withV : Vector2 | number) : Vector2 {
        if (typeof(withV) == "number") {
            return new Vector2(this.X * withV, this.Y * withV)
        }
        
        return new Vector2(this.X * withV.X, this.Y * withV.Y)
        
    }
}

let mousePos : Vector2 = new Vector2(window.innerWidth / 2, window.innerHeight / 2)
let mouseClicked : boolean = false

export class GiantWorm {
    static activeWorms : Array<GiantWorm> = []

    updateLoopId : number = 0

    length : number = 5 // Length of this worm

    killed : boolean = false
    removed : boolean = false

    segment_texture_indices : Array<number> = [] // Texture index per segment

    rootNode : HTMLElement | undefined

    positions : Array<Vector2> = [] // position of every segment
    segments : Array<HTMLElement> = [] // Actual segment image nodes
    velocities : Array<Vector2> = [] // only used for death animations
    rotationSpeeds : Array<number> = [] // only used for death animations
    rotations : Array<number> = [] // only used for death animations

    headVelocity : Vector2

    opacity : number = 1

    textures : Array<string> = [
        "src/Giant_Worm/Giant_Worm_Head.png",
        "src/Giant_Worm/Giant_Worm_Body.png",
        "src/Giant_Worm/Giant_Worm_Tail.png"
    ]

    texture_sizes : Array<Vector2> = [
        new Vector2(18, 24),
        new Vector2(14, 18),
        new Vector2(14, 22)
    ]

    texture_center_offsets : Array<Vector2> = []

    constructor(length : number, textures : Array<string>) {
        this.length = length

        this.textures = textures
        this.texture_sizes = []
        this.segments = []

        let imageSizesGenerated : boolean = false

        // generate texture sizes array
        for (let idx in textures) {
            let imgElement : HTMLImageElement = document.createElement("img")
            imgElement.src = textures[idx]!       
                
            imgElement.onload = (e) => {
                this.texture_sizes.push(new Vector2(imgElement.naturalWidth, imgElement.naturalHeight))

                let textureSize = new Vector2(imgElement.naturalWidth, imgElement.naturalHeight).Multiply(desiredSegmentScale)
                let segmentCenterOffset : Vector2 = new Vector2(textureSize.X / 2, textureSize.Y / 2)
                this.texture_center_offsets.push(segmentCenterOffset)
            }
        }
        
        for (let i : number = 0; i < this.length; i++) {
            this.segment_texture_indices.push(1)
        }

        this.segment_texture_indices[this.segment_texture_indices.length - 1] = 2
        this.segment_texture_indices[0] = 0

        this.headVelocity = new Vector2(0, 0)

        this.rootNode = document.createElement("div")
        this.rootNode.style.visibility = "hidden"

        // console.log(this.rootNode instanceof Node)

        for (let i : number = 0; i < this.length; i++) {
            let img = document.createElement("img")

            // let textureSize : Vector2 = this.texture_sizes[this.segment_texture_indices[i]!]!.Multiply(desiredSegmentScale)
            // let segmentCenterOffset : Vector2 = new Vector2(textureSize.X / 2, textureSize.Y / 2)
            // this.segment_center_offsets[i] = segmentCenterOffset

            img.src = this.textures[this.segment_texture_indices[i] ?? 0] ?? ""
            img.style.imageRendering = "pixelated"
            // img.style.height = `${textureSize.Y}px`
            // img.style.width = `${textureSize.X}px`
            img.style.position = "absolute"
            img.style.left = "0px"
            img.style.top = "0px"
            img.style.userSelect = "none"
            img.draggable = false
            this.segments.push(img)
            this.positions.push(new Vector2(window.innerWidth * Math.random(), window.innerHeight * (1.5 + Math.random() * 0.8)))
        }

        // add elements in reverse order to make sure the head is the last to get added and thus always on top the other segments of this worm
        for (let i : number = this.length - 1; i >= 0; i--) {
            this.rootNode.appendChild(this.segments[i]!)
        }

        GiantWorm.activeWorms.push(this)
    }

    GetHeadToMouseDirection() {
        // console.log(mousePos)
        return mousePos.Subtract(this.positions[0] ?? new Vector2(0, 0))
    }

    GetRootNode() {
        return this.rootNode
    }

    isOutsidePageBoundaries() {
        return this.positions[0]!.X < -screenGrow || this.positions[0]!.X > window.innerWidth + screenGrow || this.positions[0]!.Y > window.innerHeight + screenGrow
    }

    Update(deltaTime : number) {
        if (this.removed) return

        for (let i : number = 0; i < this.length; i++) {
            let segmentTextureIdx : number = this.segment_texture_indices[i]!

            if (this.texture_sizes[segmentTextureIdx]!.X != 0 && this.texture_sizes[segmentTextureIdx]!.Y != 0) {
                this.segments[i]!.style.height = `${this.texture_sizes[segmentTextureIdx]!.Y * desiredSegmentScale}px`
                this.segments[i]!.style.width = `${this.texture_sizes[segmentTextureIdx]!.X * desiredSegmentScale}px`
            }
        }
        
        // console.log(this.positions[0] ?? new Vector2(0, 0))
        if (this.killed) { this.SimulateBodyParts(deltaTime) }
        else { this.SimulateWorm(deltaTime) }
        
        this.rootNode!.style.visibility = "visible"
    }

    SimulateWorm(deltaTime : number) {
        let dv = new Vector2(0,0)

        if (this.isOutsidePageBoundaries() || !onlyMoveOutsideScreen) {
            let headToMouse : Vector2 = this.GetHeadToMouseDirection()
            headToMouse.Normalize()
            
            this.headVelocity = this.headVelocity.Add(headToMouse.Multiply(deltaTime * 0.003)).Multiply(1.0 - (deltaTime * 0.0001))
            dv = this.headVelocity.Multiply(deltaTime * 0.7)
            
        }
        else if (onlyMoveOutsideScreen) {
            this.headVelocity.Y += 0.000981 * deltaTime
            dv = this.headVelocity.Multiply(deltaTime)

            dv = this.headVelocity.Multiply(deltaTime * 0.5)
        }

        // let dv = this.headVelocity.Multiply(deltaTime)
        // console.log(this.positions[0])
        this.ApplyPositionToSegment(0, this.positions[0]!.Add(dv))

        // if (this.GetHeadToMouseDirection().Length() < 20) {
        //     document.body.style.cursor = "none"
        // }

        this.segments[0]!.style.rotate = (this.headVelocity.Angle(new Vector2(0, -1)) * -1).toString() + "deg"
        // console.log(this.segments[0]!.style.rotate)

        if (this.positions[0]!.LengthTo(mousePos) < 50 && mouseClicked) {
                this.Kill()
        }

        for (let i = 1; i < this.length; i++) {
            let desiredDistance = desiredSegmentDistance * this.texture_sizes[this.segment_texture_indices[i]!]!.Y * desiredSegmentScale

            if (this.positions[i]!.LengthTo(this.positions[i - 1]!) > desiredDistance) {
                let dif = this.positions[i]!.Subtract(this.positions[i - 1]!)
                dif = dif.Normalize()

                this.positions[i]! = this.positions[i - 1]!.Add(dif.Multiply(desiredDistance))
                
                this.segments[i]!.style.rotate = (dif.Angle(new Vector2(0, -1)) * -1 + 180).toString() + "deg"
                // this.positions[i] = this.positions[i - 1]!
            }

            if (this.positions[i]!.LengthTo(mousePos) < 50 && mouseClicked) {
                this.Kill()
                break
            }

            this.ApplyPositionToSegment(i, this.positions[i]!)
        }
    }

    SetupBodyPartsSim() {
        for (let i = 0; i < this.length; i++) {
            this.velocities.push(Vector2.Random().Multiply(0.4))
            this.rotations.push(0)
            this.rotationSpeeds.push((Math.random() * 2 - 1))
        }
    }

    SimulateBodyParts(deltaTime : number) {
        for (let i = 0; i < this.length; i++) {
            this.velocities[i]!.Y += deltaTime * 0.000981 * 2

            this.ApplyPositionToSegment(i, this.positions[i]!.Add(this.velocities[i]!.Multiply(deltaTime)))
            
            this.rotations[i]! += this.rotationSpeeds[i]! * deltaTime
            this.segments[i]!.style.rotate = this.rotations[i]!.toString() + "deg"
            
            this.segments[i]!.style.opacity = this.opacity.toString()
        }

        this.opacity -= (deltaTime / 3) / 1000
    }

    RemoveFromActiveWorms(worm : GiantWorm) {
        let newList : Array<GiantWorm> = []

        for (let i = 0; i < GiantWorm.activeWorms.length; i++) {
            if (GiantWorm.activeWorms[i] != worm) {
                newList.push(GiantWorm.activeWorms[i]!)
            }
        }

        GiantWorm.activeWorms = newList
    }

    Kill(respawn : boolean = true) {
        if (this.killed) {return}

        setTimeout(() => {
            for (let i = 0; i < this.length; i++) {
                this.rootNode!.removeChild(this.segments[i]!)
            }

            this.GetRootNode()!.remove()
            
            // let garbage collection clean up memory
            this.segments = []
            this.rootNode = undefined
            this.removed = true
            clearInterval(this.updateLoopId)

        }, 3000)

        if (respawn) {
            window.dispatchEvent(wormRemoved)
        }

        this.killed = true

        this.RemoveFromActiveWorms(this)

        this.SetupBodyPartsSim()
    }

    ApplyPositionToSegment(segmentIdx : number, position : Vector2) {
        this.positions[segmentIdx] = position

        // console.log(this.positions[segmentIdx])
        let segmentTextureIdx : number = this.segment_texture_indices[segmentIdx]!

        this.segments[segmentIdx]!.style.left = (position.X - this.texture_center_offsets[segmentTextureIdx]!.X).toString() + "px"
        this.segments[segmentIdx]!.style.top = (position.Y - this.texture_center_offsets[segmentTextureIdx]!.Y).toString() + "px"
    }
}

export function CreateWormNode(length : number, dirName : string) {
    let worm = new GiantWorm(
        length,
        [
            "src/" + dirName + "/Head.png",
            "src/" + dirName + "/Body.png",
            "src/" + dirName + "/Tail.png"
        ]
    )

    return worm
}

onmousemove = (e) => {
    mousePos.X = e.pageX
    mousePos.Y = e.pageY
}

onmousedown = (e) => {
    if (e.button == 0) {
        mouseClicked = true
    }
}

onmouseup = (e) => {
    if (e.button == 0) {
        mouseClicked = false
    }
}