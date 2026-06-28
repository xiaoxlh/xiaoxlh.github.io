/**
 * ============================================================
 *  ScoreCalc - 本地存储模块
 *  负责：保存和恢复用户输入的分数数据
 * ============================================================
 */

(function (global) {
    'use strict';

    const STORAGE_KEY = 'scorecalc.scores.v1';

    function isLocalStorageAvailable() {
        try {
            const testKey = '__scorecalc_test__';
            window.localStorage.setItem(testKey, '1');
            window.localStorage.removeItem(testKey);
            return true;
        } catch (e) {
            return false;
        }
    }

    function saveScores(scores) {
        if (!isLocalStorageAvailable()) return false;
        try {
            const data = {
                timestamp: Date.now(),
                scores: scores
            };
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            return true;
        } catch (e) {
            return false;
        }
    }

    function loadScores() {
        if (!isLocalStorageAvailable()) return null;
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            const data = JSON.parse(raw);
            if (!data || typeof data !== 'object') return null;
            return data.scores || null;
        } catch (e) {
            return null;
        }
    }

    function clearScores() {
        if (!isLocalStorageAvailable()) return false;
        try {
            window.localStorage.removeItem(STORAGE_KEY);
            return true;
        } catch (e) {
            return false;
        }
    }

    const Storage = {
        save: saveScores,
        load: loadScores,
        clear: clearScores,
        isAvailable: isLocalStorageAvailable
    };

    global.Storage = Storage;

})(window);
