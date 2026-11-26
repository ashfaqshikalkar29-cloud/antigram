/**
 * ANTIGRAM | Core Application Logic & State Store
 * Handles: Reports, Verification & Voting, Dynamic Feed Rendering,
 * Map Integration, Report Submission, Authentication, and Tracker.
 */

// ==========================================
// 1. DATA STORE INITIALIZATION
// ==========================================

const DEFAULT_REPORTS = [
    {
        id: "rep-001",
        title: "Illegal Waste Dumping",
        location: "Indrayani River, Alandi",
        city: "Alandi",
        coords: [18.6778, 73.8984],
        pollutionType: "Water Pollution",
        category: "water",
        description: "Citizens reported extensive plastic and construction debris along the riverbank polluting the river ecosystem.",
        image: "assets/images/dumping.jpg",
        votes: 82,
        targetVotes: 100,
        status: "Under Verification",
        author: "Pravin Kulkarni",
        date: "2 hours ago",
        evidenceCount: 14,
        duplicateCount: 2,
        complaintId: "AG-2026-881",
        authority: "Maharashtra Pollution Control Board (MPCB)",
        resolved: false
    },
    {
        id: "rep-002",
        title: "Industrial Chimney Smoke Emissions",
        location: "Bhosari Industrial Area, Pune",
        city: "Pune",
        coords: [18.5204, 73.8567],
        pollutionType: "Air Pollution",
        category: "air",
        description: "Dense chemical smoke emitted continuously during early morning hours, severely affecting local air quality index.",
        image: "assets/images/smoke.jpg",
        votes: 68,
        targetVotes: 100,
        status: "Under Review",
        author: "Rohit Deshmukh",
        date: "5 hours ago",
        evidenceCount: 21,
        duplicateCount: 1,
        complaintId: "AG-2026-752",
        authority: "Pune Municipal Corporation (PMC)",
        resolved: false
    },
    {
        id: "rep-003",
        title: "Chemical Effluent Discharge & Toxic Foam",
        location: "Mula-Mutha River, Bund Garden, Pune",
        city: "Pune",
        coords: [18.5362, 73.8797],
        pollutionType: "Water Pollution",
        category: "water",
        description: "Toxic white foam and discolored effluent observed floating downstream from industrial drainage pipelines.",
        image: "assets/images/dumping.jpg",
        votes: 114,
        targetVotes: 100,
        status: "Complaint Ready",
        author: "Pune Clean Waters Initiative",
        date: "1 day ago",
        evidenceCount: 42,
        duplicateCount: 0,
        complaintId: "AG-2026-519",
        authority: "MPCB & Irrigation Department",
        resolved: false
    },
    {
        id: "rep-004",
        title: "Open Garbage Burning & Plastic Fumes",
        location: "Dwarka Circle, Nashik",
        city: "Nashik",
        coords: [20.0059, 73.7910],
        pollutionType: "Plastic Waste",
        category: "waste",
        description: "Large open dumping site set on fire, spreading toxic fumes across the residential neighborhood.",
        image: "assets/images/smoke.jpg",
        votes: 95,
        targetVotes: 100,
        status: "Under Verification",
        author: "Nashik Green Watch",
        date: "Yesterday",
        evidenceCount: 8,
        duplicateCount: 3,
        complaintId: "AG-2026-640",
        authority: "Nashik Municipal Corporation (NMC)",
        resolved: false
    }
];

