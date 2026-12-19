import { CreateBoneSerpentNode, CreateDevourerNode, CreateDiggerNode, CreateGiantWormNode } from "./terraria_worm.js";
let activeWorms = [];
ChangeWormCount();
function SpawnWorm() {
    let worm;
    let rand = Math.random() * 4;
    if (rand < 1) {
        worm = CreateGiantWormNode(15 * Math.random() + 3);
    }
    else if (rand < 2) {
        worm = CreateDiggerNode(23 * Math.random() + 3);
    }
    else if (rand < 3) {
        worm = CreateBoneSerpentNode(30 * Math.random() + 3);
    }
    else {
        worm = CreateDevourerNode(30 * Math.random() + 3);
    }
    document.getElementById("worms-container").appendChild(worm.GetRootNode());
    return worm;
}
function GetConfiguredWormCount() {
    let input = document.getElementById("wormCount");
    let newVal = input.valueAsNumber;
    return newVal;
}
export function ChangeWormCount() {
    let desiredCount = GetConfiguredWormCount();
    while (desiredCount > activeWorms.length) {
        let worm = SpawnWorm();
        activeWorms.push(worm);
        worm.updateLoopId = setInterval(() => {
            if (worm.removed) {
                clearInterval(worm.updateLoopId);
            }
            ;
            worm.Update(1000 / 60);
        }, 1000 / 60);
    }
    while (desiredCount < activeWorms.length) {
        let worm = activeWorms.pop();
        worm.Kill(false);
    }
}
window.addEventListener("wormRemoved", (e) => {
    let worm = SpawnWorm();
    setInterval(() => { worm.Update(1000 / 60); }, 1000 / 60);
});
//# sourceMappingURL=main.js.map