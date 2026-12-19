import { CreateBoneSerpentNode, CreateDevourerNode, CreateDiggerNode, CreateGiantWormNode, GiantWorm, wormRemoved } from "./terraria_worm"

let activeWorms : Array<GiantWorm> = []
ChangeWormCount()

function SpawnWorm() : GiantWorm {
    let worm : GiantWorm 
    let rand : number = Math.random() * 4

    if (rand < 1) {
        worm = CreateGiantWormNode(15 * Math.random() + 3)
    }
    else if (rand < 2) {
        worm = CreateDiggerNode(23 * Math.random() + 3)
    }
    else if (rand < 3) {
        worm = CreateBoneSerpentNode(30 * Math.random() + 3)
    }
    else {
        worm = CreateDevourerNode(30 * Math.random() + 3)
    }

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

window.addEventListener("wormRemoved", (e) => {
    let worm = SpawnWorm()
    setInterval(() => {worm.Update(1000/60)}, 1000/60)
})
