let map;
let currentMarker = null;
let currentMatches = [];
let currentIndex = 0;

const MAPBOX_TOKEN = 'pk.eyJ1IjoiZGVuaXMyNzg4IiwiYSI6ImNtc2lwOW56dTBjdmgyenNnOGljazJibngifQ.J1IbY9dPYevIR08hH8lqFg';

function initMap() {
    if (MAPBOX_TOKEN === 'pk.eyJ1IjoiZXhhbXBsZSIsImEiOiJjbGp4eHh4eHgifQ.example') {
        console.warn('⚠️ Missing Mapbox token. Get free token at mapbox.com');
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
        .setPopup(new mapboxgl.Popup().setHTML(`<b>${name}</b><br>✨ AI recommended destination`))
        .addTo(map);
    
    map.flyTo({ center: [lng, lat], zoom: 11 });
}

function showToast(message, duration = 2000) {
    const toast = document.getElementById('toastMessage');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

function displayCurrentMatch() {
    const dest = currentMatches[currentIndex];
    if (!dest) {
        console.log('No destination found at index:', currentIndex);
        return;
    }
    
    console.log('Displaying destination:', dest.name);
    
    const medal = currentIndex === 0 ? '🥇' : (currentIndex === 1 ? '🥈' : '🥉');
    
    const resultDiv = document.getElementById('resultSection');
    resultDiv.classList.remove('hidden');
    
    const historyItems = dest.history && dest.history.length > 0 
        ? dest.history.map(item => `<li>${item}</li>`).join('') 
        : '<li>No historical sites listed</li>';
    const natureItems = dest.nature && dest.nature.length > 0 
        ? dest.nature.map(item => `<li>${item}</li>`).join('') 
        : '<li>Beautiful natural surroundings</li>';
    
    const descriptionHtml = dest.description 
        ? dest.description.replace(/\n/g, '</p><p>').split('</p><p>').filter(p => p.trim()).map(p => `<p>${p.trim()}</p>`).join('') 
        : '<p>No description available.</p>';
    
    const cardHtml = `
        <div class="destination-card" data-index="${currentIndex}">
            <div class="result-header">
                <div class="result-title-row">
                    <span class="medal">${medal}</span>
                    <div class="match-badge">🎯 ${dest.match_percent}%</div>
                    <h2>${dest.name}</h2>
                </div>
            </div>
            <div class="progress-bar-container">
                <div class="progress-label">
                    <span>Match accuracy</span>
                    <span>${dest.match_percent}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${dest.match_percent}%;"></div>
                </div>
            </div>
            <div class="result-description">
                ${descriptionHtml}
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
                    <p>${dest.accommodation || 'No accommodation information available.'}</p>
                </div>
                <div class="budget-info">
                    <i class="fas fa-euro-sign"></i> ${dest.budget_status || 'Budget information not available.'}
                </div>
                <div class="verdict">
                    <i class="fas fa-lightbulb"></i> <strong>💡 Why this place?</strong><br>
                    ${dest.verdict || 'No recommendation available.'}
                </div>
            </div>
        </div>
    `;
    
    if (currentIndex === 0) {
        resultDiv.innerHTML = cardHtml;
    } else {
        resultDiv.insertAdjacentHTML('beforeend', cardHtml);
    }
    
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
            counterDiv.innerHTML = `Showing ${currentIndex + 1} of ${currentMatches.length} · No more results`;
        }
    } else {
        showMoreBtn.innerHTML = '<i class="fas fa-arrow-down"></i> Show More';
        showMoreBtn.onclick = () => {
            currentIndex++;
            displayCurrentMatch();
        };
        if (counterDiv) {
            counterDiv.innerHTML = `Showing ${currentIndex + 1} of ${currentMatches.length} · Click Show More for next`;
        }
    }
}

async function searchWithAI(promptText) {
    console.log('1. searchWithAI started');
    console.log('2. Prompt:', promptText);
    
    const resultDiv = document.getElementById('resultSection');
    resultDiv.classList.remove('hidden');
    resultDiv.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i><br>Finding the perfect place...</div>';
    
    showToast('🔍 Analyzing your request...', 1500);
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        showToast('✨ Finding best matches in Bosnia...', 1500);
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        console.log('3. Sending request to backend...');
        const response = await fetch('http://localhost:8000/api/explore', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: promptText })
        });
        
        console.log('4. Response status:', response.status);
        
        if (!response.ok) throw new Error('Backend error: ' + response.status);
        
        const data = await response.json();
        console.log('5. Data from backend:', data);
        
        if (!data.matches || data.matches.length === 0) {
            throw new Error('No matches returned from backend');
        }
        
        currentMatches = data.matches;
        currentIndex = 0;
        displayCurrentMatch();
        
        showToast('📍 Showing best match!', 2000);
        
    } catch (error) {
        console.error('6. Error:', error);
        resultDiv.innerHTML = '<div class="loading"><i class="fas fa-exclamation-triangle"></i><br>Something went wrong: ' + error.message + '</div>';
        showToast('❌ Something went wrong. Please try again.', 3000);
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
    
    showToast('🔄 Chat reset. Ready for new search!', 2000);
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
        showToast('📋 Copied to clipboard!', 2000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded');
    initMap();
    
    if (map) {
        map.on('load', () => {
            console.log('Map loaded');
        });
    }
    
    const exploreBtn = document.getElementById('exploreBtn');
    console.log('Explore button found:', exploreBtn);
    if (exploreBtn) {
        exploreBtn.addEventListener('click', () => {
            const prompt = document.getElementById('promptInput').value.trim();
            console.log('Explore button clicked, prompt:', prompt);
            if (!prompt) {
                alert('🔍 Please describe what you are looking for in Bosnia!');
                return;
            }
            searchWithAI(prompt);
        });
    } else {
        console.error('Explore button not found!');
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