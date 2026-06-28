/**
 * ============================================================
 *  ScoreCalc - 分数计算模块
 *  负责：输入校验、分数折算、总分计算（四舍五入）
 * ============================================================
 */

(function (global) {
    'use strict';

    function parseScore(value) {
        if (value === '' || value === null || value === undefined) {
            return 0;
        }
        const num = Number(value);
        if (isNaN(num) || !isFinite(num)) {
            return 0;
        }
        return num;
    }

    function clampScore(raw, maxRaw) {
        if (raw < 0) return 0;
        if (raw > maxRaw) return maxRaw;
        return raw;
    }

    function isValidScore(raw, maxRaw, step) {
        if (raw === '' || raw === null || raw === undefined) return true;
        const num = Number(raw);
        if (isNaN(num) || !isFinite(num)) return false;
        if (num < 0 || num > maxRaw) return false;
        if (step && step > 0) {
            const times = num / step;
            if (Math.abs(times - Math.round(times)) > 1e-6) return false;
        }
        return true;
    }

    function roundNumber(value, places) {
        const p = places === undefined || places === null ? 2 : places;
        const multiplier = Math.pow(10, p);
        return Math.round(value * multiplier) / multiplier;
    }

    function roundToInteger(value) {
        return Math.round(value);
    }

    /**
     * 计算单个科目折算后的分数
     * @param {Object} subject 科目配置
     * @param {number} rawScore 卷面分数
     * @returns {Object} { raw, clamped, final, valid }
     */
    function calculateSubject(subject, rawScore) {
        const raw = parseScore(rawScore);
        const clamped = clampScore(raw, subject.maxRaw);
        const final = roundNumber(clamped * subject.weight, 2);
        const valid = isValidScore(rawScore, subject.maxRaw, subject.step);

        return {
            raw: raw,
            clamped: clamped,
            final: final,
            valid: valid
        };
    }

    /**
     * 计算总分（精确值 + 四舍五入整数）
     * @param {Object} scoresData { subjectId: rawScore }
     * @param {Array} subjects 科目配置数组
     * @returns {Object}
     */
    function calculateTotal(scoresData, subjects) {
        const config = global.ScoreRules ? global.ScoreRules.getConfig() : { decimalPlaces: 2, totalMaxScore: 800 };
        const decimalPlaces = config.decimalPlaces;
        const maxTotal = config.totalMaxScore;

        const breakdown = {};
        let total = 0;

        subjects.forEach(function (subject) {
            const raw = scoresData[subject.id];
            const result = calculateSubject(subject, raw);
            breakdown[subject.id] = result;
            total += result.final;
        });

        const rawTotal = roundNumber(total, decimalPlaces);
        const roundedTotal = roundToInteger(total);

        return {
            total: roundedTotal,
            totalRaw: rawTotal,
            maxTotal: maxTotal,
            decimalPlaces: decimalPlaces,
            breakdown: breakdown
        };
    }

    function formatNumber(value, decimalPlaces) {
        const num = Number(value) || 0;
        return num.toFixed(decimalPlaces === undefined ? 2 : decimalPlaces);
    }

    function formatInteger(value) {
        return String(Math.round(Number(value) || 0));
    }

    const Calculator = {
        parseScore: parseScore,
        clampScore: clampScore,
        isValidScore: isValidScore,
        roundNumber: roundNumber,
        roundToInteger: roundToInteger,
        calculateSubject: calculateSubject,
        calculateTotal: calculateTotal,
        formatNumber: formatNumber,
        formatInteger: formatInteger
    };

    global.Calculator = Calculator;

})(window);
