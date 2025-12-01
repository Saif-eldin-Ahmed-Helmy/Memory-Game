const duration = 1000;
const blocksContainer = document.getElementById("game-blocks-container");
const triesElement = document.querySelector('.tries span');
const timeElement = document.querySelector('.time span');

let previewDuration = 3;
let matchedPairs = 0;
let totalPairs = 10;
let gameTimerInterval;

let countries = [
  "Egypt", "Japan", "Brazil", "Canada", "Germany", 
  "Australia", "India", "France", "Mexico", "South-Africa"
];


// 1. Prepare Deck
let cardsArray = [...countries, ...countries]; // Duplicate
shuffle(cardsArray); // Shuffle

// 2. Generate HTML
cardsArray.forEach(country => {
    blocksContainer.innerHTML += `
        <div class="game-card" data-flag="${country}">
            <div class="face front"></div>
            <div class="face back">
                <img src="images/${country}-flag.png" alt="${country}">
            </div>
        </div>
    `;
});

// Select generated blocks
const blocks = document.querySelectorAll('.game-card');

// Lock the board initially so user can't click before starting
blocksContainer.classList.add('no-clicking');

// 1. Called when user clicks "Start Game" button
function initGame() {
    // Hide Start Screen
    document.getElementById('start-screen').classList.add('hidden');

    // Show all cards (Memorize Phase)
    blocks.forEach(block => block.classList.add('is-flipped'));

    // Start Countdown
    let countdownInterval = setInterval(() => {
        timeElement.innerHTML = `Memorize: ${previewDuration}`;
        
        if (previewDuration === 0) {
            clearInterval(countdownInterval);
            startRealGame(); 
        }
        previewDuration--;
    }, 1000);
}

// 2. Called after Memorize phase ends
function startRealGame() {
    // Flip cards back (Hide them)
    blocks.forEach(block => block.classList.remove('is-flipped'));
    
    // Unlock board
    blocksContainer.classList.remove('no-clicking');
    
    // Reset Timer Text & Start Real Timer
    timeElement.innerHTML = 0;
    let seconds = 0;
    
    gameTimerInterval = setInterval(() => {
        seconds++;
        timeElement.innerHTML = seconds;
    }, 1000);
}

// 3. Click Event Listeners
blocks.forEach(block => {
    block.addEventListener('click', function () {
        flipBlock(block);
    });
});

// 4. Flip Logic
function flipBlock(selectedBlock) {
    selectedBlock.classList.add('is-flipped');

    let allFlippedBlocks = Array.from(blocks).filter(flippedBlock => flippedBlock.classList.contains('is-flipped'));

    if (allFlippedBlocks.length === 2) {
        stopClicking();
        checkMatchedBlocks(allFlippedBlocks[0], allFlippedBlocks[1]);
    }
}

// 5. Check Matches
function checkMatchedBlocks(firstBlock, secondBlock) {
    if (firstBlock.dataset.flag === secondBlock.dataset.flag) {
        
        // Match Found
        firstBlock.classList.remove('is-flipped');
        secondBlock.classList.remove('is-flipped');

        firstBlock.classList.add('has-match');
        secondBlock.classList.add('has-match');

        playSound('success');

        // Check for Win
        matchedPairs++;
        if (matchedPairs === totalPairs) {
            endGame();
        }

    } else {
        // No Match
        triesElement.innerHTML = parseInt(triesElement.innerHTML) + 1;

        setTimeout(() => {
            firstBlock.classList.remove('is-flipped');
            secondBlock.classList.remove('is-flipped');
        }, duration);

        playSound('fail');
    }
}

// 6. Stop Clicking Helper (prevents clicking >2 cards)
function stopClicking() {
    blocksContainer.classList.add('no-clicking');
    setTimeout(() => {
        blocksContainer.classList.remove('no-clicking');
    }, duration);
}

// 7. End Game Logic
function endGame() {
    clearInterval(gameTimerInterval);
    let finalTime = timeElement.innerHTML;
    
    // Update and Show Game Over Screen
    document.querySelector('.final-time').innerHTML = finalTime + "s";
    document.getElementById('game-over-screen').classList.remove('hidden');
    
    playSound('success');
}

// 8. Audio Helper (Fixes overlap bug)
function playSound(type) {
    const audio = document.getElementById(type);
    audio.pause();
    audio.currentTime = 0;
    audio.play();
}

// 9. Shuffle Helper (Fisher-Yates)
function shuffle(array) {
    let current = array.length, temp, random;
    while (current > 0) {
        random = Math.floor(Math.random() * current);
        current--;
        temp = array[current];
        array[current] = array[random];
        array[random] = temp;
    }
    return array;
}