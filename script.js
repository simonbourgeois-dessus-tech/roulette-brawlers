const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");
const spinBtn = document.getElementById("spin-btn");
const winnerDisplay = document.getElementById("winner-display");

const brawlerSelect = document.getElementById("brawler-select");
const addBtn = document.getElementById("add-btn");
const addAllBtn = document.getElementById("add-all-btn");
const clearBtn = document.getElementById("clear-btn");
const brawlerListHTML = document.getElementById("brawler-list");

// --- BASE DE DONNÉES DE TES CAPTURES D'ÉCRAN ---
const ALL_BRAWLERS = {
    "Ultra Legendary": [
        "Kaze", "Sirius"
    ],
    "Legendary": [
        "Amber", "Chester", "Cordelius", "Crow", "Draco", "Kenji", 
        "Kit", "Leon", "Meg", "Pierce", "Sandy", "Spike", "Surge"
    ],
    "Mythique": [
        "Alli", "Buster", "Byron", "Charlie", "Chuck", "Clancy", 
        "Damian", "Doug", "Eve", "Fang", "Finx", "Gene", 
        "Gigi", "Glowy", "Gray", "Jae-Yong", "Janet", "Juju", 
        "Lily", "Lou", "Lumi", "Max", "Melodie", "Mico", 
        "Mina", "Moe", "Mortis", "Mr. P", "Najia", "Ollie", 
        "Otis", "Ruffs", "Squeak", "Starr Nova", "Tara", "Ziggy"
    ],
    "Épique": [
        "Angelo", "Ash", "Bea", "Belle", "Berry", "Bibi", 
        "Bo", "Bolt", "Bonnie", "Buzz", "Colette", "Edgar", 
        "Emz", "Frank", "Gale", "Griff", "Grom", "Hank", 
        "Larry & Lawrie", "Lola", "Lou", "Mandy", "Maisie", 
        "Meeple", "Nani", "Pam", "Pearl", "Piper", "Sam", 
        "Shade", "Stu", "Trunk"
    ],
    "Super Rare": [
        "8-Bit", "Carl", "Darryl", "Dynamike", "Gus", 
        "Jacky", "Jessie", "Penny", "Rico", "Tick"
    ],
    "Rare": [
        "Barley", "Brock", "Bull", "Colt", "El Primo", 
        "Nita", "Poco", "Rosa"
    ],
    "Starting Brawler": [
        "Shelly"
    ]
};

// Couleurs associées aux raretés tirées de l'interface graphique
const rarityColors = {
    "Ultra Legendary": "#ff6b00", // Orange vibrant
    "Legendary": "#f1c40f",       // Jaune
    "Mythique": "#ff4757",        // Rouge/Rose bordeaux
    "Épique": "#a55eea",          // Violet
    "Super Rare": "#54a0ff",      // Bleu
    "Rare": "#2ed573",            // Vert
    "Starting Brawler": "#00d2d3" // Cyan
};

// Liste de départ visible directement sur la roue
let items = [
    { name: "Shelly", rarity: "Starting Brawler" },
    { name: "Kaze", rarity: "Ultra Legendary" },
    { name: "Sirius", rarity: "Ultra Legendary" },
    { name: "Spike", rarity: "Legendary" },
    { name: "Mortis", rarity: "Mythique" },
    { name: "Edgar", rarity: "Épique" }
];

let currentAngle = 0;
let isSpinning = false;

// --- DYNAMISATION DU MENU SELECT ---
function initSelectMenu() {
    brawlerSelect.innerHTML = "";
    
    for (const [rarity, brawlers] of Object.entries(ALL_BRAWLERS)) {
        const optgroup = document.createElement("optgroup");
        
        let emoji = "🟢";
        if(rarity === "Super Rare") emoji = "🔵";
        if(rarity === "Épique") emoji = "🟣";
        if(rarity === "Mythique") emoji = "🔮";
        if(rarity === "Legendary") emoji = "✨";
        if(rarity === "Ultra Legendary") emoji = "👑";
        if(rarity === "Starting Brawler") emoji = "⚪";
        
        optgroup.label = `${emoji} ${rarity}`;
        optgroup.className = `rare-${rarity.toLowerCase().replace(/ /g, "-").replace(/é/g, "e")}`;

        brawlers.sort().forEach(name => {
            const option = document.createElement("option");
            option.value = name;
            option.textContent = name;
            option.dataset.rarity = rarity;
            optgroup.appendChild(option);
        });

        brawlerSelect.appendChild(optgroup);
    }
}

