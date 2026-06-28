/**
 * ============================================================
 *  ScoreCalc - 主应用入口
 *  负责：应用初始化、事件绑定、数据流协调
 * ============================================================
 */

(function (global) {
    'use strict';

    function App() {
        this.subjects = [];
        this.inputs = [];
        this.formEl = null;
        this.totalValueEl = null;
        this.totalDecimalEl = null;
        this.totalCardEl = null;
        this.totalSectionEl = null;
        this.scores = {};
        this._lastScrollY = 0;
        this._scrollTick = false;
        this._scrollTimer = null;
    }

    App.prototype.init = function () {
        if (!this.checkDependencies()) {
            console.error('ScoreCalc: 依赖模块加载失败');
            return;
        }

        this.subjects = global.ScoreRules.getSubjects();
        this.cacheElements();
        this.buildForm();
        this.bindEvents();
        this.loadSavedScores();
        this.recalculate();
        this.detectDevice();
        this.bindScrollEffect();
    };

    App.prototype.checkDependencies = function () {
        return !!(
            global.ScoreRules &&
            global.Calculator &&
            global.FormBuilder &&
            global.DeviceDetector &&
            global.Storage
        );
    };

    App.prototype.cacheElements = function () {
        this.formEl = document.getElementById('scoreForm');
        this.totalValueEl = document.getElementById('totalValue');
        this.totalDecimalEl = document.getElementById('totalDecimal');
        this.totalCardEl = document.getElementById('totalCard');
        this.totalSectionEl = document.getElementById('scoreTotalSection');
    };

    App.prototype.buildForm = function () {
        if (!this.formEl) return;
        this.inputs = global.FormBuilder.buildForm(this.formEl, this.subjects);
    };

    App.prototype.bindEvents = function () {
        const self = this;

        this.inputs.forEach(function (input) {
            input.addEventListener('input', function (e) {
                self.handleInputChange(e.target);
            });

            input.addEventListener('blur', function (e) {
                self.handleInputBlur(e.target);
            });

            input.addEventListener('keydown', function (e) {
                self.handleKeydown(e);
            });
        });

        if (this.formEl) {
            this.formEl.addEventListener('submit', function (e) {
                e.preventDefault();
                self.recalculate();
            });
        }
    };

    App.prototype.handleInputChange = function (input) {
        const subjectId = input.getAttribute('data-subject-id');
        const maxRaw = Number(input.getAttribute('data-max-raw')) || 100;
        const value = input.value;

        if (value === '' || value === null || value === undefined) {
            this.scores[subjectId] = 0;
            input.classList.remove('invalid');
        } else {
            const num = Number(value);
            if (isNaN(num) || num < 0 || num > maxRaw) {
                input.classList.add('invalid');
            } else {
                input.classList.remove('invalid');
                this.scores[subjectId] = num;
            }
        }

        this.recalculate();
        this.saveScoresDebounced();
    };

    App.prototype.handleInputBlur = function (input) {
        const value = input.value;
        const maxRaw = Number(input.getAttribute('data-max-raw')) || 100;

        if (value === '' || value === null || value === undefined) return;

        const num = Number(value);
        if (!isNaN(num) && isFinite(num)) {
            const clamped = Math.max(0, Math.min(maxRaw, num));
            input.value = String(clamped);
        } else {
            input.value = '';
            const subjectId = input.getAttribute('data-subject-id');
            this.scores[subjectId] = 0;
            this.recalculate();
        }
        input.classList.remove('invalid');
    };

    App.prototype.handleKeydown = function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            const inputs = this.inputs;
            const idx = inputs.indexOf(e.target);
            if (idx >= 0 && idx < inputs.length - 1) {
                inputs[idx + 1].focus();
            } else {
                e.target.blur();
            }
        }
    };

    App.prototype.recalculate = function () {
        if (!global.Calculator || !this.totalValueEl) return;

        const result = global.Calculator.calculateTotal(this.scores, this.subjects);
        this.totalValueEl.textContent = global.Calculator.formatInteger(result.total);
        if (this.totalDecimalEl) {
            this.totalDecimalEl.textContent = global.Calculator.formatNumber(
                result.totalRaw,
                result.decimalPlaces
            );
        }

        if (this.totalSectionEl) {
            this.totalSectionEl.classList.remove('is-dimmed');
        }

        this.totalValueEl.classList.remove('pulse');
        void this.totalValueEl.offsetWidth;
        this.totalValueEl.classList.add('pulse');
    };

    App.prototype.loadSavedScores = function () {
        if (!global.Storage) return;
        const saved = global.Storage.load();
        if (!saved || typeof saved !== 'object') return;

        this.scores = {};
        this.inputs.forEach(function (input) {
            const subjectId = input.getAttribute('data-subject-id');
            if (saved[subjectId] !== undefined && saved[subjectId] !== 0) {
                input.value = String(saved[subjectId]);
                this.scores[subjectId] = saved[subjectId];
            } else {
                this.scores[subjectId] = 0;
            }
        }, this);
    };

    App.prototype.saveScoresDebounced = function () {
        const self = this;
        if (this._saveTimer) clearTimeout(this._saveTimer);
        this._saveTimer = setTimeout(function () {
            self.saveScores();
        }, 400);
    };

    App.prototype.saveScores = function () {
        if (!global.Storage) return;
        const self = this;
        const toSave = {};
        const subjects = this.subjects;
        subjects.forEach(function (subject) {
            const value = self.scores[subject.id];
            if (value && value > 0) {
                toSave[subject.id] = value;
            }
        });
        global.Storage.save(toSave);
    };

    App.prototype.detectDevice = function () {
        if (!global.DeviceDetector) return;
        global.DeviceDetector.init();

        const self = this;
        global.DeviceDetector.addResizeListener(function (newDevice, oldDevice) {
            if (self.inputs && self.inputs.length) {
                self.inputs.forEach(function (input) {
                    if (document.activeElement === input) {
                        input.blur();
                    }
                });
            }
        });
    };

    App.prototype.bindScrollEffect = function () {
        if (!this.totalSectionEl) return;
        const self = this;
        const RECOVER_DELAY = 80;

        function onScroll() {
            self.totalSectionEl.classList.add('is-dimmed');

            if (self._scrollTimer) clearTimeout(self._scrollTimer);
            self._scrollTimer = setTimeout(function () {
                self.totalSectionEl.classList.remove('is-dimmed');
            }, RECOVER_DELAY);
        }

        window.addEventListener('scroll', onScroll, { passive: true });

        const inputSection = document.getElementById('scoreInputSection');
        if (inputSection) {
            inputSection.addEventListener('scroll', onScroll, { passive: true });
        }
    };

    function bootstrap() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', function () {
                const app = new App();
                app.init();
                global.ScoreCalcApp = app;
            });
        } else {
            const app = new App();
            app.init();
            global.ScoreCalcApp = app;
        }
    }

    bootstrap();

})(window);
