import { CreateBoneSerpentNode, CreateDevourerNode, CreateDiggerNode, CreateGiantWormNode, GiantWorm, wormRemoved } from "./terraria_worm"

for (let i = 0; i < 50; i++) {
    let worm : GiantWorm = SpawnWorm()
    // setTimeout(() => {
    worm.updateLoopId = setInterval(
        () => {
            if (worm.removed) { clearInterval(worm.updateLoopId) }; 
            worm.Update(1000/60) 
        }, 
        1000/60)
    // } , i * 50)
}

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

window.addEventListener("wormRemoved", (e) => {
    let worm = SpawnWorm()
    setInterval(() => {worm.Update(1000/60)}, 1000/60)
})
// let worm2 : GiantWorm = CreateDiggerNode(30)
// document.getElementById("body")!.appendChild(worm2.GetRootNode())

// setTimeout(() => {setInterval(() => {worm2.Update(1000/60)}, 1000/60)}, 1000)   
 
// let worm3 : GiantWorm = CreateDevourerNode(30)
// document.getElementById("body")!.appendChild(worm3.GetRootNode())

// setTimeout(() => {setInterval(() => {worm3.Update(1000/60)}, 1000/60)}, 1500) 