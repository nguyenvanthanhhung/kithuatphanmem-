// admin.js

// ========== KIỂM TRA QUYỀN TRUY CẬP ==========
function checkPageAccess() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userRole = localStorage.getItem('userRole');
    
    console.log('Admin page - checkPageAccess:', { isLoggedIn, userRole });
    
    if (!isLoggedIn) {
        console.log('Not logged in, redirecting to index');
        window.location.href = 'index.html';
        return false;
    }
    
    if (userRole !== 'admin') {
        console.log('Wrong role, redirecting to appropriate page');
        if (userRole === 'user') {
            window.location.href = 'user.html';
        } else if (userRole === 'staff') {
            window.location.href = 'staff.html';
        } else {
            window.location.href = 'index.html';
        }
        return false;
    }
    
    return true;
}

// ========== GLOBAL VARIABLES ==========
let currentUser = null;
let users = [];
let staff = [];
let admins = [];
let orders = [];

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin page loaded');
    
    // Kiểm tra đăng nhập
    if (!checkPageAccess()) return;
    
    // Load dữ liệu từ localStorage
    loadDataFromStorage();
    
    // Thêm data mẫu nếu cần
    addSampleDataIfNeeded();
    
    // Load admin data
    loadAdminData();
    
    // Load sample data
    loadSampleData();
    
    // Search debounce
    setupSearch();
    
    // Check for section from URL
    const urlParams = new URLSearchParams(window.location.search);
    const section = urlParams.get('section');
    if (section) {
        showSection(section);
    }
    
    // Setup select all checkbox
    setupSelectAllCheckbox();
});

// ========== LOAD DATA FROM STORAGE ==========
function loadDataFromStorage() {
    users = JSON.parse(localStorage.getItem('users')) || [];
    staff = JSON.parse(localStorage.getItem('staff')) || [];
    admins = JSON.parse(localStorage.getItem('admins')) || [];
    orders = JSON.parse(localStorage.getItem('orders')) || [];
}
// ========== LOAD ORDERS FROM STORAGE ==========
function loadOrdersFromStorage() {
    orders = JSON.parse(localStorage.getItem('orders')) || [];
}

// ========== ADD SAMPLE DATA IF NEEDED ==========
function addSampleDataIfNeeded() {
    // Thêm data mẫu cho staff nếu chưa có
    if (staff.length === 0) {
        staff = [
            { id: 1, name: 'Nguyễn Văn An', specialty: 'Dọn dẹp', phone: '0912345678', experience: 3, status: 'active', avatar: '👨‍🔧' },
            { id: 2, name: 'Trần Thị Bình', specialty: 'Sửa chữa', phone: '0923456789', experience: 5, status: 'active', avatar: '👩‍🔧' },
            { id: 3, name: 'Lê Hoàng C', specialty: 'Điện máy', phone: '0934567890', experience: 2, status: 'locked', avatar: '👨‍🔧' },
            { id: 4, name: 'Phạm Thị Dung', specialty: 'Dọn dẹp', phone: '0945678901', experience: 4, status: 'active', avatar: '👩‍🔧' }
        ];
        localStorage.setItem('staff', JSON.stringify(staff));
    }
    
    // Thêm data mẫu cho users nếu chưa có
    if (users.length === 0) {
        users = [
            { id: 1, name: 'Nguyễn Văn A', email: 'nguyenvana@email.com', phone: '0123456789', createdAt: '2026-03-15', status: 'active', avatar: '👤' },
            { id: 2, name: 'Trần Thị B', email: 'tranthib@email.com', phone: '0987654321', createdAt: '2026-03-14', status: 'locked', avatar: '👤' },
            { id: 3, name: 'Lê Văn C', email: 'levanc@email.com', phone: '0912345678', createdAt: '2026-03-13', status: 'active', avatar: '👤' },
            { id: 4, name: 'Phạm Thị D', email: 'phamthid@email.com', phone: '0934567890', createdAt: '2026-03-12', status: 'active', avatar: '👤' }
        ];
        localStorage.setItem('users', JSON.stringify(users));
    }

    // Thêm vào cuối hàm addSampleDataIfNeeded(), trước dấu đóng ngoặc cuối cùng
// Thêm data mẫu cho orders nếu chưa có
if (!localStorage.getItem('orders')) {
    orders = [
        { id: 'BK001', customer: 'Nguyễn Văn A', customerId: 1, service: 'Dọn dẹp', serviceId: 1, staff: 'Nguyễn Văn An', staffId: 1, date: '2026-03-15', time: '08:00', amount: 260000, status: 'pending', address: '123 Đường ABC, Quận 1', phone: '0123456789', note: '' },
        { id: 'BK002', customer: 'Trần Thị B', customerId: 2, service: 'Sửa máy lạnh', serviceId: 2, staff: 'Trần Thị Bình', staffId: 2, date: '2026-03-14', time: '14:00', amount: 310000, status: 'completed', address: '456 Đường XYZ, Quận 2', phone: '0987654321', note: 'Máy lạnh Panasonic 1.5HP' },
        { id: 'BK003', customer: 'Lê Văn C', customerId: 3, service: 'Giặt sofa', serviceId: 4, staff: 'Lê Hoàng C', staffId: 3, date: '2026-03-13', time: '09:30', amount: 350000, status: 'processing', address: '789 Đường DEF, Quận 3', phone: '0912345678', note: 'Sofa phòng khách' },
        { id: 'BK004', customer: 'Phạm Thị D', customerId: 4, service: 'Sửa ống nước', serviceId: 5, staff: 'Nguyễn Văn An', staffId: 1, date: '2026-03-12', time: '15:30', amount: 200000, status: 'pending', address: '321 Đường GHI, Quận 4', phone: '0934567890', note: 'Rò rỉ ống nước' },
        { id: 'BK005', customer: 'Hoàng Văn E', customerId: 5, service: 'Combo tuần', serviceId: 6, staff: 'Trần Thị Bình', staffId: 2, date: '2026-03-11', time: '10:00', amount: 1200000, status: 'cancelled', address: '654 Đường JKL, Quận 5', phone: '0945678901', note: '' }
    ];
    localStorage.setItem('orders', JSON.stringify(orders));
}

// Thêm vào cuối hàm addSampleDataIfNeeded() trong file admin.js
// Thêm data mẫu cho orders nếu chưa có
if (!localStorage.getItem('orders')) {
    const sampleOrders = [
        { id: 'BK001', customer: 'Nguyễn Văn A', customerId: 1, service: 'Dọn dẹp', serviceId: 1, staff: 'Nguyễn Văn An', staffId: 1, date: '2026-03-15', time: '08:00', amount: 260000, status: 'pending', address: '123 Đường ABC, Quận 1', phone: '0123456789', note: '' },
        { id: 'BK002', customer: 'Trần Thị B', customerId: 2, service: 'Sửa máy lạnh', serviceId: 2, staff: 'Trần Thị Bình', staffId: 2, date: '2026-03-14', time: '14:00', amount: 310000, status: 'processing', address: '456 Đường XYZ, Quận 2', phone: '0987654321', note: 'Máy lạnh Panasonic 1.5HP' },
        { id: 'BK003', customer: 'Lê Văn C', customerId: 3, service: 'Giặt sofa', serviceId: 4, staff: 'Lê Hoàng C', staffId: 3, date: '2026-03-13', time: '09:30', amount: 350000, status: 'completed', address: '789 Đường DEF, Quận 3', phone: '0912345678', note: 'Sofa phòng khách' },
        { id: 'BK004', customer: 'Phạm Thị D', customerId: 4, service: 'Sửa ống nước', serviceId: 5, staff: 'Nguyễn Văn An', staffId: 1, date: '2026-03-12', time: '15:30', amount: 200000, status: 'pending', address: '321 Đường GHI, Quận 4', phone: '0934567890', note: 'Rò rỉ ống nước' },
        { id: 'BK005', customer: 'Hoàng Văn E', customerId: 5, service: 'Combo tuần', serviceId: 6, staff: 'Trần Thị Bình', staffId: 2, date: '2026-03-11', time: '10:00', amount: 1200000, status: 'cancelled', address: '654 Đường JKL, Quận 5', phone: '0945678901', note: '' }
    ];
    localStorage.setItem('orders', JSON.stringify(sampleOrders));
}
}

