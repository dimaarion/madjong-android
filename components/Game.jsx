import {
    Ellipse,
    G, Image,
    Rect,
    Text
} from "react-native-svg";
import {StyleSheet} from 'react-native';
import Dzy from "@/components/stones/Dzy";
import Dzan from "@/components/stones/Dzan";
import Di from "@/components/stones/Di";
import Cini from "@/components/stones/Cini";
import Fan from "@/components/stones/Fan";
import Huo from "@/components/stones/Huo";
import Duo from "@/components/stones/Duo";
import Cze from "@/components/stones/Cze";
import Diani from "@/components/stones/Diani";
import Pearl from "@/components/stones/Pearl";
import Pine from "@/components/stones/Pine";
import Phoenix from "@/components/stones/Phoenix";
import Jade from "@/components/stones/Jade";
import Dragon from "@/components/stones/Dragon";
import Peach from "@/components/stones/Peach";
import Insect from "@/components/stones/Insect";
import Tiger from "@/components/stones/Tiger";
import Unicorn from "@/components/stones/Unicorn";
import Peacock from "@/components/stones/Peacock";
import Duck from "@/components/stones/Duck";
import Frog from "@/components/stones/Frog";
import Carp from "@/components/stones/Carp";
import Lotus from "@/components/stones/Lotus";
import Water from "@/components/stones/Water";
import Turtle from "@/components/stones/Turtle";
import Mushroom from "@/components/stones/Mushroom";
import Willow from "@/components/stones/Willow";
import Centre from "@/components/stones/Centre";
import Beginning from "@/components/stones/Beginning";
import White from "@/components/stones/White";
import Chrysanthemum from "@/components/stones/Chrysanthemum";
import Orchid from "@/components/stones/Orchid";
import Plum from "@/components/stones/Plum";
import {useStore} from "@/scripts/store";
import {useEffect, useRef, useState} from "react";
import {
    gameEffectPlay,
    generateOrganicPyramid,
    getLevelDifficultyConfig,
    getTileNeighbors,
    isTileOpen, splitArray,
    TILE_TYPES, useGameEffectAudio
} from "@/scripts/action";
import {useSpring,animated} from "@react-spring/native";
import Victory, {
    Arrow,
    Btn,
    Hammer,
    HammerBtn,
    MahjongBonusIcon,
    RestartBtn,
    SettingsBtn,
    SettingsPage,
    SvgIcon
} from "@/components/Objects";
import {boardCrash, boardMove, btn, chpok, knocking, restart} from "@/scripts/audio";

const TileSvg = ({ typeId }) => {
    switch (typeId) {
        case 'dzy': return <Dzy />;
        case 'dzan': return <Dzan />;
        case 'di': return <Di />;
        case 'cini': return <Cini />;
        case 'fan': return <Fan />;
        case 'huo': return <Huo />;
        case 'duo': return <Duo />;
        case 'cze': return <Cze />;
        case 'diani': return <Diani />;
        case 'Pearl': return <Pearl />;
        case 'Pine': return <Pine />;
        case 'Phoenix': return <Phoenix />;
        case 'Jade': return <Jade />;
        case 'Dragon': return <Dragon />;
        case 'Peach': return <Peach />;
        case 'Insect': return <Insect />;
        case 'Tiger': return <Tiger />;
        case 'Unicorn': return <Unicorn />;
        case 'Peacock': return <Peacock />;
        case 'Duck': return <Duck />;
        case 'Frog': return <Frog />;
        case 'Carp': return <Carp />;
        case 'Lotus': return <Lotus />;
        case 'Water': return <Water />;
        case 'Turtle': return <Turtle />;
        case 'Mushroom': return <Mushroom />;
        case 'Willow': return <Willow />;
        case 'Centre': return <Centre />;
        case 'Beginning': return <Beginning />;
        case 'White': return <White />;
        case 'Chrysanthemum': return <Chrysanthemum />;
        case 'Orchid': return <Orchid />;
        case 'Plum': return <Plum />;
        default: return null;
    }
};

const shuffle = (array) => [...array].sort(() => Math.random() - 0.5);

