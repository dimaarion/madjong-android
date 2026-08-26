import { create } from 'zustand'



export const useStore = create((set) => ({
    boardTiles: [{}],
    load:false,
    settingsOpen: false,
    pause:true,
    currentLevel:1,
    music:0,
    effect:0,
    start:false,
    hiddenDocument:true,
    setHiddenDocument:(el)=>set(()=>({hiddenDocument:el})),
    setStart:(el)=>set(()=>({start:el})),
    setPause:(el)=>set(()=>({pause:el})),
    setSettings:(el)=>set(()=>({localSettings:el})),
    setMusic:(el)=>set(()=>({music:el})),
    setEffect:(el)=>set(()=>({effect:el})),
    setCurrentLevel: (el)=>set(()=>({currentLevel:el})),
    setSettingsOpen: (el)=>set(()=>({settingsOpen:el})),
    setLoad: (el)=>set(()=>({load:el})),
    setBoardTiles: (arr)=>set(()=>({boardTiles:arr})),
}))