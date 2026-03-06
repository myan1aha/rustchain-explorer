/**
 * RustChain Explorer - Miner Dashboard
 * Fetches and displays miner data from RustChain API
 */

const API_BASE = 'https://explorer.rustchain.org';
const REFRESH_INTERVAL = 30000; // 30 seconds

let minersData = [];
let sortColumn = 'last_attest';
let sortDirection = 'desc';

// DOM Elements
const minersTableBody = document.getElementById('minersTableBody');
const activeMinersEl = document.getElementById('activeMiners');
const currentEpochEl = document.getElementById('currentEpoch');
const epochProgressEl = document.getElementById('epochProgress');
const onlineRateEl = document.getElementById('onlineRate');
const totalSupplyEl = document.getElementById('totalSupply');
const lastUpdateEl = document.getElementById('lastUpdate');
const refreshBtn = document.getElementById('refreshBtn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchData();
    setupEventListeners();
    
    // Auto refresh every 30 seconds
    setInterval(fetchData, REFRESH_INTERVAL);
});

// Setup event listeners
function setupEventListeners() {
    refreshBtn.addEventListener('click', () => {
        fetchData();
    });
    
    // Table sorting
    document.querySelectorAll('.miners-table th').forEach(th => {
        th.addEventListener('click', () => {
            const column = th.dataset.sort;
            if (column) {
                handleSort(column);
            }
        });
    });
}

// Fetch all data
async function fetchData() {
    showLoading();
    
    try {
        const [miners, epoch, supply] = await Promise.all([
            fetchMiners(),
            fetchEpoch(),
            fetchSupply()
        ]);
        
        minersData = miners;
        updateStats(miners, epoch, supply);
        renderTable();
        updateLastUpdateTime();
        
    } catch (error) {
        console.error('Error fetching data:', error);
        showError('Failed to load data. Please try again.');
    }
}

// Fetch miners
async function fetchMiners() {
    const response = await fetch(`${API_BASE}/api/miners`);
    if (!response.ok) throw new Error('Failed to fetch miners');
    return response.json();
}

// Fetch epoch
async function fetchEpoch() {
    const response = await fetch(`${API_BASE}/epoch`);
    if (!response.ok) throw new Error('Failed to fetch epoch');
    return response.json();
}

// Fetch supply (using a default value if endpoint doesn't exist)
async function fetchSupply() {
    try {
        const response = await fetch(`${API_BASE}/api/supply`);
        if (response.ok) return response.json();
    } catch (e) {
        // Fallback
    }
    return { total_supply: 8388608 };
}

// Update statistics
function updateStats(miners, epoch, supply) {
    // Active miners
    activeMinersEl.textContent = miners.length.toLocaleString();
    
    // Current epoch
    if (epoch) {
        currentEpochEl.textContent = epoch.epoch;
        const progress = Math.round((epoch.slot / epoch.blocks_per_epoch) * 100);
        epochProgressEl.textContent = `Slot ${epoch.slot}/${epoch.blocks_per_epoch} (${progress}%)`;
    }
    
    // Online rate
    const onlineMiners = miners.filter(m => isOnline(m.last_attest)).length;
    const onlineRate = Math.round((onlineMiners / miners.length) * 100);
    onlineRateEl.textContent = `${onlineRate}%`;
    
    // Total supply
    if (supply) {
        totalSupplyEl.textContent = formatNumber(supply.total_supply || 8388608);
    }
}

