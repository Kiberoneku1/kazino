// --- Игровое состояние ---
let coins = 0;
let clickLevel = 0;        // уровень улучшения клика
let passiveLevel = 0;      // уровень пассивного дохода

// Базовые значения
let clickPower = 1;         // монет за клик (рассчитывается: 1 + clickLevel)
let passiveIncome = 0;      // монет в секунду (пассивный доход = passiveLevel)

// Цены улучшений (растут)
let clickUpgradeBaseCost = 10;
let passiveUpgradeBaseCost = 15;

// Элементы DOM
const coinSpan = document.getElementById('coinAmount');
const clickPowerValueSpan = document.getElementById('clickPowerValue');
const passiveIncomeValueSpan = document.getElementById('passiveIncomeValue');

const clickLevelSpan = document.getElementById('clickLevel');
const currentClickPowerSpan = document.getElementById('currentClickPower');
const nextClickBonusSpan = document.getElementById('nextClickBonus');
const clickUpgradeCostSpan = document.getElementById('clickUpgradeCost');

const passiveLevelSpan = document.getElementById('passiveLevel');
const currentPassiveSpan = document.getElementById('currentPassive');
const passiveUpgradeCostSpan = document.getElementById('passiveUpgradeCost');

const clickButton = document.getElementById('clickButton');
const buyClickBtn = document.getElementById('buyClickUpgrade');
const buyPassiveBtn = document.getElementById('buyPassiveUpgrade');
const resetBtn = document.getElementById('resetGameBtn');

// --- Функции расчёта цен (формула: базовая * (1 + уровень)) ---
function getClickUpgradeCost() {
    return Math.floor(clickUpgradeBaseCost * (1 + clickLevel));
}

function getPassiveUpgradeCost() {
    return Math.floor(passiveUpgradeBaseCost * (1 + passiveLevel));
}

// Обновить UI значения (баланс, силы, уровни)
function updateUI() {
    coinSpan.textContent = Math.floor(coins); // отображаем целое число
    
    clickPower = 1 + clickLevel;
    clickPowerValueSpan.textContent = clickPower;
    passiveIncome = passiveLevel;
    passiveIncomeValueSpan.textContent = passiveIncome;
    
    // карточка клика
    clickLevelSpan.textContent = clickLevel;
    currentClickPowerSpan.textContent = clickPower;
    let nextBonus = clickPower + 1;
    nextClickBonusSpan.textContent = `+1 (→${nextBonus})`;
    const clickCost = getClickUpgradeCost();
    clickUpgradeCostSpan.textContent = clickCost;
    
    // карточка пассива
    passiveLevelSpan.textContent = passiveLevel;
    currentPassiveSpan.textContent = passiveIncome;
    const passiveCost = getPassiveUpgradeCost();
    passiveUpgradeCostSpan.textContent = passiveCost;
    
    // блокировка кнопок если не хватает монет
    if (buyClickBtn) {
        if (coins < clickCost) buyClickBtn.disabled = true;
        else buyClickBtn.disabled = false;
    }
    if (buyPassiveBtn) {
        if (coins < passiveCost) buyPassiveBtn.disabled = true;
        else buyPassiveBtn.disabled = false;
    }
}

// Сохранить игру в localStorage
function saveGame() {
    const saveData = {
        coins: coins,
        clickLevel: clickLevel,
        passiveLevel: passiveLevel,
        lastSavedTimestamp: Date.now()
    };
    localStorage.setItem('hamsterClickerSave', JSON.stringify(saveData));
}

// Загрузить игру из localStorage (и учесть пассивный доход за время отсутствия)
function loadGame() {
    const raw = localStorage.getItem('hamsterClickerSave');
    if (!raw) return false;
    
    try {
        const data = JSON.parse(raw);
        coins = data.coins || 0;
        clickLevel = data.clickLevel || 0;
        passiveLevel = data.passiveLevel || 0;
        
        // Восстанавливаем пассивный доход за время, пока приложение было закрыто
        const lastSaved = data.lastSavedTimestamp;
        if (lastSaved && passiveLevel > 0) {
            const now = Date.now();
            const secondsPassed = Math.floor((now - lastSaved) / 1000);
            if (secondsPassed > 0 && secondsPassed < 86400) { // не более суток
                const offlineIncome = passiveLevel * secondsPassed;
                coins += offlineIncome;
                // можно добавить визуальное уведомление в консоль, но не обязательно
                console.log(`Офлайн доход: +${offlineIncome} монет за ${secondsPassed} сек`);
            }
        }
        
        // пересчитываем мощности
        clickPower = 1 + clickLevel;
        passiveIncome = passiveLevel;
        updateUI();
        return true;
    } catch(e) {
        console.warn("Ошибка загрузки сохранения", e);
        return false;
    }
}

// Функция добавления монет (клик)
function addCoins(amount) {
    coins += amount;
    updateUI();
    saveGame();
}

// Покупка улучшения клика
function buyClickUpgrade() {
    const cost = getClickUpgradeCost();
    if (coins >= cost) {
        coins -= cost;
        clickLevel++;
        updateUI();
        saveGame();
        // Визуальный фидбек
        showFloatingText(`💪 Улучшено! +1 к силе клика`, '#ffd966');
    } else {
        showFloatingText(`❌ Не хватает монет!`, '#ffaa66');
    }
}