function getStoredReports() {
    try {
        const stored = localStorage.getItem("antigram_reports_v2");
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (e) {
        console.error("Failed to parse antigram_reports_v2:", e);
    }
    // Initialize with defaults
    localStorage.setItem("antigram_reports_v2", JSON.stringify(DEFAULT_REPORTS));
    return DEFAULT_REPORTS;
}

function saveReports(reports) {
    localStorage.setItem("antigram_reports_v2", JSON.stringify(reports));
}

// Helper to resolve asset paths whether on index or inside /pages/
function resolveAssetPath(path) {
    if (!path) return "";
    if (path.startsWith("data:") || path.startsWith("http://") || path.startsWith("https://")) {
        return path;
    }
    const isInsidePages = window.location.pathname.includes("/pages/");
    if (isInsidePages) {
        return path.startsWith("../") ? path : "../" + path;
    } else {
        return path.replace(/^\.\.\//, "");
    }
}

// City coordinates mapping for map fallback & auto-positioning
const KNOWN_COORDINATES = {
    "pune": [18.5204, 73.8567],
    "alandi": [18.6778, 73.8984],
    "nashik": [20.0059, 73.7910],
    "nagpur": [21.1458, 79.0882],
    "mumbai": [19.0760, 72.8777],
    "thane": [19.2183, 72.9781],
    "pimprichinchwad": [18.6298, 73.7997],
    "pimpri": [18.6298, 73.7997],
    "chinchwad": [18.6298, 73.7997],
    "bhosari": [18.6247, 73.8478],
    "delhi": [28.6139, 77.2090],
    "bengaluru": [12.9716, 77.5946],
    "bangalore": [12.9716, 77.5946],
    "hyderabad": [17.3850, 78.4867]
};

function resolveCoordinates(locationStr) {
    if (!locationStr) return [18.5204, 73.8567];
    const clean = locationStr.toLowerCase();
    for (const city in KNOWN_COORDINATES) {
        if (clean.includes(city)) {
            // Add a tiny random jitter so multiple reports in same city don't stack exactly on top
            const base = KNOWN_COORDINATES[city];
            const jitterLat = (Math.random() - 0.5) * 0.02;
            const jitterLng = (Math.random() - 0.5) * 0.02;
            return [base[0] + jitterLat, base[1] + jitterLng];
        }
    }
    // Default near Pune with slight variation
    return [18.5204 + (Math.random() - 0.5) * 0.05, 73.8567 + (Math.random() - 0.5) * 0.05];
}

// ==========================================
// 2. TOAST NOTIFICATION SYSTEM
// ==========================================

function showToast(message, type = "info") {
    let container = document.getElementById("toast-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        container.className = "toast-container";
        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `antigram-toast toast-${type}`;
    
    let icon = "🔔";
    if (type === "success") icon = "✅";
    if (type === "warning") icon = "⚠️";
    if (type === "error") icon = "❌";

    toast.innerHTML = `
        <span class="toast-icon">${icon}</span>
        <span class="toast-message">${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("show");
    }, 10);

    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 400);
    }, 3500);
}

// ==========================================
// 3. AUTH & USER SESSION MANAGEMENT
// ==========================================

function getCurrentUser() {
    try {
        const user = localStorage.getItem("antigram_user");
        if (user) return JSON.parse(user);
    } catch (e) {
        console.error(e);
    }
    return {
        name: "Ananya Sharma",
        email: "ananya.eco@antigram.org",
        role: "Community Validator",
        avatar: "🌱",
        points: 480,
        reportsSubmitted: 3,
        votesCast: 28
    };
}

function setCurrentUser(user) {
    localStorage.setItem("antigram_user", JSON.stringify(user));
    updateUserUI();
}

function logoutUser() {
    localStorage.removeItem("antigram_user");
    showToast("You have been logged out.", "info");
    setTimeout(() => {
        const isInsidePages = window.location.pathname.includes("/pages/");
        window.location.href = isInsidePages ? "login.html" : "pages/login.html";
    }, 800);
}

function updateUserUI() {
    const user = getCurrentUser();
    
    // Update navbar buttons on landing page
    const navButtons = document.querySelector(".nav-buttons");
    if (navButtons && !window.location.pathname.includes("login.html") && !window.location.pathname.includes("signup.html")) {
        const isInsidePages = window.location.pathname.includes("/pages/");
        const feedLink = isInsidePages ? "feed.html" : "pages/feed.html";
        const profileLink = isInsidePages ? "profile.html" : "pages/profile.html";
        
        navButtons.innerHTML = `
            <a href="${feedLink}" class="nav-link-feed">📰 Feed</a>
            <a href="${profileLink}" class="nav-user-pill">
                <span class="avatar">${user.avatar || "👤"}</span>
                <span class="user-name">${user.name}</span>
            </a>
        `;
    }

    // Update sidebar profile card if on feed or other pages
    const sidebarUserSlot = document.getElementById("sidebarUserSlot");
    if (sidebarUserSlot) {
        sidebarUserSlot.innerHTML = `
            <div class="sidebar-user-card">
                <div class="user-avatar">${user.avatar || "🌱"}</div>
                <div class="user-meta">
                    <strong>${user.name}</strong>
                    <small>${user.role}</small>
                </div>
            </div>
        `;
    }
}

// ==========================================
// 4. COMMUNITY FEED LOGIC
// ==========================================

let activeCategoryFilter = "all";
let feedSearchQuery = "";

function renderFeed() {
    const feedContainer = document.getElementById("dynamicFeedContainer");
    if (!feedContainer) return;

    const reports = getStoredReports();
    
    let filtered = reports.filter(r => {
        // Category filter
        const matchCategory = (activeCategoryFilter === "all") || 
            (r.category && r.category.toLowerCase() === activeCategoryFilter.toLowerCase()) ||
            (r.pollutionType && r.pollutionType.toLowerCase().includes(activeCategoryFilter.toLowerCase()));

        // Search filter
        const matchSearch = !feedSearchQuery || 
            r.title.toLowerCase().includes(feedSearchQuery.toLowerCase()) ||
            r.location.toLowerCase().includes(feedSearchQuery.toLowerCase()) ||
            r.description.toLowerCase().includes(feedSearchQuery.toLowerCase());

        return matchCategory && matchSearch;
    });

    if (filtered.length === 0) {
        feedContainer.innerHTML = `
            <div class="empty-feed-state">
                <div class="empty-icon">🍃</div>
                <h3>No reports found</h3>
                <p>Try clearing your search or category filters, or be the first to submit a report!</p>
                <a href="report.html" class="cta-button" style="display:inline-block; margin-top:15px;">📸 Report Pollution</a>
            </div>
        `;
        return;
    }

    feedContainer.innerHTML = filtered.map(report => {
        const hasVoted = localStorage.getItem("voted_" + report.id);
        const percent = Math.min(100, Math.round((report.votes / (report.targetVotes || 100)) * 100));
        
        let statusBadgeClass = "verified-tag";
        if (report.status === "Under Review" || report.status === "Under Verification") {
            statusBadgeClass = "review-tag";
        } else if (report.status === "Forwarded to Authority") {
            statusBadgeClass = "forwarded-tag";
        }

        const isComplaintReady = report.votes >= (report.targetVotes || 100) || report.status === "Complaint Ready" || report.status === "Forwarded to Authority";

        return `
            <article class="post" id="post-${report.id}">
                <div class="post-header">
                    <span class="post-location">📍 ${report.location}</span>
                    <span class="${statusBadgeClass}">${report.status}</span>
                </div>

                <div class="post-image-wrap">
                    <img src="${resolveAssetPath(report.image || 'assets/images/dumping.jpg')}" alt="${report.title}" onerror="this.src='${resolveAssetPath('assets/images/dumping.jpg')}';">
                    <span class="post-category-tag">${report.pollutionType}</span>
                </div>

                <div class="post-body">
                    <h3>${report.title}</h3>
                    <p>${report.description}</p>
                    
                    <div class="post-meta-details">
                        <span>👤 ${report.author || 'Citizen'}</span>
                        <span>⏱️ ${report.date || 'Recently'}</span>
                        <span>📋 ID: <strong>${report.complaintId || 'AG-2026-X'}</strong></span>
                    </div>

                    <!-- Verification Progress Box -->
                    <div class="verification-box">
                        <div class="vote-info">
                            <span><strong id="voteCount-${report.id}">${report.votes}</strong> Community Votes</span>
                            <span class="vote-target">Target: ${report.targetVotes || 100}</span>
                        </div>

                        <div class="progress-container">
                            <div id="progressBar-${report.id}" class="progress-bar" style="width: ${percent}%;"></div>
                        </div>

                        <div id="statusText-${report.id}" class="status-text ${isComplaintReady ? 'status-ready' : ''}">
                            ${isComplaintReady ? '🏛️ Complaint Ready for Government Submission' : '⏳ Under Community Verification'}
                        </div>

                        <div class="post-actions">
                            <button class="btn-action btn-verify ${hasVoted ? 'voted' : ''}" 
                                    id="btn-verify-${report.id}" 
                                    onclick="handleVote('${report.id}')"
                                    ${hasVoted ? 'disabled' : ''}>
                                ${hasVoted ? '✔ Voted' : '✔ Verify Report'}
                            </button>

                            <button class="btn-action btn-secondary" onclick="handleNeedsEvidence('${report.id}')">
                                📷 Needs Evidence (${report.evidenceCount || 0})
                            </button>

                            <button class="btn-action btn-secondary" onclick="handleMarkDuplicate('${report.id}')">
                                🚫 Duplicate (${report.duplicateCount || 0})
                            </button>

                            ${isComplaintReady ? `
                                <button class="btn-action btn-forward" onclick="handleForwardGovernment('${report.id}')">
                                    🏛️ Forward to Authority
                                </button>
                            ` : ''}
                        </div>

                        <p id="voteMsg-${report.id}" class="vote-message">
                            ${hasVoted ? 'You have verified this environmental report.' : ''}
                        </p>
                    </div>
                </div>
            </article>
        `;
    }).join("");
}

// Voting on a report
window.handleVote = function(reportId) {
    if (localStorage.getItem("voted_" + reportId)) {
        showToast("You have already voted on this report.", "warning");
        return;
    }

    const reports = getStoredReports();
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    report.votes = (report.votes || 0) + 1;
    localStorage.setItem("voted_" + reportId, "true");

    // Check threshold
    if (report.votes >= (report.targetVotes || 100) && report.status !== "Forwarded to Authority") {
        report.status = "Complaint Ready";
        showToast("🎉 Threshold reached! This case is now Complaint Ready for Government Submission.", "success");
    } else {
        showToast("Thank you! Your verification has been recorded.", "success");
    }

    // Award user points
    const user = getCurrentUser();
    user.votesCast = (user.votesCast || 0) + 1;
    user.points = (user.points || 0) + 10;
    setCurrentUser(user);

    saveReports(reports);
    renderFeed();
    updateGovQueueCount();
};

window.handleNeedsEvidence = function(reportId) {
    const reports = getStoredReports();
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    report.evidenceCount = (report.evidenceCount || 0) + 1;
    saveReports(reports);
    showToast("Marked as 'Needs More Evidence'. Additional photos requested from community.", "info");
    renderFeed();
};

window.handleMarkDuplicate = function(reportId) {
    const reports = getStoredReports();
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    report.duplicateCount = (report.duplicateCount || 0) + 1;
    saveReports(reports);
    showToast("Flagged as potential duplicate for moderator review.", "warning");
    renderFeed();
};

window.handleForwardGovernment = function(reportId) {
    const reports = getStoredReports();
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    report.status = "Forwarded to Authority";
    report.authoritySubmissionDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    saveReports(reports);
    
    showToast(`Case #${report.complaintId} has been officially dispatched to ${report.authority || 'State Pollution Board'}!`, "success");
    renderFeed();
    updateGovQueueCount();
};

function updateGovQueueCount() {
    const countEl = document.getElementById("govQueueCount");
    if (!countEl) return;
    const reports = getStoredReports();
    const readyCount = reports.filter(r => r.votes >= 100 || r.status === "Complaint Ready").length;
    countEl.innerText = readyCount;
}

// Category filter button binder
function setupFeedFilters() {
    const filterButtons = document.querySelectorAll(".feed-filter-btn");
    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            activeCategoryFilter = btn.dataset.category || "all";
            renderFeed();
        });
    });

    const searchInput = document.getElementById("feedSearchInput");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            feedSearchQuery = e.target.value.trim();
            renderFeed();
        });
    }
}

