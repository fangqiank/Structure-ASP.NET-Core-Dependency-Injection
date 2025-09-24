// API Base URL - Update this to match your ASP.NET Core application URL
const API_BASE_URL = ''; // Use relative URL since frontend is served from same domain

// Global variables
let users = [];
let filteredUsers = [];

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function () {
    loadUsers();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    const form = document.getElementById('userForm');
    form.addEventListener('submit', handleFormSubmit);
}

// Form Submission Handler
async function handleFormSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const userData = {
        name: formData.get('name'),
        email: formData.get('email')
    };

    if (!userData.name || !userData.email) {
        showToast('Please fill in all fields', 'error');
        return;
    }

    try {
        const button = event.target.querySelector('button[type="submit"]');
        const originalText = button.innerHTML;
        button.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Creating...';
        button.disabled = true;

        const url = `${API_BASE_URL}/api/users`;
        console.log('Creating user at:', url);
        console.log('User data:', userData);

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });

        console.log('Response status:', response.status);
        console.log('Response ok:', response.ok);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Error response:', errorText);
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const newUser = await response.json();
        console.log('Created user:', newUser);
        showToast(`User "${newUser.name}" created successfully!`, 'success');

        // Reset form
        event.target.reset();

        // Reload users
        await loadUsers();

    } catch (error) {
        console.error('Error creating user:', error);
        showToast('Error creating user. Please try again.', 'error');
    } finally {
        const button = event.target.querySelector('button[type="submit"]');
        button.innerHTML = '<i class="fas fa-plus mr-2"></i>Create User';
        button.disabled = false;
    }
}

// Load Users from API
async function loadUsers() {
    showLoading(true);

    try {
        const url = `${API_BASE_URL}/api/users`;
        console.log('Loading users from:', url);
        const response = await fetch(url);
        console.log('Response status:', response.status);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        users = await response.json();
        console.log('Loaded users:', users);
        filteredUsers = [...users];
        renderUsers();
        updateStatistics();

    } catch (error) {
        console.error('Error loading users:', error);
        showToast('Error loading users. Please check if the API is running.', 'error');
        showEmptyState(true);
    } finally {
        showLoading(false);
    }
}

