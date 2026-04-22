// ============ GLOBAL STATE (linked to DB) ============
let currentUserRole = '';
let currentUser = null;

// Initialize data from DB
let vehicles = DB.getVehicles();
let users = DB.getUsers();
let uploadedReceipts = [];
let settings = DB.getSettings();

// ============ AUTH FUNCTIONS ============
function login() {
    // Get elements with null checks
    const usernameInput = document.getElementById('login-username');
    const passwordInput = document.getElementById('login-password');
    const errorMsg = document.getElementById('login-error');
    
    if (!usernameInput || !passwordInput || !errorMsg) {
        console.error('Login form elements not found');
        return;
    }
    
    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    
    // Validate inputs
    if (!username || !password) {
        errorMsg.textContent = 'Please enter username and password';
        errorMsg.classList.remove('hidden');
        return;
    }
    
    // Check if DB is available
    if (typeof DB === 'undefined') {
        // Fallback for testing without DB - simple validation
        if ((username === 'admin' || username === 'user' || username === 'jane') && password === '123456') {
            errorMsg.classList.add('hidden');
            currentUserRole = username === 'admin' ? 'admin' : 'user';
            currentUser = { _id: username === 'admin' ? 1 : 2, name: username === 'admin' ? 'Admin User' : 'John Driver', role: currentUserRole };
            
            document.getElementById('login-screen').classList.add('hidden');
            document.getElementById('app-view').classList.remove('hidden');
            
            if (currentUserRole === 'admin') {
                document.getElementById('admin-vehicle-controls').classList.remove('hidden');
                document.getElementById('admin-user-management').classList.remove('hidden');
                document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('hidden'));
            }
            
            document.getElementById('user-display').textContent = currentUser.name;
            showPage('analytics');
            initChart();
            updateAnalytics();
            return;
        }
        errorMsg.textContent = 'Database not loaded. Using fallback login: admin/123456 or user/123456';
        errorMsg.classList.remove('hidden');
        return;
    }
    
    // Find user in DB
    const user = DB.findUserByUsername(username);
    
    if (!user || user.password !== password) {
        errorMsg.textContent = 'Invalid username or password';
        errorMsg.classList.remove('hidden');
        return;
    }
    
    // Success - hide error and proceed
    errorMsg.classList.add('hidden');
    
    // Set current user
    currentUserRole = user.role;
    currentUser = user;
    
    // Show app view
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('app-view').classList.remove('hidden');
    
    // Show admin controls
    if (user.role === 'admin') {
        document.getElementById('admin-vehicle-controls').classList.remove('hidden');
        document.getElementById('admin-user-management').classList.remove('hidden');
        // Show admin-only nav items
        document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('hidden'));
    }
    
    // Initialize data
    renderApplications();
    renderTrashBin();
    renderReceiptHistory();
    
    // Update profile display
    document.getElementById('user-display').textContent = user.name;
    
    showPage('analytics');
    initChart();
    updateAnalytics();
}

// ============ NAVIGATION ============
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    document.getElementById(pageId).classList.remove('hidden');
    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
    document.getElementById('nav-' + pageId).classList.add('active');
    document.getElementById('sidebar').classList.remove('open');
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

// ============ ANALYTICS CHART ============
function initChart() {
    const ctx = document.getElementById('usageChart').getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr'],
            datasets: [{ 
                label: 'Fuel Usage (L)', 
                data: [120, 190, 300, 250], 
                backgroundColor: 'rgba(102, 126, 234, 0.8)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 1,
                borderRadius: 8,
                barThickness: 40
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });
}

function updateAnalytics() {
    const analytics = DB.getAnalytics();
    document.querySelector('#analytics .grid .card:nth-child(1) p.text-2xl').textContent = analytics.totalFuel + 'L';
    document.querySelector('#analytics .grid .card:nth-child(2) p.text-2xl').textContent = '$' + analytics.totalCost.toLocaleString();
    document.querySelector('#analytics .grid .card:nth-child(3) p.text-2xl').textContent = vehicles.length;
}

// ============ SETTINGS TOGGLES ============
function toggleSetting(setting) {
    settings[setting] = !settings[setting];
    const btn = document.getElementById('toggle-' + setting);
    if (settings[setting]) {
        btn.classList.remove('bg-gray-300');
        btn.classList.add('bg-indigo-600');
        btn.querySelector('span').classList.remove('left-1');
        btn.querySelector('span').classList.add('right-1');
    } else {
        btn.classList.remove('bg-indigo-600');
        btn.classList.add('bg-gray-300');
        btn.querySelector('span').classList.remove('right-1');
        btn.querySelector('span').classList.add('left-1');
    }
    showToast(`${setting.replace(/([A-Z])/g, ' $1').trim()} ${settings[setting] ? 'enabled' : 'disabled'}`);
}