// ==========================================
// 5. REPORT SUBMISSION LOGIC
// ==========================================

function setupReportForm() {
    const reportForm = document.getElementById("reportForm");
    if (!reportForm) return;

    const fileInput = document.getElementById("reportMedia");
    const previewContainer = document.getElementById("imagePreviewContainer");
    const previewImg = document.getElementById("imagePreview");
    let uploadedImageData = null;

    if (fileInput && previewContainer && previewImg) {
        fileInput.addEventListener("change", function () {
            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function (e) {
                    uploadedImageData = e.target.result;
                    previewImg.src = uploadedImageData;
                    previewContainer.style.display = "block";
                };
                reader.readAsDataURL(file);
            } else {
                uploadedImageData = null;
                previewContainer.style.display = "none";
            }
        });
    }

    reportForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const location = document.getElementById("location").value.trim();
        const pollutionType = document.getElementById("pollutionType").value;
        const description = document.getElementById("description").value.trim();
        const isAnonymous = document.getElementById("anonymousCheckbox") ? document.getElementById("anonymousCheckbox").checked : false;

        if (!location || !description) {
            showToast("Please provide both location and description.", "warning");
            return;
        }

        const user = getCurrentUser();
        const newId = "rep-" + Date.now().toString().slice(-4);
        const randomComplaintNum = Math.floor(100 + Math.random() * 900);

        let cat = "waste";
        if (pollutionType.toLowerCase().includes("air")) cat = "air";
        else if (pollutionType.toLowerCase().includes("water")) cat = "water";
        else if (pollutionType.toLowerCase().includes("noise")) cat = "noise";

        const newReport = {
            id: newId,
            title: `${pollutionType} at ${location}`,
            location: location,
            city: location.split(",")[0].trim(),
            coords: resolveCoordinates(location),
            pollutionType: pollutionType,
            category: cat,
            description: description,
            image: uploadedImageData || "assets/images/dumping.jpg",
            votes: 1, // Author's automatic vote
            targetVotes: 100,
            status: "Under Verification",
            author: isAnonymous ? "Anonymous Citizen" : user.name,
            date: "Just now",
            evidenceCount: 1,
            duplicateCount: 0,
            complaintId: `AG-2026-${randomComplaintNum}`,
            authority: "Local Environmental & Municipal Ward",
            resolved: false
        };

        const reports = getStoredReports();
        reports.unshift(newReport);
        saveReports(reports);

        // Update user stats
        user.reportsSubmitted = (user.reportsSubmitted || 0) + 1;
        user.points = (user.points || 0) + 50;
        setCurrentUser(user);

        // Mark author as having voted on own report
        localStorage.setItem("voted_" + newId, "true");

        showToast("Your pollution report has been posted to the Verification Queue!", "success");

        setTimeout(() => {
            window.location.href = "feed.html";
        }, 1200);
    });
}

// ==========================================
// 6. ACTION TRACKER LOGIC
// ==========================================