// ========== LOAD ADMIN DATA ==========
function loadAdminData() {
    // Get current user data
    const userData = localStorage.getItem('userData');
    if (userData) {
        try {
            currentUser = JSON.parse(userData);
            console.log('Current user loaded:', currentUser);
        } catch (e) {
            console.error('Error parsing user data:', e);
        }
    }
    
    if (!currentUser) return;
    
    const headerContent = document.querySelector('.header-content p');
    if (headerContent) {
        const now = new Date();
        headerContent.innerHTML = `Xin chào, ${currentUser.name} | ${now.toLocaleDateString('vi-VN')}`;
    }
    
    const nameElement = document.querySelector('.name');
    if (nameElement) {
        nameElement.textContent = currentUser.name;
    }
    
    const avatarElement = document.querySelector('.avatar');
    if (avatarElement) {
        avatarElement.textContent = currentUser.avatar || '👨‍💼';
    }
}

// ========== LOAD SAMPLE DATA ==========
function loadSampleData() {
    updateStats();
    loadUsersTable();
    loadStaffTable();
    loadServicesGrid();
    loadOrdersTable();
}

// ========== UPDATE STATS ==========
function updateStats() {
    const totalUsers = users ? users.length : 0;
    const totalStaff = staff ? staff.length : 0;
    const totalOrders = document.querySelectorAll('#orders-section tbody tr').length || 5;
    const revenue = '248.5M';
    
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length >= 4) {
        statNumbers[0].textContent = totalUsers;
        statNumbers[1].textContent = totalStaff;
        statNumbers[2].textContent = totalOrders;
        statNumbers[3].textContent = revenue;
    }
}

// ========== LOAD USERS TABLE ==========
function loadUsersTable() {
    const tbody = document.querySelector('#users-section tbody');
    if (!tbody) return;
    
    if (!users || users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">Không có dữ liệu người dùng</td></tr>';
        return;
    }
    
    tbody.innerHTML = users.map((user) => `
        <tr>
            <td><input type="checkbox" class="row-checkbox"></td>
            <td>#00${user.id}</td>
            <td>
                <div class="user-info">
                    <span class="user-avatar">${user.avatar || '👤'}</span>
                    <span>${user.name}</span>
                </div>
            </td>
            <td>${user.email}</td>
            <td>${user.phone || 'Chưa có'}</td>
            <td>${user.createdAt ? formatDate(user.createdAt) : '15/03/2026'}</td>
            <td><span class="badge ${user.status === 'active' ? 'active' : 'locked'}">${user.status === 'active' ? 'Hoạt động' : 'Đã khóa'}</span></td>
            <td>
                <button class="btn-icon view" onclick="viewDetails('user', ${user.id})" title="Xem"><i>👁️</i></button>
                ${user.status === 'active' ? 
                    `<button class="btn-icon lock" onclick="toggleLock(${user.id}, '${user.status}', 'user')" title="Khóa"><i>🔒</i></button>` : 
                    `<button class="btn-icon unlock" onclick="toggleLock(${user.id}, '${user.status}', 'user')" title="Mở khóa"><i>🔓</i></button>`}
                <button class="btn-icon delete" onclick="deleteItem('user', ${user.id})" title="Xóa"><i>🗑️</i></button>
            </td>
        </tr>
    `).join('');
}

