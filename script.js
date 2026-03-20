const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const spinBtn = document.getElementById('spin-btn');
const pointer = document.getElementById('pointer');
const modal = document.getElementById('modal');
const overlay = document.getElementById('overlay');
const prizeDisplay = document.getElementById('prize-display');

const prizes = ["DUA", "100 Tk", "50 Tk", "10 Tk", "05 Tk", "02 Tk"];
const colors = ["#e74c3c", "#1abc9c", "#9b59b6", "#f1c40f", "#3498db", "#2ecc71"];

const numSegments = prizes.length;
const anglePerSegment = (Math.PI * 2) / numSegments;
let currentRotation = 0;
let lastWin = "";

function drawWheel() {
    ctx.imageSmoothingEnabled = true;
    const radius = canvas.width / 2;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < numSegments; i++) {
        const startAngle = i * anglePerSegment;
        ctx.beginPath();
        ctx.fillStyle = colors[i];
        ctx.moveTo(radius, radius);
        ctx.arc(radius, radius, radius, startAngle, startAngle + anglePerSegment);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.save();
        ctx.translate(radius, radius);
        ctx.rotate(startAngle + anglePerSegment / 2);
        ctx.textAlign = "center";
        ctx.fillStyle = "white";
        ctx.font = "bold 20px Arial";
        ctx.fillText(prizes[i], radius / 1.5, 10);
        ctx.restore();
    }
}

function updatePointerColor() {
    const actualDeg = currentRotation % 360;
    const prizeIndex = Math.floor(((360 - actualDeg + 270) % 360) / 60);
    if (pointer) {
        pointer.style.setProperty('--pointer-color', colors[prizeIndex]);
    }
}

function checkPreviousSpin() {
    if (localStorage.getItem('userHasSpun') === 'true') {
        spinBtn.disabled = true;
        spinBtn.innerText = "You Spun it once";
        spinBtn.style.backgroundColor = "#95a5a6";
        spinBtn.style.cursor = "not-allowed";
    } else {
        spinBtn.disabled = false;
        spinBtn.innerText = "SPIN NOW!";
        spinBtn.style.backgroundColor = "#f39c12";
        spinBtn.style.cursor = "pointer";
    }
}

drawWheel();
checkPreviousSpin();

spinBtn.addEventListener('click', () => {
    if (localStorage.getItem('userHasSpun') === 'true') return;

    spinBtn.disabled = true;

    const rand = Math.random() * 100;
    let targetPrizeIndex;

    if (rand < 50) targetPrizeIndex = 0;
    else if (rand < 80) targetPrizeIndex = 5;
    else if (rand < 93) targetPrizeIndex = 4;
    else targetPrizeIndex = 3;

    const startTime = Date.now();
    const duration = 5000;
    const startRotation = currentRotation % 360;

    const segmentDeg = 360 / numSegments;
    const targetCenterDeg = (targetPrizeIndex * segmentDeg) + (segmentDeg / 2);
    const finalLandingRotation = (360 - targetCenterDeg + 270) % 360;
    const extraSpins = 360 * 8;
    const totalRotationToMove = extraSpins + (finalLandingRotation - startRotation + 360) % 360;

    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const easeOut = 1 - Math.pow(1 - progress, 4);
        currentRotation = startRotation + (totalRotationToMove * easeOut);

        canvas.style.transform = `rotate(${currentRotation}deg)`;
        updatePointerColor();

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            localStorage.setItem('userHasSpun', 'true');
            lastWin = prizes[targetPrizeIndex];

            if (lastWin === "DUA") {
                prizeDisplay.innerHTML = `
                    UNLIMITED DUA!✨<br>
                    TAQABBALALLAHU MINNA WA MINKUM 🌙✨<br>
                    <hr style="border: 0; border-top: 1px solid #eee; margin: 15px 0;">
                    <p style="font-size: 15px; color: #555; font-weight: normal; line-height: 1.4;">
                        Take a <b>Screenshot</b> of this, then send me and <br> 
                        Click Below to see the Eid Card! 📩
                    </p>`;
            } else {
                prizeDisplay.innerHTML = `
                    ALHAMDULILLAH! 😇<br>
                    YOU HAVE GOT ${lastWin} SALAMI ✨<br>
                    <hr style="border: 0; border-top: 1px solid #eee; margin: 15px 0;">
                    <p style="font-size: 15px; color: #555; font-weight: normal; line-height: 1.4;">
                        To claim your Salami, take a <b>Screenshot</b> and <br> 
                        send it to my <b>WhatsApp</b>! 📩
                    </p>`;
            }
            modal.style.display = 'block';
            overlay.style.display = 'block';
        }
    }
    requestAnimationFrame(animate);
});

// Reset Logic (Key R for testing)
document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === 'r') {
        localStorage.removeItem('userHasSpun');
        checkPreviousSpin();
    }
});

// WhatsApp Redirection & Image Logic on Accept
function closeModal() {
    if (lastWin === "DUA") {
        modal.style.display = 'none';
        overlay.style.display = 'none';
        document.getElementById('dua-image-container').style.display = 'flex';
        checkPreviousSpin();
    } else {
        const myPhone = "+8801770558238";
        let customMessage = `Eid Mubarak! 🌙 I've won ${lastWin} Salami from your wheel! 💸`;
        const whatsappUrl = `https://wa.me/${myPhone}?text=${encodeURIComponent(customMessage)}`;

        modal.style.display = 'none';
        overlay.style.display = 'none';
        checkPreviousSpin();
        window.open(whatsappUrl, '_blank');
    }
}