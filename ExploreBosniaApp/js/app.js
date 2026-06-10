
let map;
let currentMarker = null;
let currentMatches = [];
let currentIndex = 0;

const MAPBOX_TOKEN = 'pk.eyJ1IjoiZXhhbXBsZSIsImEiOiJjbGp4eHh4eHgifQ.example';

function initMap() {
    if (MAPBOX_TOKEN === 'pk.eyJ1IjoiZXhhbXBsZSIsImEiOiJjbGp4eHh4eHgifQ.example') {
        console.warn('⚠️ Upozorenje: Niste zamijenili Mapbox token! Registrujte se na mapbox.com za besplatni token.');
        document.getElementById('map').innerHTML = '<div style="display: flex; align-items: center; justify-content: center; height: 100%; background: #1a2a2a; color: #9CA3AF; text-align: center; padding: 20px;">🗺️ Mapbox token missing. Register at mapbox.com for free token.</div>';
        return;
    }
    
    mapboxgl.accessToken = MAPBOX_TOKEN;
    map = new mapboxgl.Map({
        container: 'map',
        style: 'mapbox://styles/mapbox/outdoors-v12',
        center: [17.5, 44.0],
        zoom: 7
    });
    
    map.addControl(new mapboxgl.NavigationControl());
}

function clearMarker() {
    if (currentMarker) {
        currentMarker.remove();
        currentMarker = null;
    }
}

function addMarker(lng, lat, name) {
    clearMarker();
    
    if (!map) return;
    
    currentMarker = new mapboxgl.Marker({ color: '#FF4444' })
        .setLngLat([lng, lat])
        .setPopup(new mapboxgl.Popup().setHTML(`<b>${name}</b><br>✨ AI preporučena destinacija`))
        .addTo(map);
    
    map.flyTo({ center: [lng, lat], zoom: 11 });
}

function displayCurrentMatch() {
    const dest = currentMatches[currentIndex];
    if (!dest) return;
    
    const medal = currentIndex === 0 ? '🥇' : (currentIndex === 1 ? '🥈' : '🥉');
    
    const resultDiv = document.getElementById('resultSection');
    resultDiv.classList.remove('hidden');
    
    const historyItems = dest.history ? dest.history.map(item => `<li>${item}</li>`).join('') : '<li>No specific historical sites listed</li>';
    const natureItems = dest.nature ? dest.nature.map(item => `<li>${item}</li>`).join('') : '<li>Beautiful natural surroundings</li>';
    
    resultDiv.innerHTML = `
        <div class="result-header">
            <div class="result-title-row">
                <span class="medal">${medal}</span>
                <div class="match-badge">🎯 ${dest.match_percent}%</div>
                <h2>${dest.name}</h2>
            </div>
        </div>
        <div class="progress-bar-container">
            <div class="progress-label">
                <span>How well it matches your request</span>
                <span>${dest.match_percent}%</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${dest.match_percent}%;"></div>
            </div>
        </div>
        <div class="result-description">
            <p>${dest.description}</p>
        </div>
        <div class="result-details">
            <div class="detail-block">
                <h4><i class="fas fa-landmark"></i> 🏛️ Historical Sites</h4>
                <ul>${historyItems}</ul>
            </div>
            <div class="detail-block">
                <h4><i class="fas fa-tree"></i> 🌿 Nature & Wildlife</h4>
                <ul>${natureItems}</ul>
            </div>
            <div class="detail-block">
                <h4><i class="fas fa-hotel"></i> 🏡 Accommodation</h4>
                <p>${dest.accommodation}</p>
            </div>
            <div class="budget-info">
                <i class="fas fa-euro-sign"></i> ${dest.budget_status}
            </div>
            <div class="verdict">
                <i class="fas fa-lightbulb"></i> <strong>💡 AI Recommendation</strong><br>
                ${dest.verdict}
            </div>
        </div>
    `;
    
    addMarker(dest.coordinates[0], dest.coordinates[1], dest.name);
    updateShowMoreButton();
}

function updateShowMoreButton() {
    const showMoreBtn = document.getElementById('showMoreBtn');
    const counterDiv = document.getElementById('matchesCounter');
    
    if (!showMoreBtn) return;
    
    if (currentIndex + 1 >= currentMatches.length) {
        showMoreBtn.innerHTML = '<i class="fas fa-plus-circle"></i> New Chat';
        showMoreBtn.onclick = () => resetChat();
        if (counterDiv) {
            counterDiv.innerHTML = `Showing ${currentIndex + 1} of ${currentMatches.length} matches · No more results`;
        }
    } else {
        showMoreBtn.innerHTML = '<i class="fas fa-arrow-down"></i> Show More';
        showMoreBtn.onclick = () => {
            currentIndex++;
            displayCurrentMatch();
        };
        if (counterDiv) {
            counterDiv.innerHTML = `Showing ${currentIndex + 1} of ${currentMatches.length} matches · Click Show More for next`;
        }
    }
}

