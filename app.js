(function () {
    'use strict';

    const VARS = [
        { name: '--tg-theme-bg-color', fb: '--fb-bg', label: 'Фон страницы' },
        { name: '--tg-theme-text-color', fb: '--fb-text', label: 'Основной текст' },
        { name: '--tg-theme-secondary-bg-color', fb: '--fb-sec-bg', label: 'Вторичный фон' },
        { name: '--tg-theme-button-color', fb: '--fb-btn', label: 'Цвет кнопки' }
    ];

    const tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
    const inTelegram = Boolean(tg && tg.initData);

    const sdkDot = document.getElementById('sdk-dot');
    const sdkStatus = document.getElementById('sdk-status');
    const themeLabel = document.getElementById('theme-label');
    const varsList = document.getElementById('vars-list');
    const actionBtn = document.getElementById('action-btn');
    const themeBtns = document.querySelectorAll('.theme-btn');
    const toastEl = document.getElementById('toast');
    const toastText = document.getElementById('toast-text');

    let toastTimer = null;

    // Показ встроенного уведомления (без alert)
    function showToast(msg) {
        toastText.textContent = msg;
        toastEl.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-3');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.add('opacity-0', 'pointer-events-none', 'translate-y-3');
        }, 2500);
    }

    // Получение вычисленного цвета (Telegram или fallback)
    function getVarColor(varName, fbName) {
        const styles = getComputedStyle(document.documentElement);
        return styles.getPropertyValue(varName).trim() || styles.getPropertyValue(fbName).trim() || '—';
    }

    // Обновление списка переменных и текущей темы
    function renderThemeInfo() {
        const forced = document.documentElement.getAttribute('data-theme');
        const sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const scheme = forced || (tg && tg.colorScheme) || (sysDark ? 'dark' : 'light');

        themeLabel.textContent = `Тема: ${scheme === 'dark' ? 'тёмная' : 'светлая'}${forced ? ' (тест)' : ''}`;

        varsList.innerHTML = VARS.map(({ name, fb, label }) => {
            const color = getVarColor(name, fb);
            return `
                <div class="tg-surface rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                    <div class="min-w-0">
                        <div class="text-xs font-mono truncate">${name}</div>
                        <div class="text-[11px] tg-hint">${label}</div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <span class="text-xs font-mono tg-hint">${color}</span>
                        <span class="w-4 h-4 rounded-full border border-black/15 shrink-0" style="background-color: var(${name}, var(${fb}));"></span>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Подсветка активной кнопки переключателя тем
    function setThemeMode(mode) {
        if (mode === 'auto') {
            document.documentElement.removeAttribute('data-theme');
        } else {
            document.documentElement.setAttribute('data-theme', mode);
        }

        themeBtns.forEach((btn) => {
            const active = btn.dataset.mode === mode;
            btn.classList.toggle('ring-2', active);
            btn.classList.toggle('ring-blue-500', active);
        });

        renderThemeInfo();
    }

    // Инициализация Telegram WebApp SDK
    try {
        if (tg) {
            tg.ready();
            tg.expand();
            tg.onEvent('themeChanged', renderThemeInfo);
        }
    } catch (err) {
        console.error('Ошибка инициализации Telegram SDK:', err);
    }

    // Обновление статуса SDK
    if (inTelegram) {
        sdkDot.className = 'w-2 h-2 rounded-full bg-emerald-500';
        sdkStatus.textContent = 'Telegram';
    } else {
        sdkDot.className = 'w-2 h-2 rounded-full bg-sky-500';
        sdkStatus.textContent = 'Браузер';
    }

    // Обработчики событий
    themeBtns.forEach((btn) => {
        btn.addEventListener('click', () => setThemeMode(btn.dataset.mode));
    });

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', renderThemeInfo);

    actionBtn.addEventListener('click', () => {
        try {
            if (inTelegram && tg.HapticFeedback) {
                tg.HapticFeedback.impactOccurred('light');
            }
            if (inTelegram && typeof tg.showAlert === 'function') {
                tg.showAlert('Telegram WebApp SDK работает корректно!');
            } else {
                showToast('Открыто в браузере. В Telegram здесь сработает tg.showAlert().');
            }
        } catch (err) {
            showToast('Действие выполнено!');
        }
    });

    // Первичная отрисовка
    setThemeMode('auto');
})();