// ========== LOAD STAFF TABLE ==========
function loadStaffTable() {
    const tbody = document.querySelector('#staff-section tbody');
    if (!tbody) return;
    
    if (!staff || staff.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">Không có dữ liệu nhân viên</td></tr>';
        return;
    }
    
    tbody.innerHTML = staff.map((member) => `
        <tr>
            <td><input type="checkbox" class="row-checkbox"></td>
            <td>#SV00${member.id}</td>
            <td>
                <div class="user-info">
                    <span class="user-avatar">${member.avatar || '👨‍🔧'}</span>
                    <span>${member.name}</span>
                </div>
            </td>
            <td>${member.specialty || 'Chưa có'}</td>
            <td>${member.phone || 'Chưa có'}</td>
            <td>${member.experience || 0} năm</td>
            <td><span class="badge ${member.status === 'active' ? 'active' : 'locked'}">${member.status === 'active' ? 'Đang làm' : 'Tạm nghỉ'}</span></td>
            <td>
                <button class="btn-icon view" onclick="viewDetails('staff', ${member.id})" title="Xem"><i>👁️</i></button>
                <button class="btn-icon edit" onclick="editItem('staff', ${member.id})" title="Sửa"><i>✏️</i></button>
                ${member.status === 'active' ? 
                    `<button class="btn-icon lock" onclick="toggleLock(${member.id}, '${member.status}', 'staff')" title="Tạm nghỉ"><i>🔒</i></button>` : 
                    `<button class="btn-icon unlock" onclick="toggleLock(${member.id}, '${member.status}', 'staff')" title="Đi làm lại"><i>🔓</i></button>`}
                <button class="btn-icon delete" onclick="deleteItem('staff', ${member.id})" title="Xóa"><i>🗑️</i></button>
            </td>
        </tr>
    `).join('');
}

// ========== LOAD SERVICES GRID ==========
function loadServicesGrid() {
    const grid = document.querySelector('#services-section .service-grid');
    if (!grid) return;
    
    const services = [
        { name: 'Dọn dẹp nhà cửa', price: 250000, unit: 'giờ', icon: '🧹' },
        { name: 'Sửa máy lạnh', price: 300000, unit: 'lần', icon: '❄️' },
        { name: 'Sửa thiết bị', price: 250000, unit: 'lần', icon: '🔧' },
        { name: 'Giặt sofa', price: 350000, unit: 'bộ', icon: '🛋️' },
        { name: 'Sửa ống nước', price: 200000, unit: 'lần', icon: '💧' },
        { name: 'Combo tuần', price: 1200000, unit: 'tuần', icon: '🧹' }
    ];
    
    grid.innerHTML = services.map(service => `
        <div class="service-card">
            <div class="service-icon">${service.icon}</div>
            <h3>${service.name}</h3>
            <p class="service-price">${formatPrice(service.price)}/${service.unit}</p>
            <div class="service-actions">
                <button class="btn-icon" onclick="viewDetails('service', '${service.name}')" title="Xem"><i>👁️</i></button>
                <button class="btn-icon" onclick="editItem('service', '${service.name}')" title="Sửa"><i>✏️</i></button>
                <button class="btn-icon" onclick="deleteItem('service', '${service.name}')" title="Xóa"><i>🗑️</i></button>
            </div>
        </div>
    `).join('');
}

// ========== LOAD ORDERS TABLE ==========
// ========== LOAD ORDERS TABLE ==========
// ========== LOAD ORDERS TABLE ==========
function loadOrdersTable() {
    const tbody = document.querySelector('#orders-section tbody');
    if (!tbody) return;
    
    if (!orders || orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Không có dữ liệu đơn hàng</td></tr>';
        return;
    }
    
    tbody.innerHTML = orders.map(order => `
        <tr>
            <td>#${order.id}</td>
            <td>${order.customer}</td>
            <td>${order.service}</td>
            <td>${order.staff || 'Chưa phân công'}</td>
            <td>${formatDate(order.date)}</td>
            <td>${formatPrice(order.amount)}</td>
            <td><span class="badge ${order.status}">${getOrderStatusText(order.status)}</span></td>
            <td>
                <button class="btn-icon view" onclick="viewDetails('order', '${order.id}')" title="Xem chi tiết"><i>👁️</i></button>
            </td>
        </tr>
    `).join('');
}

function getOrderStatusText(status) {
    switch(status) {
        case 'pending': return 'Chờ xác nhận';
        case 'processing': return 'Đang xử lý';
        case 'completed': return 'Hoàn thành';
        case 'cancelled': return 'Đã hủy';
        default: return status;
    }
}

