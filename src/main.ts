import { CreateWormNode, GiantWorm, wormRemoved } from "./terraria_worm"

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

let activeWorms : Array<GiantWorm> = []
ChangeWormCount()

function SpawnWorm() : GiantWorm {
    let selectedWormNames : Array<string> = GetSelectedWorms()
    let rand : number = Math.floor(Math.random() * selectedWormNames.length)
    let worm : GiantWorm = CreateWormNode(Math.floor(30 * Math.random() + 3), selectedWormNames[rand]!)
 
    document.getElementById("worms-container")!.appendChild(worm.GetRootNode()!)

    return worm
}

function GetConfiguredWormCount() : number {
    let input : HTMLInputElement = document.getElementById("wormCount") as HTMLInputElement
    let newVal : number = input.valueAsNumber
    return newVal
}

export function ChangeWormCount() {
    let desiredCount : number = GetConfiguredWormCount()

    while (desiredCount > activeWorms.length) {
        let worm : GiantWorm = SpawnWorm()
        activeWorms.push(worm)
        worm.updateLoopId = setInterval(
        () => {
            if (worm.removed) { clearInterval(worm.updateLoopId) }; 
            worm.Update(1000/60) 
        }, 
        1000/60)
    }

    while (desiredCount < activeWorms.length) {
        let worm : GiantWorm = activeWorms.pop()!
        worm.Kill(false)
    }
}

// function CreateWormButton(wormName : string) {
//     let rootDiv : HTMLDivElement = document.createElement("div")
//     rootDiv.style.display = "flex"
//     rootDiv.style.flexDirection = "row"
//     rootDiv.style.flexWrap = "nowrap"
    
//     let checkBox : HTMLInputElement = document.createElement("input")
//     checkBox.name = wormName.replace(" ", "")
//     checkBox.id = checkBox.name
//     checkBox.type = "checkbox"
//     checkBox.checked = true
//     checkBox.style.marginLeft = "0px"
//     checkBox.className = "control-panel-sub-button"

//     let label : HTMLLabelElement = document.createElement("label")
//     label.htmlFor = checkBox.id
// }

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
    console.log(result)
    return result
}

window.addEventListener("wormRemoved", (e) => {
    ChangeWormCount()
})