function renderTracker() {
    const trackerContainer = document.getElementById("trackerList");
    if (!trackerContainer) return;

    const reports = getStoredReports();
    const searchInput = document.getElementById("trackerSearch");
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

    const filtered = reports.filter(r => {
        if (!query) return true;
        return (r.complaintId && r.complaintId.toLowerCase().includes(query)) ||
               (r.location && r.location.toLowerCase().includes(query)) ||
               (r.pollutionType && r.pollutionType.toLowerCase().includes(query));
    });

    if (filtered.length === 0) {
        trackerContainer.innerHTML = `
            <div class="empty-feed-state">
                <p>No complaints match your search query.</p>
            </div>
        `;
        return;
    }

    trackerContainer.innerHTML = filtered.map(r => {
        const percent = Math.min(100, Math.round((r.votes / (r.targetVotes || 100)) * 100));
        let step = 1;
        if (r.votes >= 100 || r.status === "Complaint Ready") step = 2;
        if (r.status === "Forwarded to Authority") step = 3;
        if (r.resolved) step = 4;

        return `
            <div class="tracker-card">
                <div class="tracker-card-header">
                    <div>
                        <span class="complaint-id-tag">Complaint #${r.complaintId}</span>
                        <h3>${r.title}</h3>
                        <p class="tracker-location">📍 ${r.location} &bull; Authority: <strong>${r.authority || 'State Board'}</strong></p>
                    </div>
                    <span class="tracker-status-badge status-${step}">${r.status}</span>
                </div>

                <div class="tracker-steps">
                    <div class="step-item ${step >= 1 ? 'completed' : ''}">
                        <div class="step-circle">${step > 1 ? '✔' : '1'}</div>
                        <div class="step-label">Evidence Captured</div>
                    </div>
                    <div class="step-line ${step >= 2 ? 'completed' : ''}"></div>
                    <div class="step-item ${step >= 2 ? 'completed' : ''}">
                        <div class="step-circle">${step > 2 ? '✔' : '2'}</div>
                        <div class="step-label">Community Verified (${r.votes}/100)</div>
                    </div>
                    <div class="step-line ${step >= 3 ? 'completed' : ''}"></div>
                    <div class="step-item ${step >= 3 ? 'completed' : ''}">
                        <div class="step-circle">${step > 3 ? '✔' : '3'}</div>
                        <div class="step-label">Sent to Government</div>
                    </div>
                    <div class="step-line ${step >= 4 ? 'completed' : ''}"></div>
                    <div class="step-item ${step >= 4 ? 'completed' : ''}">
                        <div class="step-circle">4</div>
                        <div class="step-label">Action Taken</div>
                    </div>
                </div>

                <div class="tracker-card-footer">
                    <span>Votes Collected: <strong>${r.votes} / ${r.targetVotes || 100}</strong></span>
                    ${step === 2 ? `
                        <button class="btn-action btn-forward" onclick="handleForwardGovernment('${r.id}'); renderTracker();">
                            Forward Now
                        </button>
                    ` : ''}
                    <a href="feed.html#post-${r.id}" class="view-post-link">View in Feed →</a>
                </div>
            </div>
        `;
    }).join("");
}

// ==========================================
// 7. USER PROFILE LOGIC
// ==========================================

function renderProfile() {
    const profileContainer = document.getElementById("profilePageContainer");
    if (!profileContainer) return;

    const user = getCurrentUser();
    const reports = getStoredReports();
    const userReports = reports.filter(r => r.author === user.name || r.author === "Anonymous Citizen");

    document.getElementById("profName").innerText = user.name;
    document.getElementById("profRole").innerText = user.role;
    document.getElementById("profEmail").innerText = user.email;
    document.getElementById("profPoints").innerText = user.points || 480;
    document.getElementById("profReportsCount").innerText = userReports.length;
    document.getElementById("profVotesCount").innerText = user.votesCast || 28;

    const reportsList = document.getElementById("profileUserReportsList");
    if (reportsList) {
        if (userReports.length === 0) {
            reportsList.innerHTML = `<p class="empty-state-text">You haven't submitted any reports yet.</p>`;
        } else {
            reportsList.innerHTML = userReports.map(r => `
                <div class="profile-report-row">
                    <div>
                        <strong>${r.title}</strong>
                        <p>📍 ${r.location} &bull; ${r.votes} votes &bull; <em>${r.status}</em></p>
                    </div>
                    <a href="feed.html#post-${r.id}" class="btn-action btn-secondary">View</a>
                </div>
            `).join("");
        }
    }
}

// ==========================================
// 8. CAMPAIGNS LOGIC
// ==========================================

const CAMPAIGNS_DATA = [
    {
        id: "camp-1",
        title: "Clean Indrayani River Drive",
        date: "Sunday, Nov 15, 2026",
        location: "Alandi Ghat, Pune",
        desc: "Join over 250 volunteers in removing plastic waste, desilting riverbanks, and reporting illegal sewage entries.",
        participants: 240,
        target: 300,
        category: "Water Cleanup"
    },
    {
        id: "camp-2",
        title: "Pune Industrial Air Audit",
        date: "Saturday, Nov 21, 2026",
        location: "Bhosari & Chakan Belt",
        desc: "Community air quality sensor monitoring deployment and photographic evidence drive across 12 industrial clusters.",
        participants: 115,
        target: 150,
        category: "Air Watch"
    },
    {
        id: "camp-3",
        title: "Zero Waste Neighborhood Campaign",
        date: "Every Weekend",
        location: "Citywide (Pune & Nashik)",
        desc: "Enforcing waste segregation at source and preventing open municipal garbage burning with spot inspections.",
        participants: 480,
        target: 500,
        category: "Waste Management"
    }
];

function renderCampaigns() {
    const container = document.getElementById("campaignsList");
    if (!container) return;

    container.innerHTML = CAMPAIGNS_DATA.map(c => {
        const isJoined = localStorage.getItem("joined_" + c.id);
        const count = c.participants + (isJoined ? 1 : 0);
        const pct = Math.min(100, Math.round((count / c.target) * 100));

        return `
            <div class="campaign-card">
                <div class="campaign-badge">${c.category}</div>
                <h3>${c.title}</h3>
                <div class="campaign-meta">
                    <span>📅 ${c.date}</span>
                    <span>📍 ${c.location}</span>
                </div>
                <p>${c.desc}</p>
                
                <div class="campaign-progress-bar">
                    <div class="progress-fill" style="width: ${pct}%"></div>
                </div>
                <div class="campaign-stats">
                    <span>${count} / ${c.target} Volunteers Registered</span>
                </div>

                <button class="btn-action ${isJoined ? 'voted' : 'btn-verify'}" 
                        onclick="handleJoinCampaign('${c.id}')"
                        ${isJoined ? 'disabled' : ''}>
                    ${isJoined ? '✔ Registered' : '🤝 Join This Drive'}
                </button>
            </div>
        `;
    }).join("");
}

window.handleJoinCampaign = function(campId) {
    localStorage.setItem("joined_" + campId, "true");
    showToast("You have registered for the campaign! Check your profile for details.", "success");
    renderCampaigns();
};

