/**
 * ============================================================
 *  ScoreCalc - 分数规则配置
 *  2026年广东东莞中考分数折算标准（沿用2025年过渡方案）
 *  总分: 800分
 * ============================================================
 */

(function (global) {
    'use strict';

    /**
     * 各科目分数规则
     * - id: 唯一标识
     * - name: 显示名称
     * - maxRaw: 卷面最高分
     * - weight: 折算权重比例
     * - maxFinal: 折算后计入总分的最高分值 (raw * weight)
     * - hint: 输入框占位提示文字
     * - step: 输入步长（小数精度，0.5 表示支持 0.5 分档位）
     */
    const SUBJECTS = [
        {
            id: 'chinese',
            name: '语文',
            maxRaw: 120,
            weight: 1,
            maxFinal: 120,
            step: 1
        },
        {
            id: 'math',
            name: '数学',
            maxRaw: 120,
            weight: 1,
            maxFinal: 120,
            step: 1
        },
        {
            id: 'english',
            name: '英语',
            maxRaw: 120,
            weight: 1,
            maxFinal: 120,
            step: 1
        },
        {
            id: 'politics',
            name: '道法',
            maxRaw: 100,
            weight: 0.7,
            maxFinal: 70,
            step: 1
        },
        {
            id: 'history',
            name: '历史',
            maxRaw: 100,
            weight: 0.5,
            maxFinal: 50,
            step: 1
        },
        {
            id: 'geography',
            name: '地理',
            maxRaw: 100,
            weight: 0.5,
            maxFinal: 50,
            step: 1
        },
        {
            id: 'biology',
            name: '生物',
            maxRaw: 100,
            weight: 0.45,
            maxFinal: 45,
            step: 1
        },
        {
            id: 'physics',
            name: '物理',
            maxRaw: 100,
            weight: 0.72,
            maxFinal: 72,
            step: 1
        },
        {
            id: 'chemistry',
            name: '化学',
            maxRaw: 100,
            weight: 0.72,
            maxFinal: 72,
            step: 1
        },
        {
            id: 'pe',
            name: '体育',
            maxRaw: 100,
            weight: 0.6,
            maxFinal: 60,
            step: 1
        },
        {
            id: 'experiment',
            name: '实验',
            maxRaw: 21,
            weight: 1,
            maxFinal: 21,
            step: 1
        }
    ];

    const CONFIG = {
        totalMaxScore: 800,
        decimalPlaces: 2,
        region: '广东-东莞',
        year: 2026
    };

    const ScoreRules = {
        getSubjects: function () {
            return JSON.parse(JSON.stringify(SUBJECTS));
        },

        getSubjectById: function (id) {
            const subject = SUBJECTS.find(function (s) { return s.id === id; });
            return subject ? JSON.parse(JSON.stringify(subject)) : null;
        },

        getConfig: function () {
            return JSON.parse(JSON.stringify(CONFIG));
        },

        getTotalMaxScore: function () {
            return CONFIG.totalMaxScore;
        }
    };

    global.ScoreRules = ScoreRules;

})(window);
