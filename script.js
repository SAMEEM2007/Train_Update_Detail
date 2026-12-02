
// ========================================
// 1. DEMO TRAIN DATABASE
// ========================================

const trainDatabase = {

    "12555": {
        number: "12555",
        name: "Demo Express 1",
        from: "New Delhi",
        to: "Varanasi",

        stations: [
            { name: "New Delhi", lat: 28.6139, lng: 77.2090 },
            { name: "Aligarh", lat: 27.8974, lng: 78.0880 },
            { name: "Etawah", lat: 26.7760, lng: 79.0230 },
            { name: "Kanpur", lat: 26.4499, lng: 80.3319 },
            { name: "Lucknow", lat: 26.8467, lng: 80.9462 },
            { name: "Sultanpur", lat: 26.2648, lng: 82.0727 },
            { name: "Varanasi", lat: 25.3176, lng: 82.9739 }
        ]
    },

    "12556": {
        number: "12556",
        name: "Demo Express 2",
        from: "Varanasi",
        to: "New Delhi",

        stations: [
            { name: "Varanasi", lat: 25.3176, lng: 82.9739 },
            { name: "Sultanpur", lat: 26.2648, lng: 82.0727 },
            { name: "Lucknow", lat: 26.8467, lng: 80.9462 },
            { name: "Kanpur", lat: 26.4499, lng: 80.3319 },
            { name: "Etawah", lat: 26.7760, lng: 79.0230 },
            { name: "Aligarh", lat: 27.8974, lng: 78.0880 },
            { name: "New Delhi", lat: 28.6139, lng: 77.2090 }
        ]
    }

};


// ========================================
// 2. VARIABLES
// ========================================

let currentTrain = trainDatabase["12555"];

let currentPosition = 0.35;
let speed = 68;
let congestion = "Low";
let delay = 0;
let signalDelay = 2;
let isRunning = true;

let timer = null;
let routeLine;
let trainMarker;
let stationMarkers = [];


// ========================================
// 3. MAP INITIALIZATION
// ========================================

const map = L.map("map").setView(
    [26.4499, 80.3319],
    6
);

L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    {
        attribution: "&copy; OpenStreetMap &copy; CARTO",
        subdomains: "abcd",
        maxZoom: 19
    }
).addTo(map);


// ========================================
// 4. TRAIN ICON
// ========================================

const trainIcon = L.divIcon({
    className: "train-icon",
    html: "🚆",
    iconSize: [35, 35],
    iconAnchor: [17, 17]
});


// ========================================
// 5. DISTANCE CALCULATION
// ========================================

function calculateDistance(a, b) {

    const R = 6371;

    const dLat =
        (b.lat - a.lat) * Math.PI / 180;

    const dLng =
        (b.lng - a.lng) * Math.PI / 180;

    const lat1 = a.lat * Math.PI / 180;
    const lat2 = b.lat * Math.PI / 180;

    const x =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1) *
        Math.cos(lat2) *
        Math.sin(dLng / 2) ** 2;

    return 2 * R * Math.asin(Math.sqrt(x));
}


// ========================================
// 6. CURRENT TRAIN COORDINATES
// ========================================

function getTrainPosition() {

    const stations = currentTrain.stations;

    const segmentCount = stations.length - 1;

    const progress =
        currentPosition * segmentCount;

    const index = Math.min(
        Math.floor(progress),
        segmentCount - 1
    );

    const fraction = progress - index;

    const start = stations[index];
    const end = stations[index + 1];

    return {

        lat: start.lat + (end.lat - start.lat) * fraction,

        lng: start.lng + (end.lng - start.lng) * fraction,

        index: index,

        next: end.name,

        current: start.name
    };
}


// ========================================
// 7. ROUTE DISTANCE REMAINING
// ========================================