// ==========================================
// 9. MAP INTEGRATION LOGIC
// ==========================================

let mapInstance = null;
let mapLayers = {
    all: null,
    air: null,
    water: null,
    waste: null
};

function initPollutionMap() {
    const mapElement = document.getElementById("map");
    if (!mapElement || typeof L === "undefined") return;

    // Create map centered on Maharashtra / Pune
    mapInstance = L.map('map').setView([18.5204, 73.8567], 10);

    // Free, keyless OpenStreetMap tiles
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(mapInstance);

    mapLayers.air = L.layerGroup();
    mapLayers.water = L.layerGroup();
    mapLayers.waste = L.layerGroup();

    const reports = getStoredReports();

    reports.forEach(report => {
        const coords = report.coords || resolveCoordinates(report.location);
        
        let iconHtml = "📍";
        let markerClass = "marker-waste";
        if (report.category === "air") {
            iconHtml = "🌫️";
            markerClass = "marker-air";
        } else if (report.category === "water") {
            iconHtml = "💧";
            markerClass = "marker-water";
        }

        const customIcon = L.divIcon({
            className: `custom-map-pin ${markerClass}`,
            html: `<div class="pin-inner">${iconHtml}</div>`,
            iconSize: [36, 36],
            iconAnchor: [18, 36],
            popupAnchor: [0, -32]
        });

        const popupContent = `
            <div class="map-popup-card">
                <div class="popup-tag">${report.pollutionType}</div>
                <h4>${report.title}</h4>
                <p>📍 <strong>${report.location}</strong></p>
                <p class="popup-desc">${report.description.substring(0, 90)}...</p>
                <div class="popup-meta">
                    <span>Votes: <strong>${report.votes}</strong></span>
                    <span class="popup-status">${report.status}</span>
                </div>
                <a href="feed.html#post-${report.id}" class="popup-btn">View Full Report & Vote</a>
            </div>
        `;

        const marker = L.marker(coords, { icon: customIcon }).bindPopup(popupContent);

        if (report.category === "air") {
            marker.addTo(mapLayers.air);
        } else if (report.category === "water") {
            marker.addTo(mapLayers.water);
        } else {
            marker.addTo(mapLayers.waste);
        }
    });

    // Add all layers initially
    mapLayers.air.addTo(mapInstance);
    mapLayers.water.addTo(mapInstance);
    mapLayers.waste.addTo(mapInstance);

    // Setup map filter buttons
    window.filterMapLayer = function(type, btnElement) {
        document.querySelectorAll(".map-filter-btn").forEach(b => b.classList.remove("active"));
        if (btnElement) btnElement.classList.add("active");

        if (type === "all") {
            mapLayers.air.addTo(mapInstance);
            mapLayers.water.addTo(mapInstance);
            mapLayers.waste.addTo(mapInstance);
        } else if (type === "air") {
            mapInstance.removeLayer(mapLayers.water);
            mapInstance.removeLayer(mapLayers.waste);
            mapLayers.air.addTo(mapInstance);
        } else if (type === "water") {
            mapInstance.removeLayer(mapLayers.air);
            mapInstance.removeLayer(mapLayers.waste);
            mapLayers.water.addTo(mapInstance);
        } else if (type === "waste") {
            mapInstance.removeLayer(mapLayers.air);
            mapInstance.removeLayer(mapLayers.water);
            mapLayers.waste.addTo(mapInstance);
        }
    };
}

// ==========================================
// 10. AUTH FORMS (LOGIN & SIGNUP)
// ==========================================

function setupAuthForms() {
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", function(e) {
            e.preventDefault();
            const email = document.getElementById("loginEmail").value.trim();
            const password = document.getElementById("loginPassword").value;
            
            if (!email || !password) {
                showToast("Please enter both email and password.", "warning");
                return;
            }

            const nameFromEmail = email.split("@")[0].replace(/[^a-zA-Z]/g, " ");
            const formattedName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1) || "Citizen";

            setCurrentUser({
                name: formattedName,
                email: email,
                role: "Community Validator",
                avatar: "🌱",
                points: 350,
                reportsSubmitted: 2,
                votesCast: 14
            });

            showToast("Welcome back! Logging you in...", "success");
            setTimeout(() => {
                window.location.href = "feed.html";
            }, 800);
        });
    }

    const signupForm = document.getElementById("signupForm");
    if (signupForm) {
        signupForm.addEventListener("submit", function(e) {
            e.preventDefault();
            const name = document.getElementById("signupName").value.trim();
            const email = document.getElementById("signupEmail").value.trim();
            const role = document.getElementById("signupRole").value;

            if (!name || !email) {
                showToast("Please fill in all required fields.", "warning");
                return;
            }

            setCurrentUser({
                name: name,
                email: email,
                role: role,
                avatar: role.includes("Student") ? "🎓" : "🌿",
                points: 100,
                reportsSubmitted: 0,
                votesCast: 0
            });

            showToast("Account created successfully! Welcome to Antigram.", "success");
            setTimeout(() => {
                window.location.href = "feed.html";
            }, 800);
        });
    }
}

// Quick demo login function
window.demoLoginAs = function(role) {
    if (role === "validator") {
        setCurrentUser({
            name: "Dr. Aarti Joshi",
            email: "aarti.validator@antigram.org",
            role: "Certified Environmental Validator",
            avatar: "🔬",
            points: 1250,
            reportsSubmitted: 14,
            votesCast: 95
        });
    } else {
        setCurrentUser({
            name: "Vikram Sengupta",
            email: "vikram.citizen@antigram.org",
            role: "Active Citizen",
            avatar: "🛡️",
            points: 520,
            reportsSubmitted: 5,
            votesCast: 32
        });
    }
    showToast(`Logged in as ${role === 'validator' ? 'Certified Validator' : 'Citizen'}!`, "success");
    setTimeout(() => {
        window.location.href = "feed.html";
    }, 700);
};

// ==========================================
// 12. GLOBAL CIVIC CHAT & GHOST MODE LOGIC
// ==========================================