// --- DESSIN DE LA ROUE ---
function drawWheel() {
    const radius = canvas.width / 2;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const numSegments = items.length;

    if (numSegments === 0) {
        ctx.beginPath();
        ctx.arc(radius, radius, radius, 0, 2 * Math.PI);
        ctx.fillStyle = "#222";
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "16px Arial";
        ctx.textAlign = "center";
        ctx.fillText("La roue est vide ! Ajoute des brawlers.", radius, radius);
        return;
    }

    const segmentAngle = (2 * Math.PI) / numSegments;

    for (let i = 0; i < numSegments; i++) {
        const angle = currentAngle + i * segmentAngle;
        
        ctx.beginPath();
        ctx.moveTo(radius, radius);
        ctx.arc(radius, radius, radius, angle, angle + segmentAngle);
        ctx.closePath();
        
        ctx.fillStyle = rarityColors[items[i].rarity] || "#fff";
        ctx.fill();
        
        ctx.strokeStyle = "#161625";
        ctx.lineWidth = numSegments > 50 ? 0.6 : 2;
        ctx.stroke();

        // Texte masqué au-delà de 40 segments pour préserver la clarté
        if (numSegments <= 40) {
            ctx.save();
            ctx.translate(radius, radius);
            ctx.rotate(angle + segmentAngle / 2);
            ctx.fillStyle = "#000000"; // Écrit en noir sur la couleur vive
            const fontSize = numSegments > 20 ? "11px" : "14px";
            ctx.font = `bold ${fontSize} Arial`;
            ctx.textAlign = "right";
            ctx.fillText(items[i].name, radius - 20, 5); 
            ctx.restore();
        }
    }
    
    // Pastille centrale si la roue est très chargée
    if (numSegments > 40) {
        ctx.beginPath();
        ctx.arc(radius, radius, 40, 0, 2 * Math.PI);
        ctx.fillStyle = "#161625";
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";
        ctx.fillText(`${numSegments} Brawlers`, radius, radius + 4);
    }
}

// --- RENDU DU PANNEAU DE CONTRÔLE ---
function updateInterface() {
    drawWheel();
    brawlerListHTML.innerHTML = "";

    items.forEach((brawler, index) => {
        const li = document.createElement("li");
        li.style.borderLeftColor = rarityColors[brawler.rarity];
        
        let rarityClass = `tag-${brawler.rarity.toLowerCase().replace(/ /g, "-").replace(/é/g, "e")}`;

        li.innerHTML = `
            <span class="brawler-name ${rarityClass}">${brawler.name} <small style="color:#aaa; font-size:10px;">(${brawler.rarity})</small></span>
            <button class="delete-btn" onclick="deleteBrawler(${index})">X</button>
        `;
        brawlerListHTML.appendChild(li);
    });
}

function addBrawler() {
    if (isSpinning) return;
    const selectedOption = brawlerSelect.options[brawlerSelect.selectedIndex];
    if(!selectedOption) return;

    const name = selectedOption.value;
    const rarity = selectedOption.dataset.rarity;

    if (items.some(item => item.name === name)) {
        alert(`${name} est déjà présent sur la roue !`);
        return;
    }

    items.push({ name: name, rarity: rarity });
    updateInterface();
}

function addAllBrawlers() {
    if (isSpinning) return;
    items = [];
    for (const [rarity, brawlers] of Object.entries(ALL_BRAWLERS)) {
        brawlers.forEach(name => {
            items.push({ name: name, rarity: rarity });
        });
    }
    updateInterface();
}

function clearAll() {
    if (isSpinning) return;
    items = [];
    updateInterface();
}

window.deleteBrawler = function(index) {
    if (isSpinning) return;
    items.splice(index, 1);
    updateInterface();
};

// --- MÉCANIQUE DU TIRAGE (SPIN) ---
function spin() {
    if (isSpinning) return;
    if (items.length < 2) {
        winnerDisplay.textContent = "Il faut au moins 2 Brawlers pour lancer !";
        return;
    }

    isSpinning = true;
    winnerDisplay.textContent = "Le tirage est en cours...";

    const spinTurns = 6 + Math.random() * 5; 
    const targetAngleChange = spinTurns * 2 * Math.PI;
    
    let startTime = null;
    const duration = 4500; 

    function animate(currentTime) {
        if (!startTime) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        
        const progress = Math.min(timeElapsed / duration, 1);
        const easeOutProgress = 1 - Math.pow(1 - progress, 4); 

        const angleValue = easeOutProgress * targetAngleChange;
        currentAngle = angleValue % (2 * Math.PI);

        drawWheel();

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            isSpinning = false;
            determineWinner();
        }
    }
    requestAnimationFrame(animate);
}

function determineWinner() {
    const numSegments = items.length;
    const segmentAngle = (2 * Math.PI) / numSegments;
    const centerOfArrow = 3 * Math.PI / 2;
    
    let winningIndex = Math.floor((centerOfArrow - currentAngle + 2 * Math.PI) % (2 * Math.PI) / segmentAngle);
    winningIndex = (winningIndex + numSegments) % numSegments;

    const winner = items[winningIndex];
    winnerDisplay.textContent = `🎰 Résultat : ${winner.name} (${winner.rarity}) !`;
}

// Événements
addBtn.addEventListener("click", addBrawler);
addAllBtn.addEventListener("click", addAllBrawlers);
clearBtn.addEventListener("click", clearAll);
spinBtn.addEventListener("click", spin);

// Initialisation générale
initSelectMenu();
updateInterface();