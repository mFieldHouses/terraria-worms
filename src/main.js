import { CreateWormNode, SetOnlyMoveOutsideScreen } from "./terraria_worm.js";
let wormWeights = new Map([
    ["Giant_Worm", 30],
    ["Digger", 30],
    ["Devourer", 30],
    ["World_Feeder", 15],
    ["Tomb_Crawler", 21],
    ["Dune_Splicer", 6],
    ["Bone_Serpent", 12],
    ["Eater_Of_Worlds", 2],
    ["The_Destroyer", 1],
]);
let wormMinLength = 3;
let wormMaxLength = 30;
UpdateWormLength();
let activeWorms = [];
ChangeWormCount();
function SpawnWorm() {
    let selectedWormNames = GetSelectedWorms();
    let rand = Math.floor(Math.random() * selectedWormNames.length);
    let worm = CreateWormNode(Math.floor(wormMinLength + (wormMaxLength - wormMinLength + 1) * Math.random()), selectedWormNames[rand]);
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
function GetSelectedWorms() {
    let result = [];
    let elements = document.getElementById("wormButtonList").getElementsByTagName("input");
    for (let idx = 0; idx < elements.length; idx++) {
        let element = elements.item(idx);
        if (element.checked) {
            for (let idx = 0; idx < wormWeights.get(element.id); idx++) {
                result.push(element.id);
            }
        }
    }
    return result;
}
export function UpdateWormLength() {
    wormMinLength = document.getElementById("wormLengthMin").valueAsNumber;
    wormMaxLength = document.getElementById("wormLengthMax").valueAsNumber;
    if (wormMaxLength < wormMinLength) {
        document.getElementById("wormLengthMax").value = wormMinLength.toString();
        UpdateWormLength();
    }
}
export function UpdateWormMovementMode(state) {
    console.log(state);
    SetOnlyMoveOutsideScreen(state);
}
window.addEventListener("wormRemoved", (e) => {
    ChangeWormCount();
});
//# sourceMappingURL=main.js.map