// Render Users to Table
function renderUsers() {
    const usersList = document.getElementById('usersList');
    console.log('Rendering users, filteredUsers count:', filteredUsers.length);

    if (filteredUsers.length === 0) {
        console.log('No users to render, showing empty state');
        showEmptyState(true);
        return;
    }

    showEmptyState(false);
    console.log('Rendering users table with', filteredUsers.length, 'users');

    usersList.innerHTML = filteredUsers.map(user => `
        <tr class="fade-in hover:bg-gray-50" id="user-${user.id}">
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <div class="flex-shrink-0 h-10 w-10 bg-blue-500 rounded-full flex items-center justify-center">
                        <span class="text-white font-semibold">${user.name.charAt(0).toUpperCase()}</span>
                    </div>
                    <div class="ml-4">
                        <div class="text-sm font-medium text-gray-900">${user.name}</div>
                        <div class="text-sm text-gray-500">ID: ${user.id}</div>
                    </div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${user.email}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-500">${formatDate(user.createdAt)}</div>
                <div class="text-xs text-gray-400">${timeAgo(user.createdAt)}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button onclick="viewUser(${user.id})" 
                        class="text-blue-600 hover:text-blue-900 mr-3" 
                        title="View Details">
                    <i class="fas fa-eye"></i>
                </button>
                <button onclick="deleteUser(${user.id})" 
                        class="text-red-600 hover:text-red-900" 
                        title="Delete User">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// View User Details
async function viewUser(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users/${userId}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const user = await response.json();
        showToast(`Viewing ${user.name} (${user.email})`, 'info');

        // Highlight the user row
        document.querySelectorAll('tr').forEach(row => row.classList.remove('bg-blue-50'));
        const userRow = document.getElementById(`user-${userId}`);
        if (userRow) {
            userRow.classList.add('bg-blue-50');
        }

    } catch (error) {
        console.error('Error viewing user:', error);
        showToast('Error loading user details.', 'error');
    }
}

// Delete User
async function deleteUser(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    if (!confirm(`Are you sure you want to delete "${user.name}"? This action cannot be undone.`)) {
        return;
    }

    try {
        const url = `${API_BASE_URL}/api/users/${userId}`;
        console.log('Deleting user at:', url);
        const response = await fetch(url, {
            method: 'DELETE'
        });
        console.log('Delete response status:', response.status);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        showToast(`User "${user.name}" deleted successfully!`, 'success');
        console.log('About to reload users after deletion...');

        // Remove the user from the DOM immediately for instant feedback
        const userRow = document.getElementById(`user-${userId}`);
        if (userRow) {
            console.log('Removing user row from DOM:', userRow);
            userRow.remove();
        }

        // Remove the user from the local arrays
        users = users.filter(u => u.id !== userId);
        filteredUsers = filteredUsers.filter(u => u.id !== userId);
        updateStatistics(); // Update stats

        // Check if we need to show empty state
        if (filteredUsers.length === 0) {
            showEmptyState(true);
        }

        // Then reload from API to ensure consistency
        await loadUsers(); // Reload the user list from server
        console.log('Users reloaded after deletion');

    } catch (error) {
        console.error('Error deleting user:', error);
        showToast('Error deleting user. Please try again.', 'error');
    }
}

// Filter Users
function filterUsers() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();

    if (!searchTerm) {
        filteredUsers = [...users];
    } else {
        filteredUsers = users.filter(user =>
            user.name.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm)
        );
    }

    renderUsers();
}

// Sort Users
function sortUsers() {
    const sortValue = document.getElementById('sortSelect').value;

    filteredUsers.sort((a, b) => {
        switch (sortValue) {
            case 'name-asc':
                return a.name.localeCompare(b.name);
            case 'name-desc':
                return b.name.localeCompare(a.name);
            case 'date-asc':
                return new Date(a.createdAt) - new Date(b.createdAt);
            case 'date-desc':
                return new Date(b.createdAt) - new Date(a.createdAt);
            default:
                return 0;
        }
    });

    renderUsers();
}

// Update Statistics
function updateStatistics() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const todayUsers = users.filter(user => new Date(user.createdAt) >= today).length;
    const recentUsers = users.filter(user => new Date(user.createdAt) >= weekAgo).length;

    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('todayUsers').textContent = todayUsers;
    document.getElementById('recentUsers').textContent = recentUsers;
}

// Get Service Information
async function getServiceInfo() {
    try {
        const response = await fetch(`${API_BASE_URL}/service-info`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const info = await response.json();
        const serviceInfoDiv = document.getElementById('serviceInfo');

        serviceInfoDiv.innerHTML = `
            <div class="space-y-2">
                <div><strong>Transient Services:</strong> ${info.transientServicesSameInstance ? 'Same Instance' : 'Different Instances'}</div>
                <div><strong>Scoped Services:</strong> ${info.scopedServicesSameInstance ? 'Same Instance' : 'Different Instances'}</div>
                <div><strong>Singleton Services:</strong> ${info.singletonServicesSameInstance ? 'Same Instance' : 'Different Instances'}</div>
            </div>
            <div class="mt-3 text-xs text-gray-500">
                ${info.message}
            </div>
        `;
        serviceInfoDiv.classList.remove('hidden');

    } catch (error) {
        console.error('Error getting service info:', error);
        showToast('Error getting service information.', 'error');
    }
}

// Utility Functions
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function timeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
}

function showLoading(show) {
    const spinner = document.getElementById('loadingSpinner');
    const table = document.getElementById('usersTable');

    if (show) {
        spinner.classList.remove('hidden');
        table.classList.add('hidden');
    } else {
        spinner.classList.add('hidden');
        table.classList.remove('hidden');
    }
}

function showEmptyState(show) {
    const emptyState = document.getElementById('emptyState');
    const table = document.getElementById('usersTable');

    if (show) {
        emptyState.classList.remove('hidden');
        table.classList.add('hidden');
    } else {
        emptyState.classList.add('hidden');
        table.classList.remove('hidden');
    }
}

function showToast(message, type = 'info') {
    console.log('showToast called with:', message, type);

    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const toastIcon = document.getElementById('toastIcon');
    const toastProgress = document.getElementById('toastProgress');

    if (!toast) {
        console.error('Toast element not found!');
        return;
    }

    // 隐藏之前的Toast
    hideToast();

    // Set message and style based on type
    toastMessage.textContent = message;

    const typeConfig = {
        success: {
            bg: 'bg-green-500',
            icon: 'fa-check-circle'
        },
        error: {
            bg: 'bg-red-500',
            icon: 'fa-exclamation-circle'
        },
        info: {
            bg: 'bg-blue-500',
            icon: 'fa-info-circle'
        },
        warning: {
            bg: 'bg-yellow-500',
            icon: 'fa-exclamation-triangle'
        }
    };

    const config = typeConfig[type] || typeConfig.info;

    // Reset classes and apply new ones
    toast.className = 'fixed top-4 right-4 p-4 rounded-lg shadow-xl transform transition-transform duration-300 z-50 max-w-sm border-l-4 ' + config.bg;

    // 设置图标
    toastIcon.className = `fas ${config.icon} text-white`;

    // 重置进度条动画
    const progressBar = toastProgress.querySelector('.toast-progress-bar');
    progressBar.style.transition = 'none';
    progressBar.style.width = '100%';

    // 强制重绘
    void progressBar.offsetWidth;

    // 开始进度条动画
    progressBar.style.transition = 'width 30s linear';
    progressBar.style.width = '0%';

    console.log('Showing toast with classes:', toast.className);

    // 显示Toast
    setTimeout(() => {
        toast.classList.remove('hidden');
        toast.classList.remove('translate-x-full');
        console.log('Toast should now be visible');
    }, 100);

    // 自动隐藏 - 延长到30秒
    toast.timeoutId = setTimeout(hideToast, 30000);
}

function hideToast() {
    const toast = document.getElementById('toast');

    // 清除之前的定时器
    if (toast.timeoutId) {
        clearTimeout(toast.timeoutId);
    }

    toast.classList.add('translate-x-full');
    setTimeout(() => {
        toast.classList.add('hidden');
        // 移除所有类型类
        toast.className = toast.className.replace(/\btoast-\w+\b/g, '');
    }, 300);
}

// 增强的Toast显示函数（支持标题和更丰富的样式）
function showEnhancedToast(message, type = 'info', options = {}) {
    const {
        title = null,
        duration = 5000,
        showProgress = true,
        action = null
    } = options;

    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const toastIcon = document.getElementById('toastIcon');
    const toastProgress = document.getElementById('toastProgress');

    // 隐藏之前的Toast
    hideToast();

    // 构建消息内容
    let messageHTML = '';
    if (title) {
        messageHTML = `<div class="font-bold text-white mb-1">${title}</div>`;
    }
    messageHTML += `<div class="text-white text-opacity-90">${message}</div>`;

    if (action) {
        messageHTML += `<button onclick="${action.onclick}" class="mt-2 px-3 py-1 bg-white bg-opacity-20 rounded text-xs font-medium hover:bg-opacity-30 transition-colors">${action.text}</button>`;
    }

    toastMessage.innerHTML = messageHTML;

    const typeConfig = {
        success: {
            bg: 'toast-success',
            icon: 'fa-check-circle',
            defaultTitle: '操作成功'
        },
        error: {
            bg: 'toast-error',
            icon: 'fa-exclamation-circle',
            defaultTitle: '发生错误'
        },
        info: {
            bg: 'toast-info',
            icon: 'fa-info-circle',
            defaultTitle: '信息'
        },
        warning: {
            bg: 'toast-warning',
            icon: 'fa-exclamation-triangle',
            defaultTitle: '警告'
        }
    };

    const config = typeConfig[type] || typeConfig.info;
    const displayTitle = title || config.defaultTitle;

    // 设置样式
    toast.className = toast.className.replace(/\btoast-\w+\b/g, '');
    toast.classList.add(config.bg);
    toastIcon.className = `fas ${config.icon} text-white`;

    // 进度条设置
    if (showProgress) {
        toastProgress.classList.remove('hidden');
        const progressBar = toastProgress.querySelector('.toast-progress-bar');
        progressBar.style.transition = 'none';
        progressBar.style.width = '100%';
        void progressBar.offsetWidth;
        progressBar.style.transition = `width ${duration}ms linear`;
        progressBar.style.width = '0%';
    } else {
        toastProgress.classList.add('hidden');
    }

    // 显示Toast
    setTimeout(() => {
        toast.classList.remove('hidden');
        toast.classList.remove('translate-x-full');
    }, 50);

    // 自动隐藏
    toast.timeoutId = setTimeout(hideToast, duration);
}

// 使用示例：
// showEnhancedToast('用户创建成功！', 'success', {
//     title: '操作成功',
//     duration: 3000
// });

// Auto-Discovery Endpoint Functions
async function getSystemInfo() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/system/info`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const info = await response.json();
        const serviceInfoDiv = document.getElementById('serviceInfo');

        serviceInfoDiv.innerHTML = `
            <div class="space-y-2">
                <div class="bg-indigo-50 p-3 rounded-md">
                    <h4 class="font-semibold text-indigo-800 mb-2">System Information</h4>
                    <div class="text-sm space-y-1">
                        <p><strong>Application:</strong> ${info.application}</p>
                        <p><strong>Version:</strong> ${info.version}</p>
                        <p><strong>Framework:</strong> ${info.framework}</p>
                        <p><strong>Architecture:</strong> ${info.architecture}</p>
                        <p><strong>Timestamp:</strong> ${new Date(info.timestamp).toLocaleString()}</p>
                    </div>
                </div>
            </div>
        `;
        serviceInfoDiv.classList.remove('hidden');

        showToast('System information loaded successfully!', 'success');

    } catch (error) {
        console.error('Error getting system info:', error);
        showToast('Error getting system information. Please try again.', 'error');
    }
}