// Покупка пассивного дохода
function buyPassiveUpgrade() {
    const cost = getPassiveUpgradeCost();
    if (coins >= cost) {
        coins -= cost;
        passiveLevel++;
        updateUI();
        saveGame();
        // Перезапускаем интервал, чтобы сразу начал работать новый доход (интервал уже есть)
        showFloatingText(`⚡ Пассивный доход +1/сек`, '#87ff87');
    } else {
        showFloatingText(`❌ Не хватает монет!`, '#ffaa66');
    }
}

// Сброс всей игры
function resetGame() {
    if (confirm("Сбросить весь прогресс? Монеты и улучшения удалятся навсегда.")) {
        coins = 0;
        clickLevel = 0;
        passiveLevel = 0;
        updateUI();
        saveGame();
        showFloatingText(`🔄 Прогресс сброшен`, '#ffb347');
    }
}

// Эффект "летящей монеты" при клике (всплывающее +число)
function showFloatingText(text, color = '#ffd966') {
    // Можно создать красивый плавающий элемент
    const floatDiv = document.createElement('div');
    floatDiv.textContent = text;
    floatDiv.style.position = 'fixed';
    floatDiv.style.bottom = '40%';
    floatDiv.style.left = '50%';
    floatDiv.style.transform = 'translateX(-50%)';
    floatDiv.style.backgroundColor = '#000000aa';
    floatDiv.style.backdropFilter = 'blur(8px)';
    floatDiv.style.color = color;
    floatDiv.style.padding = '8px 20px';
    floatDiv.style.borderRadius = '50px';
    floatDiv.style.fontWeight = 'bold';
    floatDiv.style.fontSize = '18px';
    floatDiv.style.pointerEvents = 'none';
    floatDiv.style.zIndex = '999';
    floatDiv.style.whiteSpace = 'nowrap';
    floatDiv.style.fontFamily = 'monospace';
    floatDiv.style.boxShadow = '0 0 15px gold';
    floatDiv.style.transition = 'all 0.8s ease';
    document.body.appendChild(floatDiv);
    
    setTimeout(() => {
        floatDiv.style.opacity = '0';
        floatDiv.style.transform = 'translateX(-50%) translateY(-50px)';
        setTimeout(() => floatDiv.remove(), 800);
    }, 50);
}

// Отдельная анимация при клике на хомяка (всплывающее "+X")
function animateClick(addedCoins) {
    const clickArea = document.getElementById('clickButton');
    const rect = clickArea.getBoundingClientRect();
    const plusDiv = document.createElement('div');
    plusDiv.textContent = `+${addedCoins}`;
    plusDiv.style.position = 'fixed';
    plusDiv.style.left = `${rect.left + rect.width/2}px`;
    plusDiv.style.top = `${rect.top - 20}px`;
    plusDiv.style.transform = 'translateX(-50%)';
    plusDiv.style.fontSize = '28px';
    plusDiv.style.fontWeight = 'bold';
    plusDiv.style.color = '#ffd966';
    plusDiv.style.textShadow = '2px 2px 0 #a55d1a';
    plusDiv.style.pointerEvents = 'none';
    plusDiv.style.zIndex = '1000';
    plusDiv.style.transition = 'all 0.5s ease-out';
    document.body.appendChild(plusDiv);
    
    setTimeout(() => {
        plusDiv.style.opacity = '0';
        plusDiv.style.transform = `translateX(-50%) translateY(-60px)`;
        setTimeout(() => plusDiv.remove(), 500);
    }, 20);
}

// Обработчик клика по хомяку
function handleClick() {
    const gained = clickPower;
    addCoins(gained);
    animateClick(gained);
    // Дополнительная вибрация если поддерживается (опционально)
    if (navigator.vibrate) navigator.vibrate(20);
}

// Пассивный доход интервал
let passiveInterval = null;
function startPassiveIncome() {
    if (passiveInterval) clearInterval(passiveInterval);
    passiveInterval = setInterval(() => {
        if (passiveLevel > 0) {
            const gain = passiveLevel;
            coins += gain;
            updateUI();
            saveGame();
            // не показываем каждую секунду спам, но для дебага можно небольшую подсказку
        }
    }, 1000);
}

// Инициализация Telegram WebApp (адаптация под тему, если нужно)
function initTelegramTheme() {
    if (window.Telegram && Telegram.WebApp) {
        const tg = Telegram.WebApp;
        tg.expand(); // Разворачиваем на весь экран
        tg.enableClosingConfirmation();
        // Можно менять цвета под тему телеграма, но оставим стандартные
        if (tg.colorScheme === 'dark') {
            document.body.style.background = "linear-gradient(145deg, #1e2a1a, #0a1208)";
        }
    }
}

// Главный старт
function initGame() {
    initTelegramTheme();
    loadGame();    // загружаем сохранение и восстанавливаем офлайн доход
    updateUI();
    startPassiveIncome();
    
    // События
    clickButton.addEventListener('click', handleClick);
    buyClickBtn.addEventListener('click', buyClickUpgrade);
    buyPassiveBtn.addEventListener('click', buyPassiveUpgrade);
    resetBtn.addEventListener('click', resetGame);
    
    // Автосохранение при закрытии страницы (на всякий)
    window.addEventListener('beforeunload', () => {
        saveGame();
    });
}

// Запуск после загрузки DOM
document.addEventListener('DOMContentLoaded', initGame);