// ============ VEHICLE MANAGEMENT ============
function renderVehicles() {
    vehicles = DB.getVehicles(); // Refresh from DB
    const tbody = document.querySelector('#vehicles table tbody');
    tbody.innerHTML = vehicles.map(v => `
        <tr class="border-b border-gray-100 hover:bg-gray-50">
            <td class="py-4 font-medium">${v.name}</td>
            <td class="py-4"><span class="px-3 py-1 rounded-full text-sm ${v.status === 'Available' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}">${v.status}</span></td>
            <td class="py-4">
                <button onclick="applyVehicle(${v._id})" class="text-blue-600 hover:text-blue-800 font-medium">Apply</button>
                ${currentUserRole === 'admin' ? `<button onclick="deleteVehicle(${v._id})" class="text-red-500 hover:text-red-700 font-medium ml-3">Delete</button>` : ''}
            </td>
        </tr>
    `).join('');
}

function applyVehicle(id) {
    const vehicle = DB.findVehicleById(id);
    
    if (!vehicle) {
        showToast('Vehicle not found', 'error');
        return;
    }
    
    if (vehicle.status !== 'Available') {
        showToast('Vehicle is currently in use', 'error');
        return;
    }
    
    // Check if user already has a pending application for this vehicle
    const existingApp = DB.getPendingApplications().find(a => a.vehicleId === id && a.userId === currentUser._id);
    if (existingApp) {
        showToast('You already have a pending application for this vehicle', 'error');
        return;
    }
    
    // Create application instead of direct assignment
    const application = DB.createApplication({
        vehicleId: id,
        vehicleName: vehicle.name,
        userId: currentUser._id,
        userName: currentUser.name
    });
    
    showToast(`Application submitted for ${vehicle.name}. Waiting for admin approval.`);
}

function deleteVehicle(id) {
    const vehicle = DB.findVehicleById(id);
    if (!vehicle) {
        showToast('Vehicle not found', 'error');
        return;
    }
    
    // Confirm deletion
    const confirmDelete = confirm(`Are you sure you want to delete ${vehicle.name}?`);
    if (confirmDelete) {
        DB.deleteVehicle(id);
        renderVehicles();
        showToast(`${vehicle.name} has been deleted`);
    }
}

function addVehicle() {
    const name = prompt('Enter vehicle name:');
    if (name) {
        DB.createVehicle({ name: name });
        renderVehicles();
        showToast(`${name} added to fleet`);
    }
}

// ============ VEHICLE APPLICATIONS (ADMIN) ============
function renderApplications() {
    const applications = DB.getPendingApplications();
    const tbody = document.querySelector('#applications-table-body');
    
    if (applications.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="py-4 text-center text-gray-500">No pending applications</td></tr>';
        return;
    }
    
    tbody.innerHTML = applications.map(app => `
        <tr class="border-b border-gray-100 hover:bg-gray-50">
            <td class="py-4 font-medium">${app.vehicleName}</td>
            <td class="py-4">${app.userName}</td>
            <td class="py-4 text-gray-500 text-sm">${new Date(app.appliedAt).toLocaleDateString()}</td>
            <td class="py-4"><span class="px-3 py-1 rounded-full text-sm bg-yellow-100 text-yellow-700">Pending</span></td>
            <td class="py-4">
                <button onclick="approveApplication(${app._id})" class="text-green-600 hover:text-green-800 font-medium mr-3">Approve</button>
                <button onclick="rejectApplication(${app._id})" class="text-red-500 hover:text-red-700 font-medium">Reject</button>
            </td>
        </tr>
    `).join('');
}

function approveApplication(id) {
    const app = DB.getApplications().find(a => a._id === id);
    if (!app) {
        showToast('Application not found', 'error');
        return;
    }
    
    // Update vehicle status to "In Use" and assign to user
    DB.updateVehicle(app.vehicleId, { 
        status: 'In Use', 
        assignedTo: app.userId,
        assignedAt: new Date().toISOString()
    });
    
    // Update application status
    DB.updateApplicationStatus(id, 'approved');
    
    // Remove from pending applications
    DB.deleteApplication(id);
    
    renderApplications();
    renderVehicles();
    showToast(`Application approved! ${app.vehicleName} assigned to ${app.userName}`);
}