function getRemainingDistance() {

    const stations = currentTrain.stations;

    const position = getTrainPosition();

    let remaining = calculateDistance(
        position,
        stations[position.index + 1]
    );

    for (
        let i = position.index + 1;
        i < stations.length - 1;
        i++
    ) {

        remaining += calculateDistance(
            stations[i],
            stations[i + 1]
        );
    }

    return remaining;
}


// ========================================
// 8. DRAW ROUTE ON MAP
// ========================================

function drawRoute() {

    const stations = currentTrain.stations;

    if (routeLine) {
        map.removeLayer(routeLine);
    }

    stationMarkers.forEach(marker => {
        map.removeLayer(marker);
    });

    stationMarkers = [];

    const coordinates = stations.map(station => [
        station.lat,
        station.lng
    ]);

    routeLine = L.polyline(
        coordinates,
        {
            color: "#00d2ff",
            weight: 5,
            opacity: 0.85
        }
    ).addTo(map);

    stations.forEach(station => {

        let marker = L.circleMarker(
            [station.lat, station.lng],
            {
                radius: 6,
                color: "#ffae42",
                fillColor: "#ffae42",
                fillOpacity: 1
            }
        ).addTo(map);

        marker.bindPopup(
            "<b>" + station.name + "</b>"
        );

        stationMarkers.push(marker);
    });

    const position = getTrainPosition();

    if (!trainMarker) {

        trainMarker = L.marker(
            [position.lat, position.lng],
            { icon: trainIcon }
        ).addTo(map);

    } else {

        trainMarker.setLatLng([
            position.lat,
            position.lng
        ]);
    }

    trainMarker.bindPopup(
        "Train " + currentTrain.number +
        "<br>Simulated current location"
    );

    map.fitBounds(routeLine.getBounds(), {
        padding: [30, 30]
    });
}


// ========================================
// 9. TRAIN SEARCH
// ========================================

function searchTrain() {

    const number =
        document.getElementById("trainSearch").value.trim();

    if (!trainDatabase[number]) {

        document.getElementById("searchMessage").innerText =
            "Train not found. Try demo train 12555 or 12556.";

        document.getElementById("searchMessage").style.color =
            "#ff5252";

        return;
    }

    currentTrain = trainDatabase[number];

    currentPosition = 0.35;
    speed = 68;
    delay = 0;

    document.getElementById("searchMessage").innerText =
        "Successfully loaded demo train " + number;

    document.getElementById("searchMessage").style.color =
        "#00e676";

    document.getElementById("displayTrain").innerText =
        currentTrain.number;

    document.getElementById("trainRoute").innerText =
        currentTrain.from + " → " + currentTrain.to;

    drawRoute();
    updateDashboard();
}


// Search by pressing Enter

document.getElementById("trainSearch").addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Enter") {
            searchTrain();
        }
    }
);


// ========================================
// 10. CONGESTION SIMULATION
// ========================================

function updateCongestion() {

    const levels = [
        "Low",
        "Medium",
        "High",
        "Severe"
    ];

    congestion = levels[
        Math.floor(Math.random() * levels.length)
    ];

    const congestionData = {

        Low: {
            impact: 1,
            description: "Normal traffic conditions.",
            status: "Normal",
            active: 1
        },

        Medium: {
            impact: 4,
            description: "Moderate route traffic detected.",
            status: "Moderate",
            active: 2
        },

        High: {
            impact: 8,
            description: "Heavy traffic may affect arrival time.",
            status: "Heavy Traffic",
            active: 3
        },

        Severe: {
            impact: 14,
            description: "Severe congestion may cause significant delays.",
            status: "Severe Congestion",
            active: 4
        }
    };

    const data = congestionData[congestion];

    document.getElementById("congestionValue").innerText =
        congestion.toUpperCase();

    document.getElementById("congestionLabel").innerText =
        congestion.toUpperCase();

    document.getElementById("congestionDescription").innerText =
        data.description;

    document.getElementById("routeStatus").innerText =
        data.status;

    document.getElementById("trafficImpact").innerText =
        data.impact + " min";

    const bar = document.getElementById("congestionBar");

    bar.className =
        "congestion-bar " + congestion.toLowerCase();

    [...bar.children].forEach((element, index) => {

        element.classList.toggle(
            "active",
            index < data.active
        );
    });

    return data.impact;
}