async function searchWithAI(promptText) {
    const resultDiv = document.getElementById('resultSection');
    resultDiv.classList.remove('hidden');
    resultDiv.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i><br>AI is finding the perfect place for you...</div>';
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        currentMatches = [
            {
                name: "Mostar - Stari grad",
                coordinates: [17.8078, 43.3438],
                match_percent: 94,
                description: "Mostar je poznat po starom mostu, orijentalnoj arhitekturi i živopisnoj čaršiji. Grad koji spaja istok i zapad, bogat historijom i kulturom.",
                history: [
                    "Stari most - simbol Mostara, UNESCO svjetska baština",
                    "Koski Mehmed Pašina džamija - sa pogledom na most",
                    "Biscevica kuća - osmanska arhitektura (16. vijek)"
                ],
                nature: [
                    "Vrelo Bune - izvor rijeke Bune, Blagaj (12km od Mostara)",
                    "Rijeka Neretva - šetnja uz obalu, čamci",
                    "Planina Velež - planinarenje i panoramski pogledi"
                ],
                accommodation: "Hotel Mostar (€100/noć), Pansion Neretva (€70/noć), Hostel Mostar (€30/noć)",
                budget_status: "Budget fits well - 3 nights in Hotel Mostar costs €300, within range",
                verdict: "Mostar je idealan za ljubitelje historije i kulture. Stari most i autentična hrana su posebna iskustva."
            },
            {
                name: "Konjic - Boračko jezero",
                coordinates: [17.9606, 43.6542],
                match_percent: 78,
                description: "Smješten u srcu Hercegovine, Konjic je poznat po netaknutoj prirodi, ledničkom Boračkom jezeru i bogatoj historiji.",
                history: [
                    "Tito's Bunker - podzemna vojna baza iz Hladnog rata (€15)",
                    "Stari kameni most na Neretvi - 16. vijek",
                    "Stećci - srednjovjekovni nadgrobni spomenici (UNESCO)"
                ],
                nature: [
                    "Boračko jezero - ledničko jezero za kupanje, šetnju i kajak",
                    "Rijeka Neretva - rafting, kajak, ribolov",
                    "Životinje: jeleni, vidre, orlovi, divlje svinje"
                ],
                accommodation: "Villa Boračko Lake (€120/noć), Hotel Konjic (€95/noć), Etno selo Lukomir (€90/noć)",
                budget_status: "3 nights in Hotel Konjic costs €285, leaving budget for food and activities",
                verdict: "Konjic savršeno spaja historiju, prirodu i miran ljetnikovac. Boračko jezero je udaljeno samo 15 minuta vožnje."
            },
            {
                name: "Jajce - Plivsko jezero",
                coordinates: [17.2698, 44.3421],
                match_percent: 71,
                description: "Jajce je grad muzej, poznat po slapu Plive, starom gradu i prelijepim jezerima. Savršena kombinacija historije i prirode.",
                history: [
                    "Plivski vodopad - jedini vodopad u centru grada (21m visine)",
                    "Jajačka tvrđava - kraljevska prijestolnica srednjovjekovne Bosne",
                    "Katakombe - podzemna crkva iz 15. vijeka"
                ],
                nature: [
                    "Plivska jezera - veliko i malo jezero, šetnja, kupanje",
                    "Mlinčići - tradicionalni vodeni mlinovi na Plivi",
                    "Životinje: patke, labudovi, lisice, mnoge ptice"
                ],
                accommodation: "Hotel Plivsko jezero (€75/noć), Etno selo Jajce (€60/noć), Apartmani centar (€50/noć)",
                budget_status: "Most affordable option - 3 nights from €150, well below budget",
                verdict: "Jajce je odličan izbor ako tražite historiju, prirodu i jeftin smještaj. Plivski vodopad i jezera su posebna atrakcija."
            }
        ];
        
        currentIndex = 0;
        displayCurrentMatch();
        
    } catch (error) {
        console.error('Error:', error);
        resultDiv.innerHTML = '<div class="loading"><i class="fas fa-exclamation-triangle"></i><br>Something went wrong. Please try again.</div>';
    }
}

function resetChat() {
    document.getElementById('promptInput').value = '';
    document.getElementById('resultSection').classList.add('hidden');
    clearMarker();
    if (map) {
        map.flyTo({ center: [17.5, 44.0], zoom: 7 });
    }
    currentMatches = [];
    currentIndex = 0;
    
    const showMoreBtn = document.getElementById('showMoreBtn');
    if (showMoreBtn) {
        showMoreBtn.innerHTML = '<i class="fas fa-arrow-down"></i> Show More';
        showMoreBtn.onclick = () => {
            if (currentMatches.length > 0 && currentIndex + 1 < currentMatches.length) {
                currentIndex++;
                displayCurrentMatch();
            }
        };
    }
}

function shareResults() {
    const prompt = document.getElementById('promptInput').value.trim();
    if (navigator.share) {
        navigator.share({
            title: 'ExploreBosnia',
            text: prompt ? `My Bosnia travel request: "${prompt}"` : 'Check out ExploreBosnia - AI travel guide for Bosnia!',
            url: window.location.href
        }).catch(() => {});
    } else {
        navigator.clipboard.writeText(prompt ? `ExploreBosnia - "${prompt}"` : 'ExploreBosnia - Discover Bosnia with AI');
        alert('📋 Copied to clipboard!');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initMap();
    
    if (map) {
        map.on('load', () => {
            console.log('Mapa učitana');
        });
    }
    
    const exploreBtn = document.getElementById('exploreBtn');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', () => {
            const prompt = document.getElementById('promptInput').value.trim();
            if (!prompt) {
                alert('🔍 Please describe what you are looking for in Bosnia!');
                return;
            }
            searchWithAI(prompt);
        });
    }
    
    const newChatBtn = document.getElementById('newChatBtn');
    if (newChatBtn) {
        newChatBtn.addEventListener('click', resetChat);
    }
    
    const shareBtn = document.getElementById('shareBtn');
    if (shareBtn) {
        shareBtn.addEventListener('click', shareResults);
    }
    
    const promptInput = document.getElementById('promptInput');
    if (promptInput) {
        promptInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                document.getElementById('exploreBtn').click();
            }
        });
    }
});