function rejectApplication(id) {
    const app = DB.getApplications().find(a => a._id === id);
    if (!app) {
        showToast('Application not found', 'error');
        return;
    }
    
    // Move to trash bin
    DB.addToTrashBin(app);
    
    // Delete from applications
    DB.deleteApplication(id);
    
    renderApplications();
    showToast(`Application rejected and moved to trash bin`);
}

// ============ TRASH BIN (ADMIN) ============
function renderTrashBin() {
    const trashItems = DB.getTrashBin();
    const tbody = document.querySelector('#trash-table-body');
    
    if (trashItems.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="py-4 text-center text-gray-500">Trash bin is empty</td></tr>';
        return;
    }
    
    tbody.innerHTML = trashItems.map(item => `
        <tr class="border-b border-gray-100 hover:bg-gray-50">
            <td class="py-4 font-medium">${item.vehicleName}</td>
            <td class="py-4">${item.userName}</td>
            <td class="py-4 text-gray-500 text-sm">${new Date(item.appliedAt).toLocaleDateString()}</td>
            <td class="py-4 text-gray-500 text-sm">${new Date(item.deletedAt).toLocaleDateString()}</td>
            <td class="py-4">
                <button onclick="restoreFromTrash(${item._id})" class="text-blue-600 hover:text-blue-800 font-medium">Restore</button>
            </td>
        </tr>
    `).join('');
}

function restoreFromTrash(id) {
    const trashItem = DB.getTrashBin().find(t => t._id === id);
    if (!trashItem) {
        showToast('Item not found', 'error');
        return;
    }
    
    // Restore as pending application
    DB.createApplication({
        vehicleId: trashItem.vehicleId,
        vehicleName: trashItem.vehicleName,
        userId: trashItem.userId,
        userName: trashItem.userName
    });
    
    // Remove from trash
    DB.restoreFromTrash(id);
    
    renderTrashBin();
    renderApplications();
    showToast('Application restored to pending');
}

function emptyTrashBin() {
    if (confirm('Are you sure you want to permanently delete all items in the trash bin?')) {
        DB.emptyTrashBin();
        renderTrashBin();
        showToast('Trash bin emptied');
    }
}

// ============ GAS SLIP UPLOAD ============
let uploadedReceipts = [];

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            uploadedReceipts.push({
                name: file.name,
                date: new Date().toLocaleDateString(),
                size: (file.size / 1024).toFixed(1) + ' KB',
                preview: e.target.result,
                uploadedAt: new Date().toISOString()
            });
            showToast(`${file.name} uploaded successfully`);
        };
        reader.readAsDataURL(file);
    }
}

function submitReceipt() {
    if (uploadedReceipts.length === 0) {
        showToast('Please upload a receipt first', 'error');
        return;
    }
    
    // Save to DB
    uploadedReceipts.forEach(receipt => {
        DB.createGasSlip({
            vehicleId: 1, // Default vehicle
            userId: currentUser ? currentUser._id : 2,
            amount: parseFloat((Math.random() * 50 + 20).toFixed(2)),
            liters: parseFloat((Math.random() * 30 + 10).toFixed(1)),
            station: 'Shell',
            date: new Date().toISOString().split('T')[0]
        });
    });
    
    showToast('Receipt submitted for processing');
    uploadedReceipts = [];
    document.querySelector('#gas-slip input[type="file"]').value = '';
    renderReceiptHistory();
}

// ============ RECEIPT HISTORY ============
function renderReceiptHistory() {
    const gasSlips = DB.getGasSlips();
    const tbody = document.querySelector('#receipt-history-body');
    
    if (!tbody) return;
    
    if (gasSlips.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="py-4 text-center text-gray-500">No receipts found</td></tr>';
        return;
    }
    
    tbody.innerHTML = gasSlips.map(slip => {
        const user = DB.findUserById(slip.userId);
        const vehicle = DB.findVehicleById(slip.vehicleId);
        return `
            <tr class="border-b border-gray-100 hover:bg-gray-50">
                <td class="py-4 font-medium">${slip._id}</td>
                <td class="py-4">${vehicle ? vehicle.name : 'N/A'}</td>
                <td class="py-4">${user ? user.name : 'N/A'}</td>
                <td class="py-4">${slip.liters}L</td>
                <td class="py-4">$${slip.amount.toFixed(2)}</td>
                <td class="py-4 text-gray-500 text-sm">${slip.date}</td>
                <td class="py-4">
                    <button onclick="printReceipt(${slip._id})" class="text-blue-600 hover:text-blue-800 font-medium mr-2">Print</button>
                    <button onclick="viewReceipt(${slip._id})" class="text-green-600 hover:text-green-800 font-medium">View</button>
                </td>
            </tr>
        `;
    }).join('');
}

