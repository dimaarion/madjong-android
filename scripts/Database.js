import AsyncStorage from '@react-native-async-storage/async-storage';

export default class Database {
    data = { score: 0, level: 1, music: 0.5, effect: 0.8, };

    constructor() {
        this.name = 'tet-ball-sea';
        // Метод init асинхронный, его стоит вызывать с await при старте приложения
    }

    async init() {
        try {
            const stored = await AsyncStorage.getItem(this.name);
            if (!stored) {
                await this.save(this.data);
                return this.data;
            }

            const parsed = JSON.parse(stored);

            if (!parsed || typeof parsed !== 'object') {
                await this.save(this.data);
                return this.data;
            }

            // Мёрджим дефолтные поля с сохранёнными (добавляет новые ключи)
            const merged = { ...this.data, ...parsed };
            await this.save(merged);
            return merged;
        } catch (e) {
            console.warn('Database: error loading data, resetting', e);
            await this.save(this.data);
            return this.data;
        }
    }

    async getAll() {
        try {
            const raw = await AsyncStorage.getItem(this.name);
            if (!raw) return null;
            return JSON.parse(raw);
        } catch {
            return null;
        }
    }

    async update(updates) {
        const current = (await this.getAll()) || this.data;
        const next = { ...current, ...updates };
        await this.save(next);
        return next;
    }

    async save(data) {
        try {
            await AsyncStorage.setItem(this.name, JSON.stringify(data));
        } catch (e) {
            console.error('Database: error saving data', e);
        }
    }

    async setLevel(level = 1) {
        return await this.update({ level });
    }

    async setScore(score = 0) {
        return await this.update({ score });
    }

    async setMusic(music = 0.5) {
        return await this.update({ music });
    }

    async setEffect(effect = 0.8) {
        return await this.update({ effect });
    }

    async remove() {
        try {
            await AsyncStorage.removeItem(this.name);
        } catch (e) {
            console.error('Database: error removing data', e);
        }
    }
}