async function getDiagnostics() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/system/diagnostics`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const diagnostics = await response.json();
        const serviceInfoDiv = document.getElementById('serviceInfo');

        serviceInfoDiv.innerHTML = `
            <div class="space-y-2">
                <div class="bg-blue-50 p-3 rounded-md">
                    <h4 class="font-semibold text-blue-800 mb-2">Diagnostics</h4>
                    <div class="text-sm space-y-1">
                        <p><strong>Total Users:</strong> ${diagnostics.totalUsers}</p>
                        <p><strong>Email Service:</strong> ${diagnostics.emailServiceType}</p>
                        <p><strong>User Service:</strong> ${diagnostics.userServiceType}</p>
                        <p><strong>Scrutor Enabled:</strong> ${diagnostics.scrutorEnabled ? '✅ Yes' : '❌ No'}</p>
                        <p><strong>Auto-Discovery Enabled:</strong> ${diagnostics.autoDiscoveryEnabled ? '✅ Yes' : '❌ No'}</p>
                        <p><strong>Timestamp:</strong> ${new Date(diagnostics.timestamp).toLocaleString()}</p>
                    </div>
                </div>
                <div class="bg-gray-50 p-3 rounded-md">
                    <h5 class="font-medium text-gray-700 mb-1">Dependency Chain:</h5>
                    <div class="text-xs text-gray-600">
                        ${diagnostics.dependencies.map(dep => `<div>• ${dep}</div>`).join('')}
                    </div>
                </div>
            </div>
        `;
        serviceInfoDiv.classList.remove('hidden');

        showToast('Diagnostics loaded successfully!', 'success');

    } catch (error) {
        console.error('Error getting diagnostics:', error);
        showToast('Error getting diagnostics. Please try again.', 'error');
    }
}

async function getAdminStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/admin/stats`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const stats = await response.json();
        const serviceInfoDiv = document.getElementById('serviceInfo');

        serviceInfoDiv.innerHTML = `
            <div class="space-y-2">
                <div class="bg-green-50 p-3 rounded-md">
                    <h4 class="font-semibold text-green-800 mb-2">Admin Statistics</h4>
                    <div class="text-sm space-y-1">
                        <p><strong>Total Users:</strong> ${stats.totalUsers}</p>
                        <p><strong>Created Today:</strong> ${stats.usersCreatedToday}</p>
                        <p><strong>Created This Week:</strong> ${stats.usersCreatedThisWeek}</p>
                        <p><strong>Repository Type:</strong> ${stats.repositoryType}</p>
                        <p><strong>System Status:</strong> ${stats.systemStatus}</p>
                    </div>
                </div>
                ${stats.mostRecentUser ? `
                <div class="bg-purple-50 p-3 rounded-md">
                    <h5 class="font-medium text-purple-700 mb-1">Most Recent User:</h5>
                    <div class="text-xs text-gray-600">
                        <p><strong>ID:</strong> ${stats.mostRecentUser.id}</p>
                        <p><strong>Name:</strong> ${stats.mostRecentUser.name}</p>
                        <p><strong>Email:</strong> ${stats.mostRecentUser.email}</p>
                        <p><strong>Created:</strong> ${new Date(stats.mostRecentUser.createdAt).toLocaleString()}</p>
                    </div>
                </div>
                ` : ''}
            </div>
        `;
        serviceInfoDiv.classList.remove('hidden');

        showToast('Admin statistics loaded successfully!', 'success');

    } catch (error) {
        console.error('Error getting admin stats:', error);
        showToast('Error getting admin statistics. Please try again.', 'error');
    }
}

