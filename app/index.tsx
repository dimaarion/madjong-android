import Svg, {
    Defs,
    FeBlend,
    FeColorMatrix,
    FeFlood,
    FeGaussianBlur,
    FeOffset,
    Filter,
    LinearGradient, Mask, Rect,
    Stop
} from "react-native-svg";
import {useStore} from "@/scripts/store";
import {useEffect} from "react";
import {AppState, StyleSheet, View} from "react-native";
import Database from "@/scripts/Database";
import Load from "@/components/ui/Load";
import Game from "@/components/Game";
import {useGameAudio} from "@/scripts/action";
const db = new Database();

export default function App(){
    const load = useStore((state)=>state.load)
    const pause = useStore((state) => state.pause);
    const start = useStore((state) => state.start);
    const hiddenDocument = useStore((state) => state.hiddenDocument);
    const {bgMusic} = useGameAudio();



    useEffect(() => {
        // Подписываемся на изменение состояния приложения
        const subscription = AppState.addEventListener('change', (nextAppState) => {
            if (!start) return;

            // 'active' — приложение открыто и в фокусе
            // 'background' / 'inactive' — приложение свернуто или свернуто шторкой
            if (nextAppState === 'active') {
                // Приложение вернулось на экран
                useStore.getState().setHiddenDocument(false); // или true, смотря какая у вас логика
            } else {
                // Приложение свернули или перешли в другое окно
                useStore.getState().setHiddenDocument(true);
            }
        });

        // Отписка при размонтировании
        return () => {
            subscription.remove();
        };
    }, [start]);

    useEffect(() => {
        async function loadStorage() {
            const data = await db.init();
            useStore.getState().setCurrentLevel(data.level)
            useStore.getState().setScore(data.score)
            useStore.getState().setMusic(data.music * 100)
            useStore.getState().setEffect(data.effect * 100)
        }
        loadStorage()

    }, []);

    useEffect(() => {
        if(pause || !hiddenDocument || !start){
            bgMusic.pause()
        }else {
            bgMusic.loop = true
            bgMusic.play()
        }
    }, [start, bgMusic, pause,hiddenDocument]);


    return<View style={styles.main}>
        <Svg width={"100%"} height={"100%"} viewBox="0 0 1080 1920" >
        <Defs>
            <LinearGradient id="gradient_title" gradientUnits="userSpaceOnUse" x1="65" y1="0" x2="65" y2="34">
                <Stop offset="0" stopColor="#FACEAF" />
                <Stop offset="1" stopColor="#B86227" />
            </LinearGradient>
            <Filter  x="-128" y="-32" width="130" height="34" id="filter_title_2">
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

            <Filter  x="-200" y="-50" width="400" height="100" id="filter_combo_1">
                <FeFlood floodOpacity="0" result="BackgroundImageFix_combo_1" />
                <FeBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix_combo_1" result="Shape_combo_2" />
                <FeGaussianBlur stdDeviation="2" />
            </Filter>

            <Mask id={"hand_mask"}>
                <Rect width="990" x={-10} y={0} height="210" fill="white" fillRule="nonzero" />
            </Mask>
            <Filter x={-50} y={-50} width={100} height={100} id="filter_hand_active" >
                <FeGaussianBlur stdDeviation="20" />
            </Filter>
            <Filter x={-100} y={-100} width={200} height={200} id="filter_btn_active_1">
                <FeGaussianBlur stdDeviation="20" />
            </Filter>
        </Defs>

        {!load?<Load/>:<Game />}
    </Svg>
    </View>


}

const styles = StyleSheet.create({
    main: {
        flex: 1,
        backgroundColor: 'black', // фон для игры
    },

});