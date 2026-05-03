let scores = { rouge: 50, vert: 50, jaune: 50, bleu: 50 };
let currentStep = 0;
let wiggleTimer = null;
let myChart = null;

window.addEventListener('load', () => {
    runStartupSequence();
});

function runStartupSequence() {
    const hub = document.getElementById('central-hub');
    const zh = document.getElementById('zone-haut');
    const zc = document.getElementById('zone-centre');
    const zb = document.getElementById('zone-bas');

    setTimeout(() => {
        document.getElementById('start-logo').style.display = "none";
        document.getElementById('bg-image').style.display = "block";
        hub.style.display = "block"; 
        zh.innerHTML = "<span class='title-bold'>MAATMA Demo</span>";
    }, 1500);

    setTimeout(() => {
        zc.innerHTML = "<span class='phrase-bold'>trouve ton Equilibre</span>";
    }, 3000);

    setTimeout(() => {
        zc.innerHTML += "<br><span class='phrase-bold'>et crée ton Bonheur</span>";
        zb.innerHTML = '<img src="maatma_priestress.jpg" class="priestress-mini sphere-active">';
    }, 4200);

    setTimeout(() => {
        window.showMenuDepart();
    }, 6500);
}

function clearHub() {
    document.getElementById('zone-haut').innerHTML = "";
    document.getElementById('zone-centre').innerHTML = "";
    document.getElementById('zone-bas').innerHTML = "";
    document.getElementById('chart-wrapper').style.display = "none";
    document.getElementById('phylactere').style.display = "none";
}

window.sauvegarderBilan = function() {
    try {
        localStorage.setItem('maatma_archive', JSON.stringify(scores));
    } catch (e) {
        console.error("Échec de la sauvegarde locale.");
    }
};

window.chargerAncienBilan = function() {
    try {
        const archive = localStorage.getItem('maatma_archive');
        if (archive) {
            scores = JSON.parse(archive);
            window.renderAnalysisScreen1();
        } else {
            alert("Aucune archive locale détectée sur cet appareil. Veuillez initier un nouveau bilan.");
        }
    } catch (e) {
        alert("Erreur technique lors de la lecture de la mémoire locale.");
    }
};

window.showMenuDepart = function() {
    clearHub();
    document.getElementById('zone-centre').innerHTML = '<img src="maatma_priestress.jpg" class="priestress-mini">';
    document.getElementById('zone-haut').innerHTML = '<button onclick="event.stopPropagation(); window.startDiagnostic()">nouveau bilan</button>';
    document.getElementById('zone-bas').innerHTML = '<button onclick="event.stopPropagation(); window.chargerAncienBilan()">ancien bilan</button>';
};

window.startDiagnostic = function() {
    clearHub();
    document.querySelectorAll('.sphere').forEach(s => { 
        s.style.display = "block"; 
        s.style.background = ""; 
    });
    currentStep = 0;
    executeStepSequence();
};

window.userAdjust = function(el) { 
    clearInterval(wiggleTimer); 
    document.getElementById('value-display').innerText = el.value + " %"; 
};

window.validateStep = function(id) {
    clearInterval(wiggleTimer);
    const val = document.getElementById('slider').value;
    const colCode = document.getElementById(`sphere-${id}`).getAttribute('data-color');
    
    const colorRGB = { 'rouge': '244, 67, 54', 'vert': '76, 175, 80', 'jaune': '255, 235, 59', 'bleu': '33, 150, 243' };
    
    scores[colCode] = parseInt(val);
    document.getElementById(`sphere-${id}`).classList.remove('sphere-active');
    document.getElementById(`sphere-${id}`).style.background = `rgba(${colorRGB[colCode]}, ${val/100})`;
    
    currentStep++;
    executeStepSequence();
};

function executeStepSequence() {
    const order = ['sud', 'ouest', 'est', 'nord'];
    const textMap = { 
        'sud': "Évalue en % <br> ton amour de soi", 
        'ouest': "Évalue en % <br> ta paix intérieure", 
        'est': "Évalue en % <br> ta Joie de vivre", 
        'nord': "Évalue en % <br> ton Equilibre personnel" 
    };

    if (currentStep < order.length) {
        const id = order[currentStep];
        document.querySelectorAll('.sphere').forEach(sp => sp.classList.remove('sphere-active'));
        document.getElementById(`sphere-${id}`).classList.add('sphere-active');

        document.getElementById('zone-haut').innerHTML = `<strong>${textMap[id]}</strong>`;
        document.getElementById('zone-centre').innerHTML = `<div id="value-display">50 %</div><input type="range" id="slider" min="0" max="100" value="50" oninput="window.userAdjust(this)">`;
        document.getElementById('zone-bas').innerHTML = `<button onclick="event.stopPropagation(); window.validateStep('${id}')">VALIDER</button>`;
        
        runMechanicalWiggle();
    } else {
        window.sauvegarderBilan();
        window.renderAnalysisScreen1();
    }
}

