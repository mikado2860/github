lucide.createIcons();

// --- AUTHENTICATION LOGIC ---
let isLoginMode = true;

function toggleAuthMode() {
    isLoginMode = !isLoginMode;
    document.getElementById('auth-subtitle').innerText = isLoginMode ? "Welcome back!" : "Join the future of finance";
    document.getElementById('auth-btn').innerText = isLoginMode ? "Login" : "Register";
    document.getElementById('register-fields').classList.toggle('hidden', isLoginMode);
    document.getElementById('auth-toggle-btn').innerText = isLoginMode ? "Create a new account" : "I have an account";
}

document.getElementById('auth-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value;
    const pass = document.getElementById('auth-pass').value;

    if (isLoginMode) {
        const users = JSON.parse(localStorage.getItem('easy_users') || "[]");
        const user = users.find(u => u.email === email && u.pass === pass);
        if (user) loginSuccess(user);
        else showToast("Invalid Credentials");
    } else {
        const name = document.getElementById('reg-name').value;
        const users = JSON.parse(localStorage.getItem('easy_users') || "[]");
        users.push({ name, email, pass, balance: 45285 });
        localStorage.setItem('easy_users', JSON.stringify(users));
        showToast("Registration successful! Now login.");
        toggleAuthMode();
    }
});

function loginSuccess(user) {
    localStorage.setItem('easy_session', JSON.stringify(user));
    document.getElementById('auth-page').classList.add('hidden');
    document.getElementById('app-content').classList.remove('hidden');
    document.getElementById('user-display').innerText = `Hello, ${user.name.split(' ')[0]} ⚡`;
    switchPage('dashboard');
}

function logout() { localStorage.removeItem('easy_session'); location.reload(); }

// --- PAGE TEMPLATES ---
const pages = {
    dashboard: `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div class="bg-white p-8 rounded-[2.5rem] shadow-sm">
                <p class="text-slate-400 text-xs font-black uppercase tracking-widest">Available Balance</p>
                <h3 class="text-4xl font-black mt-2 tracking-tighter text-blue-600">$45,285.00</h3>
            </div>
            <div class="bg-white p-8 rounded-[2.5rem] shadow-sm">
                <p class="text-slate-400 text-xs font-black uppercase tracking-widest">Total Savings</p>
                <h3 class="text-4xl font-black mt-2 tracking-tighter text-slate-800">$12,400.00</h3>
            </div>
        </div>
        <div class="bg-white p-8 rounded-[2.5rem] shadow-sm h-[350px]">
            <canvas id="mainChart"></canvas>
        </div>
    `,
    wallet: `
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div class="lg:col-span-2 space-y-6">
                <div class="bg-gradient-to-br from-blue-700 to-indigo-900 p-8 rounded-[3rem] text-white shadow-2xl h-56 flex flex-col justify-between">
                    <p class="text-xs font-bold uppercase opacity-60 tracking-widest">Active Wallet</p>
                    <h2 class="text-3xl font-mono tracking-tighter">EASY-9902-1188</h2>
                    <div class="flex justify-between items-center"><p class="font-black text-2xl">$45,285</p><i data-lucide="contactless"></i></div>
                </div>
                <div class="bg-white p-8 rounded-[2.5rem] shadow-sm">
                    <h3 class="font-black italic text-xs uppercase mb-4 text-slate-400">Spending Trends</h3>
                    <div class="h-[250px] w-full"><canvas id="walletChart"></canvas></div>
                </div>
            </div>
            <div class="bg-slate-900 p-8 rounded-[3rem] text-white space-y-6">
                <h3 class="text-xl font-black italic">Quick Actions</h3>
                <button onclick="showToast('Connecting Bank...')" class="w-full bg-blue-600 py-4 rounded-2xl font-black hover:bg-blue-700 transition-all">Add Funds</button>
                <button onclick="showToast('Withdrawal Portal Open')" class="w-full bg-white/10 py-4 rounded-2xl font-black hover:bg-white/20 transition-all">Withdraw</button>
            </div>
        </div>
    `,
    payments: `
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
            <button onclick="showToast('Topping up MTN...')" class="bg-white p-8 rounded-[2rem] text-center hover:scale-105 transition-all">
                <div class="w-12 h-12 bg-yellow-400 rounded-2xl mx-auto mb-3"></div><p class="font-black">MTN</p>
            </button>
            <button onclick="showToast('Topping up Airtel...')" class="bg-white p-8 rounded-[2rem] text-center hover:scale-105 transition-all">
                <div class="w-12 h-12 bg-red-600 rounded-2xl mx-auto mb-3"></div><p class="font-black">Airtel</p>
            </button>
        </div>
    `,
    transactions: `
        <div class="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden">
            <div class="p-8 border-b font-black italic">Transaction History</div>
            <div class="p-20 text-center text-slate-300 font-bold italic">You haven't made any transactions yet.</div>
        </div>
    `
};

// --- CORE FUNCTIONS ---
function switchPage(pageId) {
    const container = document.getElementById('dynamic-content');
    document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
    if(document.getElementById(`nav-${pageId}`)) document.getElementById(`nav-${pageId}`).classList.add('active');
    
    document.getElementById('page-title').innerText = pageId;
    container.innerHTML = pages[pageId];
    lucide.createIcons();

    if(pageId === 'dashboard') initChart('mainChart');
    if(pageId === 'wallet') initChart('walletChart');
}

function initChart(id) {
    const ctx = document.getElementById(id);
    if(!ctx) return;
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            datasets: [{
                data: [15, 25, 20, 35, 28, 45],
                borderColor: '#2563eb',
                tension: 0.4,
                fill: true,
                backgroundColor: 'rgba(37, 99, 235, 0.03)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { display: false }, x: { grid: { display: false } } }
        }
    });
}

// --- BACKGROUND ANIMATION ---
const canvas = document.getElementById('bg-canvas');
const bgCtx = canvas.getContext('2d');
let points = [];

function initBg() {
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    points = [];
    for(let i=0; i<10; i++) points.push({ x:Math.random()*canvas.width, y:Math.random()*canvas.height, r:200+Math.random()*200, vx:(Math.random()-0.5), vy:(Math.random()-0.5) });
}

function animate() {
    bgCtx.clearRect(0,0,canvas.width,canvas.height);
    points.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if(p.x<0 || p.x>canvas.width) p.vx*=-1;
        if(p.y<0 || p.y>canvas.height) p.vy*=-1;
        let g = bgCtx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);
        g.addColorStop(0,'rgba(37,99,235,0.04)'); g.addColorStop(1,'rgba(255,255,255,0)');
        bgCtx.fillStyle = g; bgCtx.beginPath(); bgCtx.arc(p.x,p.y,p.r,0,Math.PI*2); bgCtx.fill();
    });
    requestAnimationFrame(animate);
}

function showToast(msg) {
    const t = document.getElementById('toast');
    document.getElementById('toast-msg').innerText = msg;
    t.classList.remove('translate-y-32');
    setTimeout(() => t.classList.add('translate-y-32'), 3000);
}

// SESSION CHECK
window.onload = () => {
    initBg(); animate();
    const session = localStorage.getItem('easy_session');
    if (session) loginSuccess(JSON.parse(session));
};