// Render miners table
function renderTable() {
    if (minersData.length === 0) {
        showError('No miners found');
        return;
    }
    
    // Sort data
    const sortedData = [...minersData].sort((a, b) => {
        let valA = a[sortColumn];
        let valB = b[sortColumn];
        
        // Handle string comparison
        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();
        
        if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
        if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
        return 0;
    });
    
    // Render rows
    minersTableBody.innerHTML = sortedData.map(miner => {
        const isMinerOnline = isOnline(miner.last_attest);
        const timeAgo = formatTimeAgo(miner.last_attest);
        const archBadge = getArchBadge(miner);
        
        return `
            <tr>
                <td>
                    <div class="miner-cell">
                        <div class="miner-avatar">${getInitials(miner.miner)}</div>
                        <span class="miner-name">${escapeHtml(truncateString(miner.miner, 30))}</span>
                    </div>
                </td>
                <td>${archBadge}</td>
                <td><span class="multiplier">${miner.antiquity_multiplier}x</span></td>
                <td>
                    <div class="time-cell">${formatTimestamp(miner.last_attest)}</div>
                    <div class="time-ago">${timeAgo}</div>
                </td>
                <td>
                    <span class="status-badge ${isMinerOnline ? 'online' : 'offline'}">
                        <span class="status-dot-small"></span>
                        ${isMinerOnline ? 'Online' : 'Offline'}
                    </span>
                </td>
            </tr>
        `;
    }).join('');
}

// Get architecture badge
function getArchBadge(miner) {
    const arch = miner.device_arch?.toLowerCase() || '';
    const family = miner.device_family?.toLowerCase() || '';
    const hardware = miner.hardware_type || '';
    
    if (arch.includes('g4')) {
        return `<span class="arch-badge g4">🔥 G4 PowerPC</span>`;
    } else if (arch.includes('g5')) {
        return `<span class="arch-badge g5">⚡ G5 PowerPC</span>`;
    } else if (family.includes('apple') || arch.includes('apple') || arch.includes('m1') || arch.includes('m2') || arch.includes('m3') || arch.includes('m4')) {
        return `<span class="arch-badge apple">🍎 Apple Silicon</span>`;
    } else if (arch.includes('modern')) {
        return `<span class="arch-badge modern">💻 Modern</span>`;
    } else if (family.includes('powerpc')) {
        return `<span class="arch-badge g5">⚡ PowerPC</span>`;
    } else if (hardware.includes('x86') || family.includes('x86')) {
        return `<span class="arch-badge x86">🔧 x86-64</span>`;
    }
    
    return `<span class="arch-badge unknown">❓ ${escapeHtml(truncateString(hardware || arch, 15))}</span>`;
}

// Check if miner is online (attested within last 5 minutes)
function isOnline(lastAttest) {
    if (!lastAttest) return false;
    const lastAttestTime = new Date(lastAttest * 1000);
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return lastAttestTime > fiveMinutesAgo;
}

// Format time ago
function formatTimeAgo(timestamp) {
    if (!timestamp) return 'Never';
    
    const date = new Date(timestamp * 1000);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
}

// Format timestamp
function formatTimestamp(timestamp) {
    if (!timestamp) return '-';
    const date = new Date(timestamp * 1000);
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Handle sort
function handleSort(column) {
    if (sortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        sortColumn = column;
        sortDirection = 'desc';
    }
    
    // Update UI
    document.querySelectorAll('.miners-table th').forEach(th => {
        th.classList.remove('sorted-asc', 'sorted-desc');
        if (th.dataset.sort === column) {
            th.classList.add(sortDirection === 'asc' ? 'sorted-asc' : 'sorted-desc');
        }
    });
    
    renderTable();
}

// Update last update time
function updateLastUpdateTime() {
    const now = new Date();
    lastUpdateEl.textContent = `Last updated: ${now.toLocaleTimeString()}`;
}

// Show loading state
function showLoading() {
    refreshBtn.classList.add('refreshing');
}

// Show error
function showError(message) {
    minersTableBody.innerHTML = `
        <tr>
            <td colspan="5" class="loading" style="color: #e74c3c;">
                ⚠️ ${escapeHtml(message)}
            </td>
        </tr>
    `;
    refreshBtn.classList.remove('refreshing');
}

// Utility: Get initials
function getInitials(name) {
    if (!name) return '?';
    return name.substring(0, 2).toUpperCase();
}

// Utility: Truncate string
function truncateString(str, maxLength) {
    if (!str) return '';
    if (str.length <= maxLength) return str;
    return str.substring(0, maxLength) + '...';
}

// Utility: Format number
function formatNumber(num) {
    return num.toLocaleString();
}

// Utility: Escape HTML
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { fetchData, isOnline, formatTimeAgo };
}