function runMechanicalWiggle() {
    const s = document.getElementById('slider');
    let dir = 1; clearInterval(wiggleTimer);
    
    // Correction : Mouvement ralenti et adouci (amplitude 45-55, incrément de 1)
    wiggleTimer = setInterval(() => {
        let v = parseInt(s.value);
        if (v >= 55) dir = -1; 
        if (v <= 45) dir = 1; 
        s.value = v + dir;
        document.getElementById('value-display').innerText = s.value + " %";
    }, 60);
}

window.toggleInfo = function(e) {
    e.stopPropagation();
    const p = document.getElementById('phylactere');
    p.style.display = p.style.display === "none" ? "block" : "none";
};

window.renderAnalysisScreen1 = function() {
    clearHub();
    document.querySelectorAll('.sphere').forEach(s => s.style.display = "none");
    
    document.getElementById('chart-wrapper').style.display = "block";
    
    document.getElementById('zone-haut').innerHTML = `<div class="btn-info" onclick="window.toggleInfo(event)">i</div>`;
    document.getElementById('zone-bas').innerHTML = `<button class="btn-suite" onclick="event.stopPropagation(); window.renderAnalysisScreen2()">SUITE</button>`;

    if (typeof Chart !== 'undefined') {
        const ctx = document.getElementById('radarChart').getContext('2d');
        if (myChart) myChart.destroy();
        myChart = new Chart(ctx, {
            type: 'radar',
            data: {
                // Correction : Ordre géométrique strict (12h, 3h, 6h, 9h) = (Nord, Est, Sud, Ouest)
                labels: ['Équilibre', 'Joie', 'Amour', 'Paix'],
                datasets: [{ 
                    data: [scores.bleu, scores.jaune, scores.rouge, scores.vert], 
                    backgroundColor: 'rgba(33, 150, 243, 0.2)', 
                    borderColor: '#2196F3' 
                }]
            },
            options: { 
                scales: { 
                    r: { 
                        min: 0, 
                        max: 100, 
                        ticks: { display: false },
                        pointLabels: { display: false } 
                    } 
                }, 
                plugins: { legend: { display: false } } 
            }
        });
    }
};

window.renderAnalysisScreen2 = function() {
    clearHub(); 
    
    const score = (scores.rouge + scores.vert + scores.jaune + scores.bleu) / 4;
    document.getElementById('zone-haut').innerHTML = `<span class='phrase-bold'>Score de Bonheur : ${score}%</span>`;

    let msg = "";
    if (score > 75) msg = "<strong>Haute fonctionnalité.</strong><br>Système de régulation robuste.<br>Homéostasie stabilisée à un niveau élevé.";
    else if (score >= 51) msg = "<strong>Équilibre fonctionnel.</strong><br>Stabilité globale du système.<br>Indicateurs de régulation dans la norme.";
    else if (score >= 36) msg = "<strong>Déficit de régulation.</strong><br>Instabilité du système.<br>Consommation accrue des réserves énergétiques.";
    else msg = "<strong>Rupture d'homéostasie.</strong><br>Épuisement des réserves de régulation.<br>État de fatigue systémique.";

    document.getElementById('zone-centre').innerHTML = `<div class='message-clinique'>${msg}</div>`;
    document.getElementById('zone-bas').innerHTML = `<button onclick="event.stopPropagation(); window.renderAnalysisScreen3()">SUITE</button>`;
};

window.renderAnalysisScreen3 = function() {
    clearHub();
    document.getElementById('zone-haut').innerHTML = "<span class='title-bold'>CONSEILS</span>";
    document.getElementById('zone-centre').innerHTML = "<span class='phrase-bold'>En cours de<br>développement</span>";
    document.getElementById('zone-bas').innerHTML = `<button onclick="event.stopPropagation(); window.showMenuDepart()">Retour Menu</button>`;
};