async function getHealthDetails() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/health/detailed`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const health = await response.json();
        const serviceInfoDiv = document.getElementById('serviceInfo');

        const statusColor = health.status === 'Healthy' ? 'green' : 'red';
        const statusIcon = health.status === 'Healthy' ? '✅' : '❌';

        serviceInfoDiv.innerHTML = `
            <div class="space-y-2">
                <div class="bg-${statusColor}-50 p-3 rounded-md">
                    <h4 class="font-semibold text-${statusColor}-800 mb-2">Health Status</h4>
                    <div class="text-sm space-y-1">
                        <p><strong>Status:</strong> ${statusIcon} ${health.status}</p>
                        <p><strong>Timestamp:</strong> ${new Date(health.timestamp).toLocaleString()}</p>
                        <p><strong>Uptime:</strong> ${formatDuration(health.uptime)}</p>
                    </div>
                </div>
                <div class="bg-gray-50 p-3 rounded-md">
                    <h5 class="font-medium text-gray-700 mb-1">Service Health:</h5>
                    <div class="text-xs text-gray-600">
                        <p><strong>User Repository:</strong> ${health.services.userRepository}</p>
                        <p><strong>Database:</strong> ${health.services.database}</p>
                        <p><strong>Auto-Discovery:</strong> ${health.services.autoDiscovery}</p>
                    </div>
                </div>
            </div>
        `;
        serviceInfoDiv.classList.remove('hidden');

        showToast('Health details loaded successfully!', 'success');

    } catch (error) {
        console.error('Error getting health details:', error);
        showToast('Error getting health details. Please try again.', 'error');
    }
}

function formatDuration(duration) {
    const totalSeconds = Math.floor(duration.TotalSeconds);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
}

// Email Service Demo Functions
async function testEmailService() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/email-demo`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Email Service Demo Data:', data);

        const emailServiceInfoDiv = document.getElementById('emailServiceInfo');
        emailServiceInfoDiv.innerHTML = `
            <div class="space-y-4">
                <div class="bg-blue-50 p-3 rounded-md">
                    <h4 class="font-semibold text-blue-800 mb-2">Transient Service Demo Results</h4>
                    <div class="text-sm">
                        <p><strong>Are Same Instance:</strong> ${data.areSameInstance ? '❌ Yes' : '✅ No'}</p>
                        <p class="text-gray-600 mt-1">${data.message}</p>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="bg-green-50 p-3 rounded-md">
                        <h5 class="font-medium text-green-800 mb-2">Instance 1</h5>
                        <div class="text-xs text-gray-700 whitespace-pre-wrap">${data.instance1}</div>
                        <div class="mt-2 text-xs bg-green-100 p-2 rounded">
                            <strong>Log:</strong><br>
                            <pre class="whitespace-pre-wrap text-xs">${data.instance1Log || 'No logs'}</pre>
                        </div>
                    </div>

                    <div class="bg-purple-50 p-3 rounded-md">
                        <h5 class="font-medium text-purple-800 mb-2">Instance 2</h5>
                        <div class="text-xs text-gray-700 whitespace-pre-wrap">${data.instance2}</div>
                        <div class="mt-2 text-xs bg-purple-100 p-2 rounded">
                            <strong>Log:</strong><br>
                            <pre class="whitespace-pre-wrap text-xs">${data.instance2Log || 'No logs'}</pre>
                        </div>
                    </div>
                </div>
            </div>
        `;
        emailServiceInfoDiv.classList.remove('hidden');

        showToast('Email Service demo completed! Check the results below.', 'success');

    } catch (error) {
        console.error('Error testing email service:', error);
        showToast('Error testing email service. Please try again.', 'error');
    }
}

