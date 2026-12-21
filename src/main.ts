import { CreateWormNode, GiantWorm, SetOnlyMoveOutsideScreen, wormRemoved } from "./terraria_worm"

let wormWeights : Map<string, number> = new Map<string, number>(
    [
        ["Giant_Worm", 30],
        ["Digger", 30],
        ["Devourer", 30],
        ["World_Feeder", 15],
        ["Tomb_Crawler", 21],
        ["Dune_Splicer", 6],
        ["Bone_Serpent", 12],
        ["Eater_Of_Worlds", 2],
        ["The_Destroyer", 1],
    ]
)

let wormMinLength : number = 3
let wormMaxLength : number = 30

UpdateWormMovementMode()

UpdateWormLength()

UpdateWormCount()

function SpawnWorm() : GiantWorm {
    let selectedWormNames : Array<string> = GetSelectedWorms()
    let rand : number = Math.floor(Math.random() * selectedWormNames.length)
    let worm : GiantWorm = CreateWormNode(Math.floor(wormMinLength + (wormMaxLength - wormMinLength + 1) * Math.random()), selectedWormNames[rand]!)
 
    document.getElementById("worms-container")!.appendChild(worm.GetRootNode()!)

    return worm
}

function GetConfiguredWormCount() : number {
    let input : HTMLInputElement = document.getElementById("wormCount") as HTMLInputElement
    let newVal : number = input.valueAsNumber
    return newVal
}

export function UpdateWormCount() {
    let desiredCount : number = GetConfiguredWormCount()

    while (desiredCount > GiantWorm.activeWorms.length) {
        let worm : GiantWorm = SpawnWorm()
        worm.updateLoopId = setInterval(
        () => {
            if (worm.removed) { clearInterval(worm.updateLoopId) }; 
            worm.Update(1000/60) 
        }, 
        1000/60)
    }

    while (desiredCount < GiantWorm.activeWorms.length) {
        let worm : GiantWorm = GiantWorm.activeWorms[0]!
        worm.Kill(false)
    }
}

function GetSelectedWorms() : Array<string> {
    let result : Array<string> = []

    let elements : HTMLCollection = document.getElementById("wormButtonList")!.getElementsByTagName("input")
    for (let idx = 0; idx < elements.length; idx++) {
        let element : HTMLInputElement = elements.item(idx)! as HTMLInputElement
        if (element.checked) {
            for (let idx = 0; idx < wormWeights.get(element.id)!; idx++) {
                result.push(element.id)
            }
        }
    }

    return result
}

export function UpdateWormLength() {
    wormMinLength = (document.getElementById("wormLengthMin") as HTMLInputElement).valueAsNumber
    wormMaxLength = (document.getElementById("wormLengthMax") as HTMLInputElement).valueAsNumber

    if (wormMaxLength < wormMinLength) {
        (document.getElementById("wormLengthMax") as HTMLInputElement).value = wormMinLength.toString()
        UpdateWormLength()
    }
}

export function UpdateWormMovementMode() {
    SetOnlyMoveOutsideScreen((document.getElementById("wormsModeOutsideScreen")! as HTMLInputElement).checked)
}

export function KillAllWorms() {
    let input : HTMLInputElement = document.getElementById("wormCount") as HTMLInputElement
    let previousValue = input.value
    input.value = "0"
    UpdateWormCount()
    input.value = previousValue
    UpdateWormCount()
}

window.addEventListener("wormRemoved", (e) => {
    UpdateWormCount()
})

