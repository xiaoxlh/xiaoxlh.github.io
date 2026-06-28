/**
 * ============================================================
 *  ScoreCalc - 表单构建器模块
 *  负责：动态构建分数输入表单
 * ============================================================
 */

(function (global) {
    'use strict';

    function createElement(tag, options) {
        const el = document.createElement(tag);
        if (!options) return el;

        if (options.className) el.className = options.className;
        if (options.id) el.id = options.id;
        if (options.text !== undefined) el.textContent = options.text;
        if (options.html !== undefined) el.innerHTML = options.html;

        if (options.attrs) {
            Object.keys(options.attrs).forEach(function (key) {
                el.setAttribute(key, options.attrs[key]);
            });
        }

        if (options.children) {
            options.children.forEach(function (child) {
                if (child instanceof Node) el.appendChild(child);
            });
        }

        return el;
    }

    function buildInputRow(subject) {
        const row = createElement('div', { className: 'input-row' });

        const label = createElement('label', {
            className: 'input-label',
            text: subject.name,
            attrs: {
                'for': 'score-input-' + subject.id
            }
        });

        const wrapper = createElement('div', { className: 'input-wrapper' });

        const input = createElement('input', {
            className: 'score-input',
            attrs: {
                type: 'number',
                id: 'score-input-' + subject.id,
                name: subject.id,
                min: '0',
                max: String(subject.maxRaw),
                step: String(subject.step || 1),
                placeholder: '输入分数(0~' + subject.maxRaw + ')',
                inputmode: 'decimal',
                'data-subject-id': subject.id,
                'data-max-raw': String(subject.maxRaw),
                autocomplete: 'off'
            }
        });

        wrapper.appendChild(input);
        row.appendChild(label);
        row.appendChild(wrapper);

        return { row: row, input: input };
    }

    function buildForm(formEl, subjects) {
        while (formEl.firstChild) {
            formEl.removeChild(formEl.firstChild);
        }

        const inputs = [];

        subjects.forEach(function (subject) {
            const { row, input } = buildInputRow(subject);
            formEl.appendChild(row);
            inputs.push(input);
        });

        return inputs;
    }

    const FormBuilder = {
        createElement: createElement,
        buildInputRow: buildInputRow,
        buildForm: buildForm
    };

    global.FormBuilder = FormBuilder;

})(window);