function printReceipt(id) {
    const slip = DB.getGasSlips().find(s => s._id === id);
    if (!slip) {
        showToast('Receipt not found', 'error');
        return;
    }
    
    const user = DB.findUserById(slip.userId);
    const vehicle = DB.findVehicleById(slip.vehicleId);
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Receipt #${slip._id}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 40px; max-width: 400px; margin: 0 auto; }
                .header { text-align: center; margin-bottom: 30px; }
                .header h1 { margin: 0; color: #333; }
                .detail { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
                .label { color: #666; }
                .value { font-weight: bold; }
                .total { font-size: 24px; text-align: center; margin-top: 20px; color: #667eea; }
                .footer { text-align: center; margin-top: 30px; color: #999; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Gas Slip Receipt</h1>
                <p>#${slip._id}</p>
            </div>
            <div class="detail"><span class="label">Vehicle:</span><span class="value">${vehicle ? vehicle.name : 'N/A'}</span></div>
            <div class="detail"><span class="label">Driver:</span><span class="value">${user ? user.name : 'N/A'}</span></div>
            <div class="detail"><span class="label">Station:</span><span class="value">${slip.station}</span></div>
            <div class="detail"><span class="label">Date:</span><span class="value">${slip.date}</span></div>
            <div class="detail"><span class="label">Liters:</span><span class="value">${slip.liters}L</span></div>
            <div class="total">$${slip.amount.toFixed(2)}</div>
            <div class="footer">
                <p>Fleet Management System</p>
                <p>Generated on ${new Date().toLocaleString()}</p>
            </div>
            <script>window.print();</script>
        </body>
        </html>
    `);
    printWindow.document.close();
}

function viewReceipt(id) {
    const slip = DB.getGasSlips().find(s => s._id === id);
    if (!slip) {
        showToast('Receipt not found', 'error');
        return;
    }
    
    const user = DB.findUserById(slip.userId);
    const vehicle = DB.findVehicleById(slip.vehicleId);
    
    alert(`Receipt Details:\n\nID: ${slip._id}\nVehicle: ${vehicle ? vehicle.name : 'N/A'}\nDriver: ${user ? user.name : 'N/A'}\nStation: ${slip.station}\nDate: ${slip.date}\nLiters: ${slip.liters}L\nAmount: $${slip.amount.toFixed(2)}`);
}

// ============ ADMIN USER MANAGEMENT ============
function openUserManagement() {
    users = DB.getUsers(); // Refresh from DB
    const modal = document.createElement('div');
    modal.id = 'user-modal';
    modal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
            <div class="p-6 border-b border-gray-200 flex justify-between items-center">
                <h3 class="text-xl font-bold">Manage Users</h3>
                <button onclick="closeUserManagement()" class="text-gray-500 hover:text-gray-700">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
            </div>
            <div class="p-6 overflow-y-auto max-h-[60vh]">
                <table class="w-full">
                    <thead><tr class="border-b"><th class="pb-3 text-left">Name</th><th class="pb-3 text-left">Email</th><th class="pb-3 text-left">Role</th><th class="pb-3 text-left">Action</th></tr></thead>
                    <tbody id="user-table-body">
                        ${users.map(u => `
                            <tr class="border-b">
                                <td class="py-3">${u.name}</td>
                                <td class="py-3">${u.email}</td>
                                <td class="py-3"><span class="px-2 py-1 rounded text-sm ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}">${u.role}</span></td>
                                <td class="py-3">
                                    <button onclick="deleteUser(${u._id})" class="text-red-500 hover:text-red-700">Remove</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <div class="p-6 border-t border-gray-200">
                <button onclick="addUser()" class="btn-primary text-white px-6 py-2 rounded-xl">+ Add User</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function closeUserManagement() {
    document.getElementById('user-modal').remove();
}

function addUser() {
    const name = prompt('Enter user name:');
    const email = prompt('Enter user email:');
    if (name && email) {
        DB.createUser({ name: name, email: email, role: 'user', password: 'password123' });
        openUserManagement();
        showToast('User added');
    }
}

function deleteUser(id) {
    if (confirm('Remove this user?')) {
        DB.deleteUser(id);
        openUserManagement();
        showToast('User removed');
    }
}

// ============ TOAST NOTIFICATIONS ============
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `fixed bottom-4 right-4 px-6 py-3 rounded-xl shadow-lg transform transition-all duration-300 translate-y-20 opacity-0 z-50 ${type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.remove('translate-y-20', 'opacity-0');
    }, 10);
    
    setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}