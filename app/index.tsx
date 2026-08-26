import Svg from "react-native-svg";
import Carp from "@/components/stones/Carp";
import {useGameAudio} from "@/scripts/action";
import {useStore} from "@/scripts/store";
import {useEffect} from "react";
import {AppState} from "react-native";
import Database from "@/scripts/Database";
import Load from "@/components/ui/Load";
import Game from "@/components/Game";
const db = new Database();

export default function App(){
    const load = useStore((state)=>state.load)
    const music = useStore((state) => state.music);
    const pause = useStore((state) => state.pause);
    const currentLevel = useStore((state) => state.currentLevel);
    const start = useStore((state) => state.start);
    const hiddenDocument = useStore((state) => state.hiddenDocument);
    const { bgMusic } = useGameAudio();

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
        }
        loadStorage();
    }, []);

    useEffect(() => {
        if(pause || !hiddenDocument || !start){
            bgMusic.pause()
        }else {
            bgMusic.play()
        }
    }, [start, bgMusic, pause,hiddenDocument]);




    return <Svg width={"100%"} height={"100%"} viewBox="0 0 1080 1920" >
        {!load?<Load/>:<Game />}
    </Svg>
}