// ========================================
// 11. UPDATE DASHBOARD
// ========================================

function updateDashboard() {

    const position = getTrainPosition();

    speed = Math.floor(
        Math.random() * 35 + 50
    );

    document.getElementById("speedValue").innerText =
        speed;

    document.getElementById("congestionSpeed").innerText =
        speed + " km/h";


    // Current location

    document.getElementById("latitude").innerText =
        position.lat.toFixed(5);

    document.getElementById("longitude").innerText =
        position.lng.toFixed(5);

    document.getElementById("currentArea").innerText =
        position.current;

    document.getElementById("nextStation").innerText =
        position.next;


    // Remaining travel time

    const remainingDistance = getRemainingDistance();

    const travelTime =
        (remainingDistance / Math.max(speed, 1)) * 60;

    const trafficImpact = updateCongestion();

    signalDelay = Math.floor(Math.random() * 5);

    delay = trafficImpact + signalDelay;

    const eta = Math.round(travelTime + delay);

    document.getElementById("etaValue").innerText =
        eta;

    document.getElementById("delayValue").innerText =
        delay;

    document.getElementById("remainingTime").innerText =
        Math.round(travelTime) + " min";

    document.getElementById("arrivalDelay").innerText =
        delay + " min";

    document.getElementById("signalDelay").innerText =
        signalDelay + " min";


    // Update time

    const now = new Date();

    document.getElementById("lastUpdate").innerText =
        now.toLocaleTimeString();

    document.getElementById("predictionUpdate").innerText =
        now.toLocaleTimeString();


    // Move marker

    if (trainMarker) {

        trainMarker.setLatLng([
            position.lat,
            position.lng
        ]);
    }

    updateStationList();
}


// ========================================
// 12. STATION LIST
// ========================================

function updateStationList() {

    const position = getTrainPosition();

    const stations = currentTrain.stations;

    let html = "";

    stations.forEach((station, index) => {

        let status = "Upcoming";
        let className = "";

        if (index <= position.index) {
            status = "Passed";
            className = "passed";
        }

        if (index === position.index + 1) {
            status = "Next Station";
            className = "current";
        }

        if (index === 0 && currentPosition === 0) {
            status = "Current";
            className = "current";
        }

        html += `
            <div class="station ${className}">
                <div class="station-marker"></div>

                <div class="station-info">
                    <strong>${station.name}</strong>
                    <br>
                    <small>Route Station</small>
                </div>

                <div class="station-status">
                    ${status}
                </div>
            </div>
        `;
    });

    document.getElementById("stationList").innerHTML =
        html;
}


// ========================================
// 13. SIMULATED TRAIN MOVEMENT
// ========================================

function moveTrain() {

    if (!isRunning) return;

    currentPosition += 0.0015;

    if (currentPosition >= 1) {

        currentPosition = 0;

        alert(
            "Demo train has completed its route. Simulation restarted."
        );
    }

    const position = getTrainPosition();

    if (trainMarker) {

        trainMarker.setLatLng([
            position.lat,
            position.lng
        ]);
    }

    updateDashboard();
}


// ========================================
// 14. START / PAUSE SIMULATION
// ========================================

function toggleSimulation() {

    isRunning = !isRunning;

    document.getElementById("pauseButton").innerText =
        isRunning ? "Pause Simulation" : "Resume Simulation";
}


// ========================================
// 15. INITIALIZE
// ========================================

function initialize() {

    drawRoute();

    updateDashboard();

    timer = setInterval(function() {
        moveTrain();
    }, 5000);
}

initialize();
