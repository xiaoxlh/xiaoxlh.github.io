/**
 * ============================================================
 *  ScoreCalc - 设备检测模块
 *  负责：检测当前终端类型（桌面/平板/手机/手表）
 *  为 body 添加对应 class，触发响应式样式
 * ============================================================
 */

(function (global) {
    'use strict';

    const DEVICE_CLASSES = {
        DESKTOP: 'device-desktop',
        TABLET: 'device-tablet',
        MOBILE: 'device-mobile',
        WATCH: 'device-watch',
        UNKNOWN: 'device-unknown'
    };

    const WATCH_KEYWORDS = [
        'watch', 'smartwatch', 'wearable', 'gear', 'fitbit',
        'miband', 'apple watch', 'galaxy watch', 'huawei watch',
        'xiaomi watch', 'gt\\d', 'vivo watch'
    ];

    const SMALL_SCREEN_WIDTH = 400;
    const SMALL_SCREEN_HEIGHT = 400;

    function getUserAgent() {
        return (navigator.userAgent || '').toLowerCase();
    }

    function isWatchByUA() {
        const ua = getUserAgent();
        if (!ua) return false;
        return WATCH_KEYWORDS.some(function (keyword) {
            return ua.indexOf(keyword.toLowerCase()) !== -1;
        });
    }

    function isSquareScreen() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (w === 0 || h === 0) return false;
        const ratio = Math.max(w, h) / Math.min(w, h);
        return ratio < 1.2;
    }

    function isSmallScreen() {
        const w = Math.min(window.innerWidth, screen.width || 9999);
        const h = Math.min(window.innerHeight, screen.height || 9999);
        return w <= SMALL_SCREEN_WIDTH && h <= SMALL_SCREEN_HEIGHT;
    }

    function isTouchDevice() {
        return ('ontouchstart' in window) ||
            (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
            (navigator.msMaxTouchPoints && navigator.msMaxTouchPoints > 0);
    }

    function isTabletByUA() {
        const ua = getUserAgent();
        if (!ua) return false;
        if (ua.indexOf('ipad') !== -1) return true;
        if (ua.indexOf('android') !== -1 && ua.indexOf('mobile') === -1) return true;
        return false;
    }

    function detectDeviceType() {
        if (isWatchByUA()) return DEVICE_CLASSES.WATCH;

        const width = window.innerWidth;
        const height = window.innerHeight;

        if (isSmallScreen() && (isSquareScreen() || width < 400)) {
            return DEVICE_CLASSES.WATCH;
        }

        if (width >= 1024) {
            return DEVICE_CLASSES.DESKTOP;
        }

        if (width >= 768) {
            if (isTabletByUA()) return DEVICE_CLASSES.TABLET;
            if (isTouchDevice()) return DEVICE_CLASSES.TABLET;
            return DEVICE_CLASSES.TABLET;
        }

        if (width < 400 && height < 500) {
            return DEVICE_CLASSES.WATCH;
        }

        return DEVICE_CLASSES.MOBILE;
    }

    function applyDeviceClass(deviceType) {
        const body = document.body;
        const allClasses = Object.keys(DEVICE_CLASSES).map(function (k) {
            return DEVICE_CLASSES[k];
        });

        allClasses.forEach(function (cls) {
            body.classList.remove(cls);
        });

        body.classList.add(deviceType);
    }

    function init(options) {
        options = options || {};
        const deviceType = detectDeviceType();

        if (!options.silent) {
            applyDeviceClass(deviceType);
        }

        if (options.watch && deviceType === DEVICE_CLASSES.WATCH) {
            applyDeviceClass(DEVICE_CLASSES.WATCH);
        }

        return deviceType;
    }

    function addResizeListener(callback) {
        let timer = null;
        let lastDevice = detectDeviceType();

        window.addEventListener('resize', function () {
            if (timer) clearTimeout(timer);
            timer = setTimeout(function () {
                const currentDevice = detectDeviceType();
                if (currentDevice !== lastDevice) {
                    applyDeviceClass(currentDevice);
                    if (typeof callback === 'function') {
                        callback(currentDevice, lastDevice);
                    }
                    lastDevice = currentDevice;
                }
            }, 150);
        });
    }

    function forceWatchMode(enabled) {
        if (enabled) {
            applyDeviceClass(DEVICE_CLASSES.WATCH);
        } else {
            init();
        }
    }

    const DeviceDetector = {
        CLASSES: DEVICE_CLASSES,
        detect: detectDeviceType,
        init: init,
        addResizeListener: addResizeListener,
        forceWatchMode: forceWatchMode,
        isTouchDevice: isTouchDevice,
        isSquareScreen: isSquareScreen
    };

    global.DeviceDetector = DeviceDetector;

})(window);