// ========== SECTION FUNCTIONS ==========
function showSection(section) {
    document.querySelectorAll('.content-section').forEach(s => {
        s.classList.remove('active');
    });
    
    const sectionElement = document.getElementById(section + '-section');
    if (sectionElement) {
        sectionElement.classList.add('active');
    }
    
    // Update active button
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const activeBtn = Array.from(document.querySelectorAll('.action-btn')).find(btn => 
        btn.getAttribute('onclick')?.includes(section)
    );
    if (activeBtn) activeBtn.classList.add('active');
}

// ========== TOGGLE LOCK FUNCTION ==========
function toggleLock(id, currentStatus, type) {
    const action = currentStatus === 'active' ? 'khóa' : 'mở khóa';
    const newStatus = currentStatus === 'active' ? 'locked' : 'active';
    
    showConfirm(`Bạn có chắc chắn muốn ${action} tài khoản này?`, function() {
        let data = [];
        let storageKey = '';
        
        if (type === 'user') {
            data = users;
            storageKey = 'users';
        } else if (type === 'staff') {
            data = staff;
            storageKey = 'staff';
        }
        
        // Tìm và cập nhật status
        const index = data.findIndex(item => item.id === id);
        if (index !== -1) {
            data[index].status = newStatus;
            localStorage.setItem(storageKey, JSON.stringify(data));
            
            // Cập nhật lại biến global
            if (type === 'user') users = data;
            else if (type === 'staff') staff = data;
            
            // Refresh table
            if (type === 'user') loadUsersTable();
            else if (type === 'staff') loadStaffTable();
            
            showNotification(`Đã ${action} tài khoản thành công!`, 'success');
        }
    });
}

// ========== DELETE ITEM FUNCTION ==========
function deleteItem(type, id) {
    showConfirm(`Bạn có chắc chắn muốn xóa ${type} này?`, function() {
        let data = [];
        let storageKey = '';
        
        if (type === 'user') {
            data = users;
            storageKey = 'users';
        } else if (type === 'staff') {
            data = staff;
            storageKey = 'staff';
        } else if (type === 'service') {
            showNotification('Chức năng đang phát triển', 'info');
            return;
        } else if (type === 'order') {
            showNotification('Chức năng đang phát triển', 'info');
            return;
        }
        
        // Lọc bỏ item cần xóa
        const newData = data.filter(item => item.id !== id);
        
        if (type === 'user') {
            users = newData;
            localStorage.setItem(storageKey, JSON.stringify(users));
            loadUsersTable();
            updateStats();
        } else if (type === 'staff') {
            staff = newData;
            localStorage.setItem(storageKey, JSON.stringify(staff));
            loadStaffTable();
            updateStats();
        }
        
        showNotification(`Đã xóa ${type} thành công!`, 'success');
    });
}

// ========== ORDER FUNCTIONS ==========
function approveOrder(orderId) {
    showConfirm(`Duyệt đơn hàng #${orderId}?`, function() {
        updateOrderStatus(orderId, 'processing');
        showNotification(`Đã duyệt đơn #${orderId}`, 'success');
    });
}

function rejectOrder(orderId) {
    showConfirm(`Từ chối đơn hàng #${orderId}?`, function() {
        updateOrderStatus(orderId, 'cancelled');
        showNotification(`Đã từ chối đơn #${orderId}`, 'success');
    });
}

function updateOrderStatus(orderId, newStatus) {
    const rows = document.querySelectorAll('#orders-section tbody tr');
    rows.forEach(row => {
        if (row.cells[0]?.textContent.includes(orderId)) {
            const statusCell = row.cells[6];
            const badge = statusCell.querySelector('.badge');
            
            badge.className = `badge ${newStatus}`;
            badge.textContent = getOrderStatusText(newStatus);
        }
    });
}

// Tìm và thay thế hàm viewDetails bằng code này
function viewDetails(type, id) {
    if (type === 'user') {
        const user = users.find(u => u.id === id);
        if (user) {
            showUserDetails(user);
        }
    } else if (type === 'staff') {
        const member = staff.find(s => s.id === id);
        if (member) {
            showStaffDetails(member);
        }
    } else if (type === 'order') {
        const order = orders.find(o => o.id === id);
        if (order) {
            showOrderDetails(order);
        }
    } else {
        showNotification(`Xem chi tiết ${type} #${id}`, 'info');
    }
}