export default function Game(){
    const boardTiles = useStore((state) => state.boardTiles);
    const settingsOpen = useStore((state) => state.settingsOpen);
    const currentLevel = useStore((state) => state.currentLevel);
    const [hand, setHand] = useState([]);
    const [selectedHandId, setSelectedHandId] = useState(null);
    const score = useStore((state) => state.score);
    const [combo, setCombo] = useState(1);
    const [lastMatchTime, setLastMatchTime] = useState(0);
    const [handId, setHandId] = useState(null);
    const [direct, setDirect] = useState(false);
    const [crash, setCrash] = useState(false);
    const [countDirect, setCountDirect] = useState(3);
    const [countCrash, setCountCrash] = useState(1);
    const stepLength = 1;

    const start = useStore((state) => state.start);

    // Рефы для контроля асинхронных операций
    const globalTileIdCounter = useRef(0);
    const activeTimeouts = useRef([]);

    const knockingEffect = useGameEffectAudio(knocking)
    const chpokEffect = useGameEffectAudio(chpok)
    const boardMoveEffect = useGameEffectAudio(boardMove)
    const boardCrashEffect = useGameEffectAudio(boardCrash)
    const btnEffect = useGameEffectAudio(btn)
    const restartEffect = useGameEffectAudio(restart)


    useEffect(() => {
        return () => {
            activeTimeouts.current.forEach(clearTimeout);
        };
    }, []);

    const startGame = () => {

        // Очищаем все незавершенные таймауты анимаций прошлой игры
        activeTimeouts.current.forEach(clearTimeout);
        activeTimeouts.current = [];

        const config = getLevelDifficultyConfig(currentLevel);
        const boardLayout = generateOrganicPyramid(config.baseSize, config.maxLayers, config.fillDensity);

        const UNIQUE_TYPES_COUNT = config.uniqueTypesCount;
        const selectedTypes = shuffle(TILE_TYPES).slice(0, UNIQUE_TYPES_COUNT);

        const board = boardLayout.map((pos, index) => {
            const type = selectedTypes[index % selectedTypes.length];
            return {
                // Используем реф счетчика, который НИКОГДА не сбрасывается в 0 во время сессии
                id: globalTileIdCounter.current++,
                typeId: type.id,
                ...pos
            };
        });

        // Глубокое копирование объектов
        let offBoardPool = board.filter((el) => el.typeId).map((el) => ({ ...el }));
        offBoardPool = shuffle(offBoardPool);

        useStore.getState().setBoardTiles(board);
        setHand(offBoardPool);
        setSelectedHandId(null);
        setHandId(null);
        setCombo(1);
        setLastMatchTime(Date.now());
        setCountDirect(config.shiftsLimit);
        setCountCrash(config.hammersLimit);
        setCrash(false);
        setDirect(false);
        gameEffectPlay(restartEffect)

    };

    const handleHandTileClick = (id) => {
        setSelectedHandId(id === selectedHandId ? null : id);
        setCrash(false);
        setDirect(false);

    };

    const handleBoardTileClick = (boardTile) => {
        // === ЛОГИКА МОЛОТКА (CRASH) ===
        if (crash && isTileOpen(boardTile, boardTiles) && selectedHandId === null && countCrash > 0) {
            setHandId(boardTile.id);
            setCountCrash(prev => prev - 1);
            gameEffectPlay(boardCrashEffect)
            setCrash(false)

            const timeOut = setTimeout(() => {
                const currentTiles = useStore.getState().boardTiles;
                // Защита: Проверяем, существует ли плитка с таким ID на текущем игровом поле
                if (!currentTiles.some(t => t.id === boardTile.id)) return;

                const newBoard = currentTiles.filter(t => t.id !== boardTile.id);
                useStore.getState().setBoardTiles(newBoard);
            }, 500);

            activeTimeouts.current.push(timeOut);
            return;
        }
        if(!isTileOpen(boardTile, boardTiles)){
            gameEffectPlay(chpokEffect)
        }
        // === ЛОГИКА ОБЫЧНОГО КЛИКА (МАТЧ С РУКОЙ) ===
        if (!isTileOpen(boardTile, boardTiles) || selectedHandId === null) return;

        const handTile = hand.find(t => t.id === selectedHandId);
        if (!handTile) return;

        if (handTile.typeId === boardTile.typeId) {
            const currentTime = Date.now();
            const timePassed = (currentTime - lastMatchTime) / 1000;

            const newCombo = timePassed < 5 ? Math.min(combo + 1, 5) : 1;
            const basePoints = (boardTile.z + 1) * 10;
            const pointsGained = basePoints * newCombo;

            setHandId(boardTile.id);
            gameEffectPlay(knockingEffect)
            const timeOut = setTimeout(() => {
                const currentTiles = useStore.getState().boardTiles;
                // Защита: Если за время анимации игру перезапустили — выходим
                if (!currentTiles.some(t => t.id === boardTile.id)) return;
                const newBoard = currentTiles.filter(t => t.id !== boardTile.id);
                useStore.getState().setBoardTiles(newBoard);
                setHand(prevHand => prevHand.filter(t => t.id !== handTile.id));
                setSelectedHandId(null);
                useStore.getState().setScoreCount(pointsGained)
                setCombo(newCombo);
                setLastMatchTime(currentTime);
            }, 500);

            activeTimeouts.current.push(timeOut);
        } else {
            setSelectedHandId(null);
            setCombo(1);
            gameEffectPlay(chpokEffect)
        }
    };

    const crashClick = () => {
        setSelectedHandId(null);
        setCombo(1);
        setCrash(!crash);
        setDirect(false);
        gameEffectPlay(btnEffect)

    };

    const directClick = () => {
        setDirect(!direct);
        setCrash(false);
        setSelectedHandId(null);
        setCombo(1);
        gameEffectPlay(btnEffect)

    };

    const [styleCombo] = useSpring(()=>({
        from: {rx:0},
        to: [{rx:80},{rx:(combo * 30)}],
        loop: false,
        config: { friction:20, tension: 500 },
        onChange:()=>{

        }
    }),[combo])

    const AnimatedEllipse = animated(Ellipse)

    if(!start){
        return <G>
            <Rect width={1080} height={1920} fill={"#008047"}/>
            <G transform={'translate(80 500)'}>
                <SvgIcon/>
                <G onPressIn={()=>{
                    startGame()
                    useStore.getState().setStart(true)
                    useStore.getState().setPause(false)

                }} transform={'translate(265 370)'}>
                    <Btn/>
                </G>

            </G>
        </G>
    }else {
        return <G>
      <Image href={require("../assets/images/bg-game-p.png")}/>
            <Rect x={0} y={0} width={1080} height={150} opacity={0.9} fill={"black"}/>
            <Rect x={0} y={150} width={1080} height={3}  fill={"#73583F"}/>
            <G>
                <Text x={20} y={50}  fontSize={50} fill={"url(#gradient_title)"} >{"Маджонг - домино"}</Text>
                <Text x={20} y={130} transform={`translate(0 0)`} width={"auto"} height={"auto"} fontSize={50} fill={"url(#gradient_title)"} >Ваш счет: {score}</Text>
                <Text x={840} y={50} transform={`translate(${-currentLevel.toString().length * 32} 0)`} width={"auto"} height={"auto"} fontSize={50} fill={"url(#gradient_title)"} > {"Уровень " + currentLevel}</Text>
                <G transform={`translate(${840} ${120})`}>
                    <G fontSize={45} fill={"url(#gradient_title)"} >
                        <Text> {"Комбо: x " + combo}</Text>
                    </G>
                </G>
            </G>
            <G transform={`translate(${-170} ${-10}) scale(1)`}>
                <G transform={`translate(${190} ${190})`}>
                    {boardTiles.map((tile)=>{
                        const isOpen = isTileOpen(tile, boardTiles);
                        const canBeTarget = isOpen && selectedHandId !== null;
                        return <G transform={`translate(${tile.x * 150} ${tile.y * 210 - tile.z})`}  key={tile.id + "board"}>
                            <G style={{
                                transition: '.5s'
                            }} onPressIn={() => handleBoardTileClick(tile)}>
                                <Rect rx={20} x={3} y={3} width={150} height={210} fill={"#000"} opacity={0.5} />
                                <TileSvg typeId={tile.typeId} />

                                {direct && !getTileNeighbors(tile, boardTiles).bottom && isOpen && selectedHandId === null && countDirect > 0 && <G  transform={`translate(20 55)`}>
                                   <G onPressIn={(e) => {
                                       e.stopPropagation();
                                       if (direct && !getTileNeighbors(tile, boardTiles).bottom && isOpen && selectedHandId === null && countDirect > 0) {
                                           setCountDirect(prev => prev - 1);
                                           const d = boardTiles.map(el => el.id === tile.id ? { ...el, y: el.y + stepLength } : el);
                                           useStore.getState().setBoardTiles(d);
                                           gameEffectPlay(boardMoveEffect)
                                       }
                                   }}>
                                       <Arrow x={5} y={50} angle={90}/>
                                       <Rect  opacity={0} x={-20} y={110} width={150} height={80} fill={"#000"}/>

                                   </G>

                                </G>}
                                {direct && !getTileNeighbors(tile, boardTiles).right && isOpen && selectedHandId === null && countDirect > 0 && <G  transform={`rotate(-90 50 30) translate(29 15)`}>
                                   <G onPressIn={(e) => {
                                       e.stopPropagation();
                                       if (direct && !getTileNeighbors(tile, boardTiles).right && isOpen && selectedHandId === null && countDirect > 0) {
                                           setCountDirect(prev => prev - 1);
                                           const d = boardTiles.map(el => el.id === tile.id ? { ...el, x: el.x + stepLength } : el);
                                           useStore.getState().setBoardTiles(d);
                                           gameEffectPlay(boardMoveEffect)

                                       }
                                   }}>
                                       <Arrow x={-100} y={20} angle={90}/>
                                       <Rect opacity={0} x={-145} y={60} width={180} height={80} fill={"#000"} />
                                   </G>

                                </G>}
                                {direct && !getTileNeighbors(tile, boardTiles).left && isOpen && selectedHandId === null && countDirect > 0 && <G  transform={`rotate(90 50 30) translate(50 55)`}>
                                   <G onPressIn={(e) => {
                                       e.stopPropagation();
                                       if (direct && !getTileNeighbors(tile, boardTiles).left && isOpen && selectedHandId === null && countDirect > 0) {
                                           setCountDirect(prev => prev - 1);
                                           const d = boardTiles.map(el => el.id === tile.id ? { ...el, x: el.x - stepLength } : el);
                                           useStore.getState().setBoardTiles(d);
                                           gameEffectPlay(boardMoveEffect)
                                       }
                                   }}>
                                       <Arrow x={28} y={-65} angle={90}/>
                                       <Rect opacity={0} x={-18} y={-20} width={180} height={80} fill={"#000"} />
                                   </G>

                                </G>}
                                {direct && !getTileNeighbors(tile, boardTiles).top && isOpen && selectedHandId === null && countDirect > 0 && <G  transform={`rotate(-180 50 30) translate(60 35)`}>
                                   <G onPressIn={(e) => {
                                       e.stopPropagation();
                                       if (direct && !getTileNeighbors(tile, boardTiles).top && isOpen && selectedHandId === null && countDirect > 0) {
                                           setCountDirect(prev => prev - 1);
                                           const d = boardTiles.map(el => el.id === tile.id ? { ...el, y: el.y - stepLength } : el);
                                           useStore.getState().setBoardTiles(d);
                                           gameEffectPlay(boardMoveEffect)
                                       }
                                   }} >
                                       <Arrow x={-80} y={-70} angle={90}/>
                                       <Rect opacity={0} x={-110} y={0} width={180} height={80} fill={"#000"} />
                                   </G>

                                </G>}
                                {crash && isTileOpen(tile, boardTiles) && selectedHandId === null && countCrash > 0  && (<G>
                                    <G>
                                        <Hammer />
                                    </G>

                                </G>)}
                            </G>

                        </G>

                    })}
                </G>

            </G>
            <G transform={`translate(${40} ${1350})`} >
                <G mask={`url(#hand_mask)`} transform={`translate(0 ${0})`}>
                    <Rect x={0} y={2} rx={5}  width={990} height={300} fill={"#1C1B1B"} />
                    <G transform={`translate(13 ${-160})`}>
                        {splitArray(hand, hand.length / 8).map((el, j)=>el.map((tile, i)=> {
                            const isSelected = tile.id === selectedHandId;
                            return <G onPressIn={() => handleHandTileClick(tile.id)}
                                      transform={`translate(${i * 162} ${160})`}
                                      key={tile.id + "hand"}>
                                <TileSvg typeId={tile.typeId}/>
                                {isSelected?<G filter={"url(#filter_hand_active)"}>
                                    <Rect fillRule={"evenodd"} x={0} y={0} width={145} rx={20} height={205}
                                          strokeWidth={10} stroke={"red"} fill={"none"}/>
                                </G>:""}
                               </G>
                        }))}
                    </G>

                </G>
                <G transform={`translate(9 0)`}>
                    <G onPressIn={directClick}>
                        <MahjongBonusIcon active={direct}  x={-40} y={280} count={countDirect} />
                    </G>
                    <G onPressIn={crashClick}>
                        <HammerBtn x={225} y={280} active={crash} count={countCrash} />
                    </G>
                    <G onPressIn={startGame}>
                        <RestartBtn  x={495} y={280} active={false} />
                    </G>
                    <G onPressIn={(e) => {
                        e.stopPropagation();
                        useStore.getState().setSettingsOpen(true)
                        useStore.getState().setPause(true)
                    }}>
                        <SettingsBtn x={800} y={280}/>

                    </G>
                </G>
            </G>
            {boardTiles.length === 0 && start?<G transform={`scale(1.65) translate(-220 -100)`}>
                    <Victory
                        combo={combo}
                        startGame={startGame}
                       />
                </G>:""}
            {settingsOpen?<SettingsPage />:""}
        </G>
    }


}

const styles = StyleSheet.create({
    handItem: {
        filter: 'url(#filter_100)',
    },

});