async function sendWelcomeEmail() {
    const email = 'newuser@example.com';
    const userName = 'New User';

    try {
        showToast(`Sending welcome email to ${email}...`, 'info');

        // Simulate API call that would trigger email service
        const response = await fetch(`${API_BASE_URL}/api/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name: userName, email: email })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const user = await response.json();
        console.log('User created, welcome email sent:', user);

        showToast(`Welcome email sent to ${email} for user ${userName}!`, 'success');

        // Reload users to show the new user
        await loadUsers();

    } catch (error) {
        console.error('Error sending welcome email:', error);
        showToast('Error sending welcome email. Please try again.', 'error');
    }
}

async function sendNotification() {
    const email = 'user@example.com';
    const message = 'This is a test notification from the Transient Email Service!';

    try {
        showToast(`Sending notification to ${email}...`, 'info');

        // Simulate notification by calling the email demo API
        const response = await fetch(`${API_BASE_URL}/api/email-demo`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Notification sent via Email Service:', data);

        showToast(`Notification sent to ${email}! Check console for details.`, 'success');

        // Show the demo results
        const emailServiceInfoDiv = document.getElementById('emailServiceInfo');
        emailServiceInfoDiv.innerHTML = `
            <div class="bg-yellow-50 p-3 rounded-md">
                <h4 class="font-semibold text-yellow-800 mb-2">Notification Sent</h4>
                <p class="text-sm text-gray-700">Notification sent to ${email}</p>
                <p class="text-sm text-gray-700 mt-1">Message: "${message}"</p>
                <p class="text-xs text-gray-500 mt-2">Each notification uses a new Transient EmailService instance</p>
            </div>
        `;
        emailServiceInfoDiv.classList.remove('hidden');

    } catch (error) {
        console.error('Error sending notification:', error);
        showToast('Error sending notification. Please try again.', 'error');
    }
}

// Export functions for global access
window.handleFormSubmit = handleFormSubmit;
window.loadUsers = loadUsers;
window.viewUser = viewUser;
window.deleteUser = deleteUser;
window.filterUsers = filterUsers;
window.sortUsers = sortUsers;
window.getServiceInfo = getServiceInfo;
window.hideToast = hideToast;

// Email Service functions
window.testEmailService = testEmailService;
window.sendWelcomeEmail = sendWelcomeEmail;
window.sendNotification = sendNotification;

// Auto-Discovery Endpoint functions
window.getSystemInfo = getSystemInfo;
window.getDiagnostics = getDiagnostics;
window.getAdminStats = getAdminStats;
window.getHealthDetails = getHealthDetails;