const DEFAULT_CIVIC_MESSAGES = [
    {
        id: "civic-001",
        author_name: "Dr. Aarti Joshi",
        author_avatar: "🔬",
        content: "CRITICAL: Heavy particulate and acrid chemical emissions billowing from alloy processing chimneys along Sector 7. Local AQI monitors spiked past 340. Immediate MPCB field notice required.",
        message_type: "callout",
        category: "Industrial Smoke",
        location: "Bhosari MIDC Sector 7, Pune",
        is_ghost: false,
        ghost_alias: null,
        escalated: false,
        escalation_reference: null,
        created_at: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
        backing_count: 4, // 4/5 BACKERS: Live click triggers threshold!
        user_has_backed: false
    },
    {
        id: "civic-002",
        author_name: "Ghost #4821",
        author_avatar: null,
        content: "Midnight chemical tanker dumping raw untreated acid wash into the river channel under bridge shadows. Solvent vapors causing eye irritation across residential colony.",
        message_type: "callout",
        category: "Illegal Dumping",
        location: "Indrayani River Ghat, Alandi",
        is_ghost: true,
        ghost_alias: "Ghost #4821",
        escalated: false,
        escalation_reference: null,
        created_at: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
        backing_count: 2,
        user_has_backed: false
    },
    {
        id: "civic-003",
        author_name: "Vikram Sengupta",
        author_avatar: "🛡️",
        content: "Has anyone analyzed today's sensor data around University Circle? Construction dust suppression tankers were absent all afternoon. Let's coordinate our photo evidence.",
        message_type: "general",
        category: null,
        location: null,
        is_ghost: false,
        ghost_alias: null,
        escalated: false,
        escalation_reference: null,
        created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
        backing_count: 0,
        user_has_backed: false
    },
    {
        id: "civic-004",
        author_name: "Ghost #7109",
        author_avatar: null,
        content: "Internal tip from a plant operator: Wet scrubbers are deliberately powered down during night shifts (11 PM - 4 AM) to cut electricity costs. Citizen petition needed for surprise midnight audits.",
        message_type: "general",
        category: null,
        location: null,
        is_ghost: true,
        ghost_alias: "Ghost #7109",
        escalated: false,
        escalation_reference: null,
        created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        backing_count: 0,
        user_has_backed: false
    },
    {
        id: "civic-005",
        author_name: "Pravin Kulkarni",
        author_avatar: "🌱",
        content: "Massive toxic white foam discharge and industrial effluent accumulation observed near the old bund barrage. Fish mortality confirmed by river inspection team.",
        message_type: "callout",
        category: "Water Waste",
        location: "Mula-Mutha Confluence, Bund Garden, Pune",
        is_ghost: false,
        ghost_alias: null,
        escalated: true,
        escalation_reference: "ESC-AG-8821",
        created_at: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
        backing_count: 6,
        user_has_backed: true
    }
];

let civicFilter = "all";
let isGhostModeActive = false;
let sessionGhostId = "Ghost #" + Math.floor(1000 + Math.random() * 9000);
let currentChatType = "general";
let selectedEscalateMsg = null;

function getStoredCivicMessages() {
    try {
        const stored = localStorage.getItem("antigram_civic_chat_v1");
        if (stored) return JSON.parse(stored);
    } catch (e) {
        console.error(e);
    }
    localStorage.setItem("antigram_civic_chat_v1", JSON.stringify(DEFAULT_CIVIC_MESSAGES));
    return DEFAULT_CIVIC_MESSAGES;
}

function saveCivicMessages(msgs) {
    localStorage.setItem("antigram_civic_chat_v1", JSON.stringify(msgs));
}

function renderCivicChat() {
    const listEl = document.getElementById("civicChatList");
    if (!listEl) return;

    const msgs = getStoredCivicMessages();
    const filtered = msgs.filter(m => {
        if (civicFilter === "callout") return m.message_type === "callout";
        if (civicFilter === "general") return m.message_type === "general";
        return true;
    });

    if (filtered.length === 0) {
        listEl.innerHTML = `<div class="empty-feed-state"><p>No messages match this filter.</p></div>`;
        return;
    }

    listEl.innerHTML = filtered.map(m => {
        const isCallout = m.message_type === "callout";
        const isAtThreshold = m.backing_count >= 5;
        const progressPct = Math.min(100, Math.round((m.backing_count / 5) * 100));

        return `
            <div class="civic-chat-card ${m.escalated ? 'card-escalated' : ''} ${isCallout ? 'card-callout' : ''}" id="civic-card-${m.id}">
                <div class="civic-card-header">
                    <div class="civic-author-group">
                        <div class="civic-avatar ${m.is_ghost ? 'avatar-ghost' : ''}">
                            ${m.is_ghost ? '👻' : (m.author_avatar || '👤')}
                        </div>
                        <div>
                            <div class="civic-name-row">
                                <strong class="${m.is_ghost ? 'name-ghost' : ''}">${m.is_ghost ? (m.ghost_alias || 'Ghost #XXXX') : m.author_name}</strong>
                                ${m.is_ghost ? '<span class="badge-ghost-tag">Ghost Mode</span>' : ''}
                                ${isCallout ? `<span class="badge-category-tag">${m.category || 'Pollution Callout'}</span>` : ''}
                            </div>
                            <span class="civic-timestamp">
                                ${new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                ${m.location ? ` &bull; 📍 ${m.location}` : ''}
                            </span>
                        </div>
                    </div>

                    ${m.escalated ? `
                        <span class="badge-escalated-pill">🏛️ Escalated #${m.escalation_reference || 'ESC-AG-8821'}</span>
                    ` : ''}
                </div>

                <p class="civic-card-content">${m.content}</p>

                ${isCallout ? `
                    <div class="civic-backing-strip">
                        <div class="backing-progress-wrap">
                            <div class="backing-progress-header">
                                <span>Societal Backing:</span>
                                <strong>${m.backing_count} / 5 Backers ${isAtThreshold ? '✓ Threshold Met!' : ''}</strong>
                            </div>
                            <div class="backing-bar-track">
                                <div class="backing-bar-fill ${isAtThreshold ? 'fill-ready' : ''}" style="width: ${progressPct}%;"></div>
                            </div>
                        </div>

                        <div class="backing-actions">
                            <button class="btn-back-issue ${m.user_has_backed ? 'backed' : ''}" onclick="handleToggleCivicBacking('${m.id}')">
                                ${m.user_has_backed ? '✓ You Backed' : '🤝 Back This Issue'} (${m.backing_count})
                            </button>

                            <button class="btn-req-govt ${isAtThreshold && !m.escalated ? 'btn-govt-ready' : ''} ${m.escalated ? 'btn-govt-done' : ''}" 
                                    onclick="openEscalationModal('${m.id}')">
                                🏛️ ${m.escalated ? 'View Dossier' : (isAtThreshold ? 'Request Govt. Action' : 'Preview Escalation')}
                            </button>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }).join("");
}