function showUserDetails(user) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2><i>👤</i> Chi tiết người dùng</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">✕</button>
            </div>
            <div class="modal-body">
                <div class="user-detail-avatar">
                    <div class="detail-avatar">${user.avatar || '👤'}</div>
                    <h3>${user.name}</h3>
                </div>
                <div class="detail-info-grid">
                    <div class="detail-info-item">
                        <span class="detail-label">ID</span>
                        <span class="detail-value">#00${user.id}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Email</span>
                        <span class="detail-value">${user.email}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Số điện thoại</span>
                        <span class="detail-value">${user.phone || 'Chưa có'}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Ngày đăng ký</span>
                        <span class="detail-value">${formatDate(user.createdAt)}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Trạng thái</span>
                        <span class="detail-value"><span class="badge ${user.status}">${user.status === 'active' ? 'Hoạt động' : 'Đã khóa'}</span></span>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" onclick="this.closest('.modal').remove()">Đóng</button>
                ${user.status === 'active' ? 
                    `<button class="btn-danger" onclick="toggleLock(${user.id}, '${user.status}', 'user'); this.closest('.modal').remove()"><i>🔒</i> Khóa tài khoản</button>` : 
                    `<button class="btn-success" onclick="toggleLock(${user.id}, '${user.status}', 'user'); this.closest('.modal').remove()"><i>🔓</i> Mở khóa</button>`}
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function showStaffDetails(staffMember) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2><i>👨‍🔧</i> Chi tiết nhân viên</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">✕</button>
            </div>
            <div class="modal-body">
                <div class="user-detail-avatar">
                    <div class="detail-avatar">${staffMember.avatar || '👨‍🔧'}</div>
                    <h3>${staffMember.name}</h3>
                </div>
                <div class="detail-info-grid">
                    <div class="detail-info-item">
                        <span class="detail-label">ID</span>
                        <span class="detail-value">#SV00${staffMember.id}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Chuyên môn</span>
                        <span class="detail-value">${staffMember.specialty || 'Chưa có'}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Số điện thoại</span>
                        <span class="detail-value">${staffMember.phone || 'Chưa có'}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Kinh nghiệm</span>
                        <span class="detail-value">${staffMember.experience || 0} năm</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Trạng thái</span>
                        <span class="detail-value"><span class="badge ${staffMember.status}">${staffMember.status === 'active' ? 'Đang làm' : 'Tạm nghỉ'}</span></span>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" onclick="this.closest('.modal').remove()">Đóng</button>
                <button class="btn-primary" onclick="editItem('staff', ${staffMember.id}); this.closest('.modal').remove()"><i>✏️</i> Chỉnh sửa</button>
                ${staffMember.status === 'active' ? 
                    `<button class="btn-danger" onclick="toggleLock(${staffMember.id}, '${staffMember.status}', 'staff'); this.closest('.modal').remove()"><i>🔒</i> Tạm nghỉ</button>` : 
                    `<button class="btn-success" onclick="toggleLock(${staffMember.id}, '${staffMember.status}', 'staff'); this.closest('.modal').remove()"><i>🔓</i> Đi làm lại</button>`}
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function showOrderDetails(order) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2><i>📋</i> Chi tiết đơn hàng #${order.id}</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">✕</button>
            </div>
            <div class="modal-body">
                <div class="detail-info-grid" style="grid-template-columns: repeat(3, 1fr);">
                    <div class="detail-info-item">
                        <span class="detail-label">Mã đơn</span>
                        <span class="detail-value">#${order.id}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Trạng thái</span>
                        <span class="detail-value"><span class="badge ${order.status}" style="font-size: 14px;">${getOrderStatusText(order.status)}</span></span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Ngày đặt</span>
                        <span class="detail-value">${formatDate(order.date)} ${order.time || ''}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Khách hàng</span>
                        <span class="detail-value">${order.customer}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Số điện thoại</span>
                        <span class="detail-value">${order.phone || 'Chưa có'}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Địa chỉ</span>
                        <span class="detail-value">${order.address || 'Chưa có'}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Dịch vụ</span>
                        <span class="detail-value">${order.service}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Nhân viên</span>
                        <span class="detail-value">${order.staff || 'Chưa phân công'}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-label">Tổng tiền</span>
                        <span class="detail-value" style="color: #28a745; font-weight: 700;">${formatPrice(order.amount)}</span>
                    </div>
                </div>
                
                ${order.note ? `
                <div style="margin-top: 20px; background: #f8faff; padding: 15px; border-radius: 10px;">
                    <span class="detail-label">Ghi chú</span>
                    <p style="margin-top: 8px; color: #333;">${order.note}</p>
                </div>
                ` : ''}
            </div>
            <div class="modal-footer">
                <button class="btn-primary" onclick="this.closest('.modal').remove()">Đóng</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function editItem(type, id) {
    showNotification(`Chỉnh sửa ${type} #${id} (Chức năng đang phát triển)`, 'info');
}

// ========== FILTER FUNCTIONS ==========
function filterTable(filter, section) {
    // Cập nhật active tab
    document.querySelectorAll(`#${section}-section .filter-tab`).forEach(tab => {
        tab.classList.remove('active');
    });
    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }
    
    const tbody = document.querySelector(`#${section}-section tbody`);
    if (!tbody) return;
    
    const rows = tbody.querySelectorAll('tr');
    
    rows.forEach(row => {
        if (filter === 'all') {
            row.style.display = '';
            return;
        }
        
        const statusCell = row.querySelector('td:nth-child(7) .badge');
        if (!statusCell) return;
        
        const statusText = statusCell.textContent.toLowerCase();
        
        if (section === 'users') {
            if (filter === 'active' && statusText.includes('hoạt động')) {
                row.style.display = '';
            } else if (filter === 'locked' && (statusText.includes('khóa') || statusText.includes('tạm khóa'))) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        } else if (section === 'staff') {
            if (filter === 'active' && (statusText.includes('đang làm'))) {
                row.style.display = '';
            } else if (filter === 'locked' && (statusText.includes('tạm nghỉ'))) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        } else if (section === 'orders') {
            if (filter === 'pending' && statusText.includes('chờ')) {
                row.style.display = '';
            } else if (filter === 'processing' && statusText.includes('xử lý')) {
                row.style.display = '';
            } else if (filter === 'completed' && statusText.includes('hoàn thành')) {
                row.style.display = '';
            } else if (filter === 'cancelled' && statusText.includes('hủy')) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        }
    });
}

// ========== SEARCH FUNCTIONS ==========
function setupSearch() {
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
        let timeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(timeout);
            timeout = setTimeout(() => searchTable(), 300);
        });
    }
}

function searchTable() {
    const searchTerm = document.querySelector('.search-input')?.value.toLowerCase() || '';
    const activeSection = document.querySelector('.content-section.active');
    if (!activeSection) return;
    
    const rows = activeSection.querySelectorAll('tbody tr');
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

// ========== SELECT ALL CHECKBOX ==========
function setupSelectAllCheckbox() {
    const selectAllCheckbox = document.querySelector('th input[type="checkbox"]');
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', function() {
            const checkboxes = document.querySelectorAll('tbody input[type="checkbox"]');
            checkboxes.forEach(cb => {
                cb.checked = this.checked;
            });
        });
    }
}

// ========== EXPORT/IMPORT FUNCTIONS ==========
function exportData(type) {
    showNotification(`Đang xuất dữ liệu ${type}...`);
    setTimeout(() => {
        showNotification(`Xuất dữ liệu ${type} thành công!`, 'success');
    }, 1000);
}

function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,.xlsx';
    input.onchange = function(e) {
        if (e.target.files[0]) {
            showNotification('Đang import dữ liệu: ' + e.target.files[0].name);
            setTimeout(() => {
                showNotification('Import dữ liệu thành công!', 'success');
            }, 1000);
        }
    };
    input.click();
}

// ========== ADD NEW FUNCTIONS ==========
function addNew(type) {
    showNotification(`Thêm mới ${type} (Chức năng đang phát triển)`, 'info');
}

// ========== ADD NEW USER ==========
function addNewUser() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px;">
            <div class="modal-header">
                <h2><i>👤</i> Thêm người dùng mới</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">✕</button>
            </div>
            <div class="modal-body">
                <div class="form-group">
                    <label><i>👤</i> Họ và tên</label>
                    <input type="text" id="newUserName" placeholder="Nhập họ tên">
                </div>
                <div class="form-group">
                    <label><i>📧</i> Email</label>
                    <input type="email" id="newUserEmail" placeholder="Nhập email">
                </div>
                <div class="form-group">
                    <label><i>📱</i> Số điện thoại</label>
                    <input type="tel" id="newUserPhone" placeholder="Nhập số điện thoại">
                </div>
                <div class="form-group">
                    <label><i>🔑</i> Mật khẩu</label>
                    <input type="password" id="newUserPassword" placeholder="Nhập mật khẩu" value="123456">
                    <small style="color: #64748b;">Mặc định: 123456</small>
                </div>
                <div class="form-group">
                    <label><i>🎭</i> Avatar</label>
                    <select id="newUserAvatar">
                        <option value="👤">👤 Mặc định</option>
                        <option value="👨">👨 Nam</option>
                        <option value="👩">👩 Nữ</option>
                        <option value="🧔">🧔 Nam (râu)</option>
                        <option value="👧">👧 Nữ trẻ</option>
                    </select>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" onclick="this.closest('.modal').remove()">Hủy</button>
                <button class="btn-primary" onclick="saveNewUser()"><i>💾</i> Lưu</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// ========== SAVE NEW USER ==========
function saveNewUser() {
    const name = document.getElementById('newUserName').value.trim();
    const email = document.getElementById('newUserEmail').value.trim();
    const phone = document.getElementById('newUserPhone').value.trim();
    const password = document.getElementById('newUserPassword').value.trim();
    const avatar = document.getElementById('newUserAvatar').value;
    
    if (!name || !email) {
        showNotification('Vui lòng nhập họ tên và email!', 'error');
        return;
    }
    
    // Tạo ID mới
    const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
    
    // Tạo user mới
    const newUser = {
        id: newId,
        name: name,
        email: email,
        phone: phone || 'Chưa có',
        password: password || '123456',
        createdAt: new Date().toISOString().split('T')[0],
        status: 'active',
        avatar: avatar
    };
    
    // Thêm vào mảng users
    users.push(newUser);
    
    // Lưu vào localStorage
    localStorage.setItem('users', JSON.stringify(users));
    
    // Cập nhật giao diện
    loadUsersTable();
    updateStats();
    
    // Đóng modal
    document.querySelector('.modal').remove();
    
    showNotification('Thêm người dùng thành công!', 'success');
}

// ========== ADD NEW STAFF ==========
function addNewStaff() {
    const specialties = ['Dọn dẹp', 'Sửa chữa', 'Điện máy', 'Sửa ống nước', 'Giặt sofa', 'Đa năng'];
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px;">
            <div class="modal-header">
                <h2><i>👨‍🔧</i> Thêm nhân viên mới</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">✕</button>
            </div>
            <div class="modal-body">
                <div class="form-group">
                    <label><i>👤</i> Họ và tên</label>
                    <input type="text" id="newStaffName" placeholder="Nhập họ tên">
                </div>
                <div class="form-group">
                    <label><i>🔧</i> Chuyên môn</label>
                    <select id="newStaffSpecialty">
                        ${specialties.map(s => `<option value="${s}">${s}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label><i>📱</i> Số điện thoại</label>
                    <input type="tel" id="newStaffPhone" placeholder="Nhập số điện thoại">
                </div>
                <div class="form-group">
                    <label><i>⏱️</i> Kinh nghiệm (năm)</label>
                    <input type="number" id="newStaffExperience" min="0" max="30" value="0">
                </div>
                <div class="form-group">
                    <label><i>🎭</i> Avatar</label>
                    <select id="newStaffAvatar">
                        <option value="👨‍🔧">👨‍🔧 Nam</option>
                        <option value="👩‍🔧">👩‍🔧 Nữ</option>
                        <option value="🧑‍🔧">🧑‍🔧 Khác</option>
                    </select>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" onclick="this.closest('.modal').remove()">Hủy</button>
                <button class="btn-primary" onclick="saveNewStaff()"><i>💾</i> Lưu</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// ========== SAVE NEW STAFF ==========
function saveNewStaff() {
    const name = document.getElementById('newStaffName').value.trim();
    const specialty = document.getElementById('newStaffSpecialty').value;
    const phone = document.getElementById('newStaffPhone').value.trim();
    const experience = parseInt(document.getElementById('newStaffExperience').value) || 0;
    const avatar = document.getElementById('newStaffAvatar').value;
    
    if (!name) {
        showNotification('Vui lòng nhập họ tên!', 'error');
        return;
    }
    
    // Tạo ID mới
    const newId = staff.length > 0 ? Math.max(...staff.map(s => s.id)) + 1 : 1;
    
    // Tạo staff mới
    const newStaff = {
        id: newId,
        name: name,
        specialty: specialty,
        phone: phone || 'Chưa có',
        experience: experience,
        status: 'active',
        avatar: avatar
    };
    
    // Thêm vào mảng staff
    staff.push(newStaff);
    
    // Lưu vào localStorage
    localStorage.setItem('staff', JSON.stringify(staff));
    
    // Cập nhật giao diện
    loadStaffTable();
    updateStats();
    
    // Đóng modal
    document.querySelector('.modal').remove();
    
    showNotification('Thêm nhân viên thành công!', 'success');
}

// ========== UTILITY FUNCTIONS ==========
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price).replace('₫', 'đ');
}

function formatDate(dateString) {
    if (!dateString) return '15/03/2026';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
}

function showNotification(message, type = 'success') {
    // Tạo notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">✕</button>
    `;
    
    document.body.appendChild(notification);
    
    // Tự động xóa sau 3 giây
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}

function showConfirm(message, callback) {
    if (confirm(message)) {
        callback();
    }
}

// ========== DROPDOWN MENU FUNCTIONS ==========
function toggleDropdown() {
    console.log('toggleDropdown called');
    const menu = document.getElementById('userMenuDropdown');
    if (menu) {
        menu.classList.toggle('show');
    } else {
        console.error('userMenuDropdown element not found');
    }
}

// Đóng dropdown khi click ra ngoài
document.addEventListener('click', function(event) {
    const menu = document.getElementById('userMenuDropdown');
    const profile = document.querySelector('.admin-profile');
    
    if (menu && profile && !profile.contains(event.target) && menu.classList.contains('show')) {
        menu.classList.remove('show');
    }
});

// ========== SHOW CHANGE PASSWORD MODAL ==========
function showChangePasswordModal() {
    // Đóng dropdown
    toggleDropdown();
    
    // Tạo modal đổi mật khẩu
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content password-modal">
            <div class="modal-header">
                <h2><i>🔒</i> Đổi mật khẩu</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">✕</button>
            </div>
            <div class="password-form">
                <div class="form-group">
                    <label><i>🔑</i> Mật khẩu hiện tại</label>
                    <div class="password-input-wrapper">
                        <input type="password" id="currentPassword" placeholder="Nhập mật khẩu hiện tại">
                        <button type="button" class="toggle-password" onclick="togglePasswordVisibility('currentPassword')">👁️</button>
                    </div>
                </div>
                
                <div class="form-group">
                    <label><i>🔐</i> Mật khẩu mới</label>
                    <div class="password-input-wrapper">
                        <input type="password" id="newPassword" placeholder="Nhập mật khẩu mới" oninput="checkPasswordStrength()">
                        <button type="button" class="toggle-password" onclick="togglePasswordVisibility('newPassword')">👁️</button>
                    </div>
                    <div class="password-strength">
                        <div class="strength-bar">
                            <div class="strength-segment" id="strength1"></div>
                            <div class="strength-segment" id="strength2"></div>
                            <div class="strength-segment" id="strength3"></div>
                        </div>
                        <span class="strength-text" id="strengthText">Độ mạnh: Chưa đánh giá</span>
                    </div>
                </div>
                
                <div class="form-group">
                    <label><i>✓</i> Xác nhận mật khẩu mới</label>
                    <div class="password-input-wrapper">
                        <input type="password" id="confirmPassword" placeholder="Nhập lại mật khẩu mới" oninput="checkPasswordMatch()">
                        <button type="button" class="toggle-password" onclick="togglePasswordVisibility('confirmPassword')">👁️</button>
                    </div>
                    <span class="strength-text" id="matchText"></span>
                </div>
                
                <div class="password-requirements">
                    <p>Yêu cầu mật khẩu:</p>
                    <ul>
                        <li id="req-length"><i>◯</i> Ít nhất 8 ký tự</li>
                        <li id="req-uppercase"><i>◯</i> Ít nhất 1 chữ hoa</li>
                        <li id="req-lowercase"><i>◯</i> Ít nhất 1 chữ thường</li>
                        <li id="req-number"><i>◯</i> Ít nhất 1 số</li>
                        <li id="req-special"><i>◯</i> Ít nhất 1 ký tự đặc biệt</li>
                    </ul>
                </div>
                
                <div class="modal-actions">
                    <button class="btn-primary" onclick="changePassword()">
                        <i>✓</i> Cập nhật mật khẩu
                    </button>
                    <button class="btn-secondary" onclick="this.closest('.modal').remove()">
                        <i>✕</i> Hủy
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// ========== PASSWORD FUNCTIONS ==========
function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
    input.setAttribute('type', type);
}

function checkPasswordStrength() {
    const password = document.getElementById('newPassword').value;
    const strength1 = document.getElementById('strength1');
    const strength2 = document.getElementById('strength2');
    const strength3 = document.getElementById('strength3');
    const strengthText = document.getElementById('strengthText');
    
    if (!strength1) return;
    
    // Reset classes
    strength1.className = 'strength-segment';
    strength2.className = 'strength-segment';
    strength3.className = 'strength-segment';
    
    // Kiểm tra độ mạnh
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    // Cập nhật UI
    if (password.length === 0) {
        strengthText.textContent = 'Độ mạnh: Chưa đánh giá';
    } else if (strength <= 1) {
        strength1.classList.add('weak');
        strengthText.textContent = 'Độ mạnh: Yếu';
    } else if (strength === 2) {
        strength1.classList.add('medium');
        strength2.classList.add('medium');
        strengthText.textContent = 'Độ mạnh: Trung bình';
    } else if (strength >= 3) {
        strength1.classList.add('strong');
        strength2.classList.add('strong');
        strength3.classList.add('strong');
        strengthText.textContent = 'Độ mạnh: Mạnh';
    }
    
    checkPasswordRequirements(password);
}

function checkPasswordRequirements(password) {
    const reqLength = document.getElementById('req-length');
    const reqUppercase = document.getElementById('req-uppercase');
    const reqLowercase = document.getElementById('req-lowercase');
    const reqNumber = document.getElementById('req-number');
    const reqSpecial = document.getElementById('req-special');
    
    if (reqLength) {
        if (password.length >= 8) {
            reqLength.innerHTML = '<i>✅</i> Ít nhất 8 ký tự';
            reqLength.classList.add('valid');
        } else {
            reqLength.innerHTML = '<i>◯</i> Ít nhất 8 ký tự';
            reqLength.classList.remove('valid');
        }
    }
    
    if (reqUppercase) {
        if (/[A-Z]/.test(password)) {
            reqUppercase.innerHTML = '<i>✅</i> Ít nhất 1 chữ hoa';
            reqUppercase.classList.add('valid');
        } else {
            reqUppercase.innerHTML = '<i>◯</i> Ít nhất 1 chữ hoa';
            reqUppercase.classList.remove('valid');
        }
    }
    
    if (reqLowercase) {
        if (/[a-z]/.test(password)) {
            reqLowercase.innerHTML = '<i>✅</i> Ít nhất 1 chữ thường';
            reqLowercase.classList.add('valid');
        } else {
            reqLowercase.innerHTML = '<i>◯</i> Ít nhất 1 chữ thường';
            reqLowercase.classList.remove('valid');
        }
    }
    
    if (reqNumber) {
        if (/[0-9]/.test(password)) {
            reqNumber.innerHTML = '<i>✅</i> Ít nhất 1 số';
            reqNumber.classList.add('valid');
        } else {
            reqNumber.innerHTML = '<i>◯</i> Ít nhất 1 số';
            reqNumber.classList.remove('valid');
        }
    }
    
    if (reqSpecial) {
        if (/[^A-Za-z0-9]/.test(password)) {
            reqSpecial.innerHTML = '<i>✅</i> Ít nhất 1 ký tự đặc biệt';
            reqSpecial.classList.add('valid');
        } else {
            reqSpecial.innerHTML = '<i>◯</i> Ít nhất 1 ký tự đặc biệt';
            reqSpecial.classList.remove('valid');
        }
    }
}

function checkPasswordMatch() {
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const matchText = document.getElementById('matchText');
    
    if (matchText) {
        if (confirmPassword.length === 0) {
            matchText.textContent = '';
        } else if (newPassword === confirmPassword) {
            matchText.textContent = '✓ Mật khẩu khớp';
            matchText.style.color = '#28a745';
        } else {
            matchText.textContent = '✕ Mật khẩu không khớp';
            matchText.style.color = '#dc3545';
        }
    }
}

function changePassword() {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Kiểm tra mật khẩu hiện tại
    if (currentPassword !== 'admin123') {
        showNotification('Mật khẩu hiện tại không đúng!', 'error');
        return;
    }
    
    // Kiểm tra mật khẩu mới
    if (newPassword.length < 8) {
        showNotification('Mật khẩu phải có ít nhất 8 ký tự!', 'error');
        return;
    }
    
    // Kiểm tra mật khẩu khớp
    if (newPassword !== confirmPassword) {
        showNotification('Mật khẩu xác nhận không khớp!', 'error');
        return;
    }
    
    showNotification('Đổi mật khẩu thành công!', 'success');
    
    // Đóng modal sau 1.5 giây
    setTimeout(() => {
        const modal = document.querySelector('.modal');
        if (modal) modal.remove();
    }, 1500);
}

// ========== LOGOUT FUNCTION ==========
function logout() {
    console.log('Logout function called');
    
    // Đóng dropdown
    const dropdown = document.getElementById('userMenuDropdown');
    if (dropdown) {
        dropdown.classList.remove('show');
    }
    
    // Hỏi xác nhận
    if (confirm('Bạn có chắc chắn muốn đăng xuất?')) {
        // Xóa thông tin đăng nhập
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userData');
        
        alert('Đăng xuất thành công!');
        window.location.href = 'index.html';
    }
}

// ========== FORGOT PASSWORD ==========
function openForgotPasswordModal() {
    window.location.href = 'index.html';
    setTimeout(() => {
        localStorage.setItem('openForgotPassword', 'true');
    }, 500);
}