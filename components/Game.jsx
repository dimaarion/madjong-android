import {
    Defs, Ellipse, FeBlend,
    FeColorMatrix, FeComposite,
    FeFlood,
    FeGaussianBlur, FeMorphology,
    FeOffset,
    Filter,
    G, Image,
    LinearGradient, Mask,
    Rect,
    Stop,
    Text
} from "react-native-svg";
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
    generateOrganicPyramid,
    getLevelDifficultyConfig,
    getTileNeighbors,
    isTileOpen, splitArray,
    TILE_TYPES
} from "@/scripts/action";
import {useSpring,animated} from "@react-spring/native";
import {Arrow, Btn, Hammer, HammerBtn, MahjongBonusIcon, SvgIcon} from "@/components/Objects";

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
    const setCurrentLevel = useStore((state) => state.setCurrentLevel);
    const [hand, setHand] = useState([]);
    const [selectedHandId, setSelectedHandId] = useState(null);
    const [score, setScore] = useState(0);
    const [combo, setCombo] = useState(1);
    const [lastMatchTime, setLastMatchTime] = useState(0);
    const [handId, setHandId] = useState(null);
    const [direct, setDirect] = useState(false);
    const [crash, setCrash] = useState(false);
    const [countDirect, setCountDirect] = useState(3);
    const [countCrash, setCountCrash] = useState(1);
    const stepLength = 1;
    const effect = useStore((state) => state.effect);
    const setPause = useStore((state) => state.setPause);
    const start = useStore((state) => state.start);
    const pause = useStore((state) => state.pause);
    const setStart = useStore((state) => state.setStart);
    // Рефы для контроля асинхронных операций
    const globalTileIdCounter = useRef(0);
    const activeTimeouts = useRef([]);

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
        setScore(0);
        setCombo(1);
        setLastMatchTime(Date.now());
        setCountDirect(config.shiftsLimit);
        setCountCrash(config.hammersLimit);
        setCrash(false);
        setDirect(false);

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

            const timeOut = setTimeout(() => {
                const currentTiles = useStore.getState().boardTiles;
                // Защита: Если за время анимации игру перезапустили — выходим
                if (!currentTiles.some(t => t.id === boardTile.id)) return;

                const newBoard = currentTiles.filter(t => t.id !== boardTile.id);
                useStore.getState().setBoardTiles(newBoard);

                setHand(prevHand => prevHand.filter(t => t.id !== handTile.id));
                setSelectedHandId(null);
                setScore(prev => prev + pointsGained);
                setCombo(newCombo);
                setLastMatchTime(currentTime);
            }, 500);

            activeTimeouts.current.push(timeOut);
        } else {
            setSelectedHandId(null);
            setCombo(1);
        }
    };

    const crashClick = () => {
        setSelectedHandId(null);
        setCombo(1);
        setCrash(!crash);
        setDirect(false);

    };

    const directClick = () => {
        setDirect(!direct);
        setCrash(false);
        setSelectedHandId(null);
        setCombo(1);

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
            <Rect width={"100%"} height={"100%"} fill={"#008047"}/>
            <G transform={'translate(80 500)'}>
                <SvgIcon/>
                <G onPressIn={()=>{
                    startGame()
                    useStore.getState().setStart(true)
                }} transform={'translate(265 370)'}>
                    <Btn/>
                </G>

            </G>
        </G>
    }else {
        return <G>
<Defs>
    <LinearGradient id="gradient_title" gradientUnits="userSpaceOnUse" x1="65" y1="0" x2="65" y2="34">
        <Stop offset="0" stopColor="#FACEAF" />
        <Stop offset="1" stopColor="#B86227" />
    </LinearGradient>
    <Filter colorInterpolationFilters="sRGB" x="-128" y="-32" width="130" height="34" id="filter_title_2">
        <FeFlood floodOpacity="0" result="BackgroundImageFix_1" />
        <FeColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" in="SourceAlpha" />
        <FeOffset dx="0" dy="4" />
        <FeGaussianBlur stdDeviation="2" />
        <FeColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.251 0" />
        <FeBlend mode="normal" in2="BackgroundImageFix_1" result="Shadow_title_2" />
        <FeBlend mode="normal" in="SourceGraphic" in2="Shadow_title_2" result="Shape_title_3" />
    </Filter>
    <LinearGradient id={"card-gradient-1"} x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#fffff0" />
        <Stop offset="100%" stopColor="#eaddbd" />
    </LinearGradient>
    {/*<Filter colorInterpolationFilters="sRGB" x="-275.703" y="-59" width="277.703" height="61" id="filter_settings_1">
        <FeFlood floodOpacity="0" result="BackgroundImageFix_settings_1" />
        <FeColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" in="SourceAlpha" result="HardAlpha_settings_3" />
        <FeMorphology radius="1" operator="erode" in="SourceAlpha" />
        <FeOffset dx="0" dy="0" />
        <FeGaussianBlur stdDeviation="5" />
        <FeComposite operator="arithmetic" k2="-1" k3="1" in2="HardAlpha_settings_3" />
        <FeColorMatrix type="matrix" values="0 0 0 0 0.227 0 0 0 0 0.78 0 0 0 0 0.141 0 0 0 1 0" />
        <FeBlend mode="normal"  result="InnerShadow" />
    </Filter>*/}
    <Filter colorInterpolationFilters="sRGB" x="-200" y="-50" width="400" height="100" id="filter_combo_1">
        <FeFlood floodOpacity="0" result="BackgroundImageFix_combo_1" />
        <FeBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix_combo_1" result="Shape_combo_2" />
        <FeGaussianBlur stdDeviation="2" />
    </Filter>
    <Mask id={"hand_mask"}>
        <Rect width="990" x={-10} y={0} height="210" fill="white" fillRule="nonzero" />
    </Mask>
</Defs>
      <Image href={require("../assets/images/bg-game-p.png")}/>
            <Rect x={0} y={0} width={"100%"} height={150} opacity={0.9} fill={"black"}/>
            <Rect x={0} y={150} width={"100%"} height={3}  fill={"#73583F"}/>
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
                            <G  style={{
                                transition: '.5s',
                                ...(handId === tile.id ? {opacity:0} : {opacity:1})
                            }} onPressIn={() => handleBoardTileClick(tile)}>
                                <TileSvg typeId={tile.typeId} />

                                {direct && !getTileNeighbors(tile, boardTiles).bottom && isOpen && selectedHandId === null && countDirect > 0 && <G  transform={`translate(20 55)`}>
                                    <Arrow/>
                                    <Rect onPressIn={(e) => {
                                        e.stopPropagation();
                                        if (direct && !getTileNeighbors(tile, boardTiles).bottom && isOpen && selectedHandId === null && countDirect > 0) {
                                            setCountDirect(prev => prev - 1);
                                            const d = boardTiles.map(el => el.id === tile.id ? { ...el, y: el.y + stepLength } : el);
                                            useStore.getState().setBoardTiles(d);

                                        }
                                    }}  opacity={0} x={-20} y={0} width={"100%"} height={"30"}/>
                                </G>}
                                {direct && !getTileNeighbors(tile, boardTiles).right && isOpen && selectedHandId === null && countDirect > 0 && <G  transform={`rotate(-90 50 30) translate(29 15)`}>
                                    <Arrow/>
                                    <Rect onPressIn={(e) => {
                                        e.stopPropagation();
                                        if (direct && !getTileNeighbors(tile, boardTiles).right && isOpen && selectedHandId === null && countDirect > 0) {
                                            setCountDirect(prev => prev - 1);
                                            const d = boardTiles.map(el => el.id === tile.id ? { ...el, x: el.x + stepLength } : el);
                                            useStore.getState().setBoardTiles(d);

                                        }
                                    }} opacity={0} x={-15} y={0} width={"55"} height={"30"} />
                                </G>}
                                {direct && !getTileNeighbors(tile, boardTiles).left && isOpen && selectedHandId === null && countDirect > 0 && <G  transform={`rotate(90 50 30) translate(50 55)`}>
                                    <Arrow/>
                                    <Rect onPressIn={(e) => {
                                        e.stopPropagation();
                                        if (direct && !getTileNeighbors(tile, boardTiles).left && isOpen && selectedHandId === null && countDirect > 0) {
                                            setCountDirect(prev => prev - 1);
                                            const d = boardTiles.map(el => el.id === tile.id ? { ...el, x: el.x - stepLength } : el);
                                            useStore.getState().setBoardTiles(d);

                                        }
                                    }} opacity={0} x={-15} y={0} width={"55"} height={"30"} />
                                </G>}
                                {direct && !getTileNeighbors(tile, boardTiles).top && isOpen && selectedHandId === null && countDirect > 0 && <G  transform={`rotate(-180 50 30) translate(60 35)`}>
                                    <Arrow/>
                                    <Rect onPressIn={(e) => {
                                        e.stopPropagation();
                                        if (direct && !getTileNeighbors(tile, boardTiles).top && isOpen && selectedHandId === null && countDirect > 0) {
                                            setCountDirect(prev => prev - 1);
                                            const d = boardTiles.map(el => el.id === tile.id ? { ...el, y: el.y - stepLength } : el);
                                            useStore.getState().setBoardTiles(d);

                                        }
                                    }} opacity={0} x={-18} y={0} width={"55"} height={"30"} />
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
                                      transform={`translate(${i * 160 + 5} ${160})`}
                                      key={tile.id + "hand"}>
                                <TileSvg typeId={tile.typeId}/>
                            </G>
                        }))}
                    </G>

                </G>
                <G transform={`translate(9 0)`}>
                    <G onPressIn={directClick}>
                        <MahjongBonusIcon active={direct} width={200} x={0} y={280} count={countDirect} />
                    </G>
                    <G onPressIn={crashClick}>
                        <HammerBtn width={200} x={280} y={280} active={crash} count={countCrash} />
                    </G>
                </G>
            </G>
        </G>
    }


}