window.toggleGhostModeUI = function(checked) {
    isGhostModeActive = checked;
    const composer = document.getElementById("composerBox");
    const bar = document.getElementById("ghostModeBar");
    const icon = document.getElementById("ghostIcon");
    const badge = document.getElementById("ghostBadge");
    const sub = document.getElementById("ghostSub");
    const label = document.getElementById("ghostToggleLabel");
    const preview = document.getElementById("authorPreviewText");
    const btnSend = document.getElementById("btnSendChat");
    const user = getCurrentUser();

    if (checked) {
        if (composer) composer.classList.add("composer-ghost");
        if (bar) bar.classList.add("ghost-active");
        if (icon) icon.innerText = "👻";
        if (badge) {
            badge.className = "ghost-badge-active";
            badge.innerText = "● " + sessionGhostId;
        }
        if (sub) sub.innerText = "Real identity is masked. Network payload strips author credentials.";
        if (label) label.innerText = "Ghost Mode ON";
        if (preview) preview.innerHTML = `👻 Posting as <strong style="color:#c084fc;">${sessionGhostId}</strong> (Real identity hidden)`;
        if (btnSend) {
            btnSend.classList.add("btn-send-ghost");
            btnSend.innerText = "👻 Send as " + sessionGhostId;
        }
        showToast("Ghost Mode Enabled. Identity masked as " + sessionGhostId, "info");
    } else {
        if (composer) composer.classList.remove("composer-ghost");
        if (bar) bar.classList.remove("ghost-active");
        if (icon) icon.innerText = "👤";
        if (badge) {
            badge.className = "ghost-badge-inactive";
            badge.innerText = "Public Identity";
        }
        if (sub) sub.innerText = "Your real citizen name & validator badge will accompany this message.";
        if (label) label.innerText = "Enable Ghost Mode";
        if (preview) preview.innerHTML = `Posting publicly as <strong style="color:var(--primary);">${user.name}</strong>`;
        if (btnSend) {
            btnSend.classList.remove("btn-send-ghost");
            btnSend.innerText = currentChatType === "callout" ? "📢 Publish Pollution Callout" : "🚀 Send Message";
        }
        showToast("Ghost Mode Disabled. Posting with public credentials.", "info");
    }
};

window.switchChatType = function(type) {
    currentChatType = type;
    const tabGen = document.getElementById("tabGeneral");
    const tabCall = document.getElementById("tabCallout");
    const fields = document.getElementById("calloutFields");
    const btnSend = document.getElementById("btnSendChat");

    if (type === "callout") {
        if (tabCall) tabCall.classList.add("active");
        if (tabGen) tabGen.classList.remove("active");
        if (fields) fields.style.display = "grid";
        if (btnSend) {
            if (isGhostModeActive) {
                btnSend.innerText = "👻 Publish as " + sessionGhostId;
            } else {
                btnSend.innerText = "📢 Publish Pollution Callout";
            }
        }
    } else {
        if (tabGen) tabGen.classList.add("active");
        if (tabCall) tabCall.classList.remove("active");
        if (fields) fields.style.display = "none";
        if (btnSend) {
            if (isGhostModeActive) {
                btnSend.innerText = "👻 Send as " + sessionGhostId;
            } else {
                btnSend.innerText = "🚀 Send Message";
            }
        }
    }
};

window.handleCivicChatSubmit = function(e) {
    e.preventDefault();
    const content = document.getElementById("chatContent").value.trim();
    if (!content) return;

    const user = getCurrentUser();
    const newId = "civic-" + Date.now();
    const cat = document.getElementById("chatCategory").value;
    const loc = document.getElementById("chatLocation").value.trim();

    const newMsg = {
        id: newId,
        author_name: isGhostModeActive ? sessionGhostId : user.name,
        author_avatar: isGhostModeActive ? null : (user.avatar || "🌱"),
        content: content,
        message_type: currentChatType,
        category: currentChatType === "callout" ? cat : null,
        location: currentChatType === "callout" ? (loc || "Reported Location, Pune") : null,
        is_ghost: isGhostModeActive,
        ghost_alias: isGhostModeActive ? sessionGhostId : null,
        escalated: false,
        escalation_reference: null,
        created_at: new Date().toISOString(),
        backing_count: currentChatType === "callout" ? 1 : 0,
        user_has_backed: currentChatType === "callout"
    };

    const msgs = getStoredCivicMessages();
    msgs.unshift(newMsg);
    saveCivicMessages(msgs);

    document.getElementById("chatContent").value = "";
    if (document.getElementById("chatLocation")) document.getElementById("chatLocation").value = "";

    showToast(isGhostModeActive ? "Ghost message posted anonymously!" : "Message posted to Civic Feed!", "success");
    renderCivicChat();
};

window.handleToggleCivicBacking = function(id) {
    const msgs = getStoredCivicMessages();
    const msg = msgs.find(m => m.id === id);
    if (!msg) return;

    if (msg.user_has_backed) {
        msg.user_has_backed = false;
        msg.backing_count = Math.max(0, msg.backing_count - 1);
        showToast("Removed backing from this callout.", "info");
    } else {
        msg.user_has_backed = true;
        msg.backing_count = (msg.backing_count || 0) + 1;
        if (msg.backing_count >= 5 && !msg.escalated) {
            showToast("🎉 THRESHOLD REACHED (5/5 Backers)! 'Request Govt. Action' unlocked!", "success");
        } else {
            showToast("You backed this issue! (Total: " + msg.backing_count + "/5)", "success");
        }
    }

    saveCivicMessages(msgs);
    renderCivicChat();
};

window.openEscalationModal = function(id) {
    const msgs = getStoredCivicMessages();
    const msg = msgs.find(m => m.id === id);
    if (!msg) return;

    selectedEscalateMsg = msg;
    const modal = document.getElementById("escalationModal");
    const generatedRef = msg.escalation_reference || `ESC-AG-${Math.floor(1000 + Math.random() * 9000)}`;

    document.getElementById("modalBackerCountText").innerHTML = `<strong>${msg.backing_count} Verified Citizens</strong> have backed this issue`;
    document.getElementById("modalRefCode").innerText = "Ref ID: " + generatedRef;
    document.getElementById("modalCategory").innerText = msg.category || "Environmental Hazard";
    document.getElementById("modalLocation").innerText = msg.location || "Geotagged Incident, Pune";
    document.getElementById("modalTestimony").innerText = `"${msg.content}"`;

    const formalText = `================================================================================
FORMAL CIVIC GRIEVANCE & STATUTORY ENVIRONMENTAL ACTION NOTICE
Generated via Antigram Decentralized Citizen Surveillance Platform
Reference Tracking ID: ${generatedRef}
================================================================================

TO:
1. The Municipal Commissioner & Environment Officer, Pune Municipal Corporation (PMC)
2. The Member Secretary / Regional Officer, Maharashtra Pollution Control Board (MPCB)
3. The District Magistrate & Chairperson, District Environment Committee, Pune

SUBJECT:
Urgent Citizen Notice & Statutory Escalation regarding verified environmental violation:
${msg.category || 'Environmental Violation'} at ${msg.location || 'Reported Hotspot'}.

INCIDENT PARTICULARS:
- Incident Reference: ${generatedRef}
- Violation Category: ${msg.category || 'General Environmental Hazard'}
- Precise Location:   ${msg.location || 'Location documented by citizen geotags'}
- Incident Timestamp: ${new Date(msg.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
- Citizen Backing:    ${msg.backing_count} Verified Citizens / Independent Validators
- Author Identity:    ${msg.is_ghost ? 'Protected Whistleblower (Ghost Mode Verified)' : msg.author_name}

STATEMENT OF FACT:
"${msg.content}"

STATUTORY LEGAL BASES & DEMAND FOR ACTION:
1. Invocation of Right to Clean Environment under Article 21 of the Constitution of India.
2. Compliance enforcement under the Environment (Protection) Act, 1986, Air (Prevention and Control of Pollution) Act, 1981, and Water (Prevention and Control of Pollution) Act, 1974.
3. We hereby formally demand an unannounced field inspection by municipal / pollution board enforcement officers within 48 hours of transmission.
4. Immediate sealing, remediation, or penalty issuance under applicable statutory rules.

This grievance has reached the statutory civic threshold of verified citizens on the Antigram platform and is registered on the permanent public civic accountability ledger.

DATED: ${new Date().toLocaleDateString('en-IN', { dateStyle: 'full' })}
TRANSMITTED BY: Antigram Civic Action Escalation Engine
================================================================================`;

    document.getElementById("modalPetitionText").innerText = formalText;

    // Reset copy button texts
    const copyBtnH = document.getElementById("btnCopyPetitionHeader");
    const copyBtnF = document.getElementById("btnCopyPetitionFooter");
    if (copyBtnH) copyBtnH.innerText = "📋 Copy Petition";
    if (copyBtnF) copyBtnF.innerText = "Copy Text";

    // Reset escalate button state
    const btnEsc = document.getElementById("btnConfirmEscalate");
    const hintEl = document.getElementById("modalFooterHint");
    if (msg.escalated) {
        if (btnEsc) {
            btnEsc.innerText = "✓ Dispatched to Authorities";
            btnEsc.disabled = true;
            btnEsc.style.opacity = "0.7";
            btnEsc.style.cursor = "default";
        }
        if (hintEl) hintEl.innerText = `This grievance is formally registered under tracking code ${msg.escalation_reference || generatedRef}.`;
    } else {
        if (btnEsc) {
            btnEsc.innerText = "🚀 Dispatch to Authorities";
            btnEsc.disabled = false;
            btnEsc.style.opacity = "1";
            btnEsc.style.cursor = "pointer";
        }
        if (hintEl) hintEl.innerText = "Escalating assigns this petition to the public civic accountability queue.";
    }

    modal.style.display = "flex";
};

window.closeEscalationModal = function() {
    const modal = document.getElementById("escalationModal");
    if (modal) modal.style.display = "none";
};

window.copyPetitionText = function() {
    const text = document.getElementById("modalPetitionText").innerText;
    navigator.clipboard.writeText(text).then(() => {
        const copyBtnH = document.getElementById("btnCopyPetitionHeader");
        const copyBtnF = document.getElementById("btnCopyPetitionFooter");
        if (copyBtnH) copyBtnH.innerText = "✓ Copied!";
        if (copyBtnF) copyBtnF.innerText = "✓ Copied!";
        showToast("✓ Full Formal Petition copied to clipboard!", "success");
    }).catch(() => {
        showToast("Petition text copied to clipboard.", "info");
    });
};

window.confirmGovernmentEscalation = function() {
    if (!selectedEscalateMsg) return;
    const msgs = getStoredCivicMessages();
    const msg = msgs.find(m => m.id === selectedEscalateMsg.id);
    if (!msg) return;

    const ref = selectedEscalateMsg.escalation_reference || `ESC-AG-${Math.floor(1000 + Math.random() * 9000)}`;
    msg.escalated = true;
    msg.escalation_reference = ref;
    saveCivicMessages(msgs);

    showToast(`🏛️ Escalation dispatched! Official Tracking Code: ${ref}`, "success");
    closeEscalationModal();
    renderCivicChat();
};

window.filterCivicChat = function(type, btn) {
    civicFilter = type;
    document.querySelectorAll(".chat-filter-buttons .filter-pill").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    renderCivicChat();
};

window.resetCivicChatDemo = function() {
    localStorage.removeItem("antigram_civic_chat_v1");
    civicFilter = "all";
    const fresh = JSON.parse(JSON.stringify(DEFAULT_CIVIC_MESSAGES));
    localStorage.setItem("antigram_civic_chat_v1", JSON.stringify(fresh));

    document.querySelectorAll(".chat-filter-buttons .filter-pill").forEach(b => b.classList.remove("active"));
    const allBtn = document.querySelector(".chat-filter-buttons .filter-pill");
    if (allBtn) allBtn.classList.add("active");

    renderCivicChat();
    showToast("Demo state reset! Bhosari callout restored to 4/5 backers.", "success");
};

function initCivicChat() {
    const user = getCurrentUser();
    const nameEl = document.getElementById("chatSessionName");
    const roleEl = document.getElementById("chatSessionRole");
    const avatarEl = document.getElementById("chatSessionAvatar");
    if (nameEl) nameEl.innerText = user.name;
    if (roleEl) roleEl.innerText = user.role;
    if (avatarEl) avatarEl.innerText = user.avatar || "🌱";

    renderCivicChat();
}

// ==========================================
// 11. AUTO INITIALIZER ON DOM READY
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    getStoredReports();
    updateUserUI();
    renderFeed();
    setupFeedFilters();
    updateGovQueueCount();
    setupReportForm();
    setupAuthForms();
    renderTracker();
    renderProfile();
    renderCampaigns();
    initPollutionMap();
    initCivicChat();
});