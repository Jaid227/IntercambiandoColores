// -------------------- DOM Elements --------------------
const startScreen = document.getElementById('startScreen');
const organizeScreen = document.getElementById('organizeScreen');
const gameScreen = document.getElementById('gameScreen');
const startPrepararBtn = document.getElementById('startPrepararBtn');
const organizeArea = document.getElementById('organizeArea');
const confirmOrganizeBtn = document.getElementById('confirmOrganize');
const backFromOrganize = document.getElementById('backFromOrganize');
const backFromGame = document.getElementById('backFromGame');
const verifyAttemptBtn = document.getElementById('verifyAttempt');
const targetSlotsDiv = document.getElementById('targetSlots');
const gameMessage = document.getElementById('gameMessage');
const correctCountSpan = document.getElementById('correctCount');
const totalCountSpan = document.getElementById('totalCount');

// -------------------- Variables Globales --------------------
let currentDifficulty = null;       // 3, 6, 10
let correctOrder = [];              // Array de colores en el orden correcto (string)
let currentSlots = [];              // Estado actual de los slots (color)
let gameWon = false;                // Evita seguir jugando después de ganar

// Colores disponibles (diamantes con emojis y color de fondo)
const COLOR_SET = [
    { color: '#FF4136', emoji: '🔴', name: 'rojo' },
    { color: '#FF851B', emoji: '🟠', name: 'naranja' },
    { color: '#FFDC00', emoji: '🟡', name: 'amarillo' },
    { color: '#2ECC40', emoji: '🟢', name: 'verde' },
    { color: '#0074D9', emoji: '🔵', name: 'azul' },
    { color: '#B10DC9', emoji: '🟣', name: 'morado' },
    { color: '#FF69B4', emoji: '🌸', name: 'rosa' },
    { color: '#39CCCC', emoji: '💎', name: 'turquesa' },
    { color: '#F012BE', emoji: '💖', name: 'fucsia' },
    { color: '#7FDBFF', emoji: '💧', name: 'celeste' }
];

// -------------------- Funciones auxiliares --------------------
function getRandomColors(n) {
    let shuffled = [...COLOR_SET];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, n).map(c => ({ ...c }));
}

// Contar cuántos colores están en la posición correcta
function countCorrectPositions() {
    let count = 0;
    for (let i = 0; i < correctOrder.length; i++) {
        if (currentSlots[i] && currentSlots[i].name === correctOrder[i].name) {
            count++;
        }
    }
    return count;
}

// Actualizar el contador visual
function updateCounter() {
    const correct = countCorrectPositions();
    correctCountSpan.textContent = correct;
    totalCountSpan.textContent = correctOrder.length;
    
    // Animación cuando aumenta el contador
    const counterBox = document.querySelector('.counter-box');
    counterBox.style.transform = 'scale(1.05)';
    counterBox.style.animation = 'counterGlow 0.3s ease';
    setTimeout(() => {
        counterBox.style.transform = 'scale(1)';
        counterBox.style.animation = '';
    }, 200);
    
    // Verificar si ganó
    if (correct === correctOrder.length && !gameWon) {
        gameWon = true;
        gameMessage.textContent = '🎉 ¡FELICIDADES! ¡Encontraste la combinación secreta! 🎉';
        gameMessage.classList.add('win-message');
        
        // Animación de celebración en todos los slots
        document.querySelectorAll('.slot').forEach(slot => {
            slot.classList.add('winner-glow');
            setTimeout(() => slot.classList.remove('winner-glow'), 1500);
        });
    }
}

// Crear elemento diamante
function createDiamondElement(colorObj, id) {
    const div = document.createElement('div');
    div.className = 'diamond';
    div.style.background = `radial-gradient(circle at 30% 30%, rgba(255,255,200,0.9), ${colorObj.color})`;
    div.textContent = colorObj.emoji;
    div.setAttribute('data-color', colorObj.name);
    div.setAttribute('data-emoji', colorObj.emoji);
    div.setAttribute('data-bg', colorObj.color);
    div.setAttribute('data-id', id);
    return div;
}

// Renderizar área de organización (jugador 1 puede arrastrar para ordenar)
function renderOrganizeArea(colorsArray) {
    organizeArea.innerHTML = '';
    colorsArray.forEach((colorObj, idx) => {
        const diamond = createDiamondElement(colorObj, idx);
        diamond.setAttribute('data-index', idx);
        diamond.setAttribute('draggable', 'true');
        // Eventos para arrastrar y reordenar táctil
        diamond.addEventListener('dragstart', handleDragStartOrganize);
        diamond.addEventListener('dragover', handleDragOver);
        diamond.addEventListener('drop', handleDropOrganize);
        diamond.addEventListener('touchstart', handleTouchStartOrganize, { passive: false });
        diamond.addEventListener('touchmove', handleTouchMoveOrganize, { passive: false });
        diamond.addEventListener('touchend', handleTouchEndOrganize);
        organizeArea.appendChild(diamond);
    });
}

// Drag & Drop organización (Jugador 1)
let dragSourceIndex = null;
function handleDragStartOrganize(e) {
    const target = e.target.closest('.diamond');
    if (!target) return;
    dragSourceIndex = parseInt(target.getAttribute('data-index'));
    e.dataTransfer.setData('text/plain', dragSourceIndex);
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDropOrganize(e) {
    e.preventDefault();
    const target = e.target.closest('.diamond');
    if (!target) return;
    const targetIndex = parseInt(target.getAttribute('data-index'));
    if (dragSourceIndex !== null && dragSourceIndex !== targetIndex) {
        const items = [...correctOrder];
        [items[dragSourceIndex], items[targetIndex]] = [items[targetIndex], items[dragSourceIndex]];
        correctOrder = items;
        renderOrganizeArea(correctOrder);
    }
    dragSourceIndex = null;
}

// TOUCH para organización (reordenamiento táctil)
let touchStartIndex = null;
function handleTouchStartOrganize(e) {
    e.preventDefault();
    const target = e.target.closest('.diamond');
    if (!target) return;
    touchStartIndex = parseInt(target.getAttribute('data-index'));
}

function handleTouchMoveOrganize(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const elem = document.elementFromPoint(touch.clientX, touch.clientY);
    const targetDiamond = elem?.closest('.diamond');
    if (targetDiamond && touchStartIndex !== null) {
        const targetIndex = parseInt(targetDiamond.getAttribute('data-index'));
        if (targetIndex !== touchStartIndex) {
            const items = [...correctOrder];
            [items[touchStartIndex], items[targetIndex]] = [items[targetIndex], items[touchStartIndex]];
            correctOrder = items;
            renderOrganizeArea(correctOrder);
            touchStartIndex = targetIndex;
        }
    }
}

function handleTouchEndOrganize(e) {
    e.preventDefault();
    touchStartIndex = null;
}

// ---------- JUGADOR 2 (SOLO INTERCAMBIO ENTRE SLOTS) ----------
function setupGameScreen() {
    gameWon = false;
    // Mezclar los colores aleatoriamente para empezar
    currentSlots = [...correctOrder];
    for (let i = currentSlots.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [currentSlots[i], currentSlots[j]] = [currentSlots[j], currentSlots[i]];
    }
    renderTargetSlots();
    updateCounter();
    gameMessage.textContent = '🔁 Arrastra un color sobre otro para intercambiarlos. ¡Puedes hacerlo todas las veces que quieras!';
    gameMessage.classList.remove('win-message');
}

function renderTargetSlots() {
    targetSlotsDiv.innerHTML = '';
    for (let i = 0; i < correctOrder.length; i++) {
        const slot = document.createElement('div');
        slot.className = 'diamond slot';
        const existingColor = currentSlots[i];
        if (existingColor) {
            slot.style.background = `radial-gradient(circle at 30% 30%, rgba(255,255,200,0.9), ${existingColor.color})`;
            slot.textContent = existingColor.emoji;
            slot.setAttribute('data-filled', 'true');
            slot.setAttribute('data-color-name', existingColor.name);
        } else {
            slot.style.background = '#e9e0c7';
            slot.textContent = '❓';
            slot.setAttribute('data-filled', 'false');
        }
        slot.setAttribute('data-slot-index', i);
        
        // Eventos para arrastrar (intercambiar entre slots)
        slot.setAttribute('draggable', 'true');
        slot.addEventListener('dragstart', handleDragStartSlot);
        slot.addEventListener('dragover', handleDragOverSlot);
        slot.addEventListener('drop', handleDropSlot);
        
        // Eventos táctiles para intercambio
        slot.addEventListener('touchstart', handleTouchStartSlot, { passive: false });
        slot.addEventListener('touchmove', handleTouchMoveSlot, { passive: false });
        slot.addEventListener('touchend', handleTouchEndSlot);
        
        targetSlotsDiv.appendChild(slot);
    }
}

// Drag & Drop para intercambiar entre slots
let draggedSlotIndex = null;

function handleDragStartSlot(e) {
    if (gameWon) {
        e.preventDefault();
        return false;
    }
    const target = e.target.closest('.slot');
    if (!target) return;
    draggedSlotIndex = parseInt(target.getAttribute('data-slot-index'));
    e.dataTransfer.setData('text/plain', draggedSlotIndex);
    e.dataTransfer.effectAllowed = 'move';
    target.style.opacity = '0.7';
}

function handleDragOverSlot(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const slot = e.target.closest('.slot');
    if (slot) slot.classList.add('drag-over');
}

function handleDropSlot(e) {
    e.preventDefault();
    if (gameWon) return;
    
    const target = e.target.closest('.slot');
    if (!target) return;
    target.classList.remove('drag-over');
    
    const targetIndex = parseInt(target.getAttribute('data-slot-index'));
    
    if (draggedSlotIndex !== null && draggedSlotIndex !== targetIndex) {
        // Intercambiar colores entre dos slots
        const tempColor = currentSlots[draggedSlotIndex];
        currentSlots[draggedSlotIndex] = currentSlots[targetIndex];
        currentSlots[targetIndex] = tempColor;
        
        renderTargetSlots();
        updateCounter();
        
        // Mensaje de intercambio
        gameMessage.textContent = '🔄 ¡Intercambio realizado! Sigue probando combinaciones.';
        setTimeout(() => {
            if (!gameWon && !gameMessage.classList.contains('win-message')) {
                gameMessage.textContent = '🔁 Arrastra un color sobre otro para intercambiarlos. ¡Sigue intentando!';
            }
        }, 1500);
    }
    
    // Restaurar opacidad
    if (draggedSlotIndex !== null) {
        const oldSlot = document.querySelector(`.slot[data-slot-index="${draggedSlotIndex}"]`);
        if (oldSlot) oldSlot.style.opacity = '1';
    }
    draggedSlotIndex = null;
}

// Touch events para intercambio entre slots (móviles)
let touchDraggedSlot = null;
let touchTargetSlot = null;

function handleTouchStartSlot(e) {
    if (gameWon) return;
    e.preventDefault();
    const target = e.target.closest('.slot');
    if (!target) return;
    touchDraggedSlot = parseInt(target.getAttribute('data-slot-index'));
    target.style.opacity = '0.7';
}

function handleTouchMoveSlot(e) {
    if (gameWon) return;
    e.preventDefault();
    if (touchDraggedSlot !== null) {
        const touch = e.touches[0];
        const elem = document.elementFromPoint(touch.clientX, touch.clientY);
        const targetSlot = elem?.closest('.slot');
        
        // Limpiar highlights anteriores
        document.querySelectorAll('.slot').forEach(s => s.classList.remove('drag-over'));
        
        if (targetSlot) {
            const targetIndex = parseInt(targetSlot.getAttribute('data-slot-index'));
            if (targetIndex !== touchDraggedSlot) {
                targetSlot.classList.add('drag-over');
                touchTargetSlot = targetIndex;
            } else {
                touchTargetSlot = null;
            }
        } else {
            touchTargetSlot = null;
        }
    }
}

function handleTouchEndSlot(e) {
    e.preventDefault();
    if (gameWon) return;
    
    if (touchDraggedSlot !== null && touchTargetSlot !== null && touchDraggedSlot !== touchTargetSlot) {
        // Intercambiar colores
        const tempColor = currentSlots[touchDraggedSlot];
        currentSlots[touchDraggedSlot] = currentSlots[touchTargetSlot];
        currentSlots[touchTargetSlot] = tempColor;
        
        renderTargetSlots();
        updateCounter();
        
        gameMessage.textContent = '🔄 ¡Intercambio realizado! Sigue probando combinaciones.';
        setTimeout(() => {
            if (!gameWon && !gameMessage.classList.contains('win-message')) {
                gameMessage.textContent = '🔁 Arrastra un color sobre otro para intercambiarlos. ¡Sigue intentando!';
            }
        }, 1500);
    }
    
    // Restaurar opacidad
    if (touchDraggedSlot !== null) {
        const oldSlot = document.querySelector(`.slot[data-slot-index="${touchDraggedSlot}"]`);
        if (oldSlot) oldSlot.style.opacity = '1';
    }
    
    // Limpiar highlights
    document.querySelectorAll('.slot').forEach(s => {
        s.classList.remove('drag-over');
        s.style.opacity = '1';
    });
    
    touchDraggedSlot = null;
    touchTargetSlot = null;
}

// Botón verificar (solo muestra cuántos aciertos tiene)
verifyAttemptBtn.addEventListener('click', () => {
    if (gameWon) {
        gameMessage.textContent = '🎉 ¡Ya ganaste! Presiona "Salir al inicio" para jugar de nuevo. 🎉';
        return;
    }
    const correct = countCorrectPositions();
    const total = correctOrder.length;
    
    if (correct === total) {
        // Esto debería haber activado la victoria automática, pero por si acaso
        gameWon = true;
        gameMessage.textContent = '🎉 ¡FELICIDADES! ¡Encontraste la combinación secreta! 🎉';
        gameMessage.classList.add('win-message');
        document.querySelectorAll('.slot').forEach(slot => {
            slot.classList.add('winner-glow');
            setTimeout(() => slot.classList.remove('winner-glow'), 1500);
        });
    } else {
        gameMessage.textContent = `📊 Tienes ${correct} de ${total} colores en la posición correcta. ¡Sigue intercambiando!`;
        gameMessage.classList.remove('win-message');
        
        // Resaltar visualmente los aciertos (pero sin decir cuáles son, solo una animación)
        for (let i = 0; i < currentSlots.length; i++) {
            const slot = document.querySelector(`.slot[data-slot-index="${i}"]`);
            if (slot && currentSlots[i] && currentSlots[i].name === correctOrder[i].name) {
                slot.classList.add('correct-highlight');
                setTimeout(() => slot.classList.remove('correct-highlight'), 800);
            }
        }
        
        setTimeout(() => {
            if (!gameWon && !gameMessage.classList.contains('win-message')) {
                gameMessage.textContent = '🔁 Arrastra un color sobre otro para intercambiarlos. ¡Sigue intentando!';
            }
        }, 2500);
    }
});

// -------------------- FLUJO PRINCIPAL --------------------
function goToScreen(screenName) {
    startScreen.style.display = 'none';
    organizeScreen.style.display = 'none';
    gameScreen.style.display = 'none';
    if (screenName === 'start') startScreen.style.display = 'block';
    if (screenName === 'organize') organizeScreen.style.display = 'block';
    if (screenName === 'game') gameScreen.style.display = 'block';
}

// Selección de dificultad
document.querySelectorAll('.dif-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        currentDifficulty = parseInt(btn.getAttribute('data-diff'));
        startPrepararBtn.style.display = 'block';
        gameMessage.classList.remove('win-message');
    });
});

startPrepararBtn.addEventListener('click', () => {
    if (!currentDifficulty) return;
    const randomColors = getRandomColors(currentDifficulty);
    correctOrder = randomColors;
    renderOrganizeArea(correctOrder);
    goToScreen('organize');
});

// Confirmar organización (jugador 1 termina)
confirmOrganizeBtn.addEventListener('click', () => {
    if (correctOrder.length !== currentDifficulty) return;
    setupGameScreen();
    goToScreen('game');
});

// Botones de regreso
backFromOrganize.addEventListener('click', () => {
    goToScreen('start');
    startPrepararBtn.style.display = 'none';
});
backFromGame.addEventListener('click', () => {
    goToScreen('start');
    startPrepararBtn.style.display = 'none';
});

// Inicial
goToScreen('start');