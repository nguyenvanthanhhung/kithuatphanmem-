// staff.js
// ========== KHAI BÁO BIẾN GLOBAL ==========
let currentUser = null;
let allBookings = [];
let staffServices = [];
let staffSchedule = [];
let currentFilter = 'all';

// ========== KIỂM TRA QUYỀN TRUY CẬP ==========
function checkPageAccess() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userRole = localStorage.getItem('userRole');
    
    if (!isLoggedIn) {
        window.location.href = 'index.html';
        return false;
    }
    
    if (userRole !== 'staff') {
        if (userRole === 'user') window.location.href = 'user.html';
        else if (userRole === 'admin') window.location.href = 'admin.html';
        else window.location.href = 'index.html';
        return false;
    }
    return true;
}

// ========== INITIALIZATION ==========
// Trong DOMContentLoaded, thêm dòng:
document.addEventListener('DOMContentLoaded', function() {
    console.log('Staff page loaded');
    
    if (!checkPageAccess()) return;
    
    loadStaffData();
    loadAllData();
    setupEventListeners();
    
    // Hiển thị thống kê ban đầu
    updateStats();
    
    // Hiển thị section mặc định
    const urlParams = new URLSearchParams(window.location.search);
    const section = urlParams.get('section') || 'orders';
    showSection(section);
    
    // Cập nhật thời gian
    updateTime();
    setInterval(updateTime, 60000);
    
    // Tự động cập nhật thống kê mỗi 30 giây
    setInterval(updateStats, 30000);
});

// ========== SETUP EVENT LISTENERS ==========
function setupEventListeners() {
    // Click outside để đóng dropdown
    document.addEventListener('click', function(event) {
        const menu = document.getElementById('userMenuDropdown');
        const profile = document.querySelector('.staff-profile');
        if (menu && profile && !profile.contains(event.target) && menu.classList.contains('show')) {
            menu.classList.remove('show');
        }
    });
    
    // Search input
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
        searchInput.addEventListener('keyup', function() {
            searchOrders(this.value);
        });
    }
}

// ========== LOAD STAFF DATA ==========
function loadStaffData() {
    const userData = localStorage.getItem('userData');
    if (userData) {
        try {
            currentUser = JSON.parse(userData);
        } catch (e) {
            console.error('Error parsing user data:', e);
        }
    }
    
    if (!currentUser) return;
    
    // Update UI with user info
    document.querySelectorAll('#staffName, #staffNameDisplay').forEach(el => {
        if (el) el.textContent = currentUser.name || 'Nhân viên';
    });
    
    const headerContent = document.querySelector('.header-content p');
    if (headerContent) {
        const now = new Date();
        headerContent.innerHTML = `Xin chào, ${currentUser.name} | ${now.toLocaleDateString('vi-VN')}`;
    }
    
    loadProfileInfo();
}

// ========== LOAD ALL DATA ==========
function loadAllData() {
    try {
        allBookings = JSON.parse(localStorage.getItem('userBookings')) || [];
        staffServices = JSON.parse(localStorage.getItem('staffServices')) || [];
        staffSchedule = JSON.parse(localStorage.getItem('staffSchedule')) || [];
        
        // Đảm bảo mỗi booking có đủ thông tin
        allBookings = allBookings.map(booking => ({
            ...booking,
            status: booking.status || 'pending',
            paymentStatus: booking.paymentStatus || 'pending',
            customerName: booking.customerName || getCustomerName(booking)
        }));
        
        console.log('Data loaded:', { allBookings, staffServices, staffSchedule });
    } catch (e) {
        console.error('Error loading data:', e);
        allBookings = [];
        staffServices = [];
        staffSchedule = [];
    }
}

// ========== LẤY TÊN KHÁCH HÀNG ==========
function getCustomerName(booking) {
    if (booking.customerName) return booking.customerName;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.phone === booking.phone || u.email === booking.phone);
    
    if (user) return user.name;
    if (booking.phone) return `KH: ${booking.phone}`;
    return 'Khách hàng';
}

// ========== UPDATE UI ==========
function updateUI() {
    updateStats();
    renderOrdersTable();
    renderServices();
    renderSchedule();
}

// ========== UPDATE STATS ==========
function updateStats() {
    // Đảm bảo dữ liệu mới nhất
    allBookings = JSON.parse(localStorage.getItem('userBookings')) || [];
    
    // Lọc đơn của nhân viên hiện tại
    const myBookings = allBookings.filter(b => b.staffId === currentUser?.id);
    
    // Thống kê theo trạng thái
    const pendingOrders = myBookings.filter(b => b.status === 'pending').length;
    const confirmedOrders = myBookings.filter(b => b.status === 'confirmed').length;
    const inProgressOrders = myBookings.filter(b => b.status === 'in-progress').length;
    const completedOrders = myBookings.filter(b => b.status === 'completed').length;
    const cancelledOrders = myBookings.filter(b => b.status === 'cancelled').length;
    
    // Tổng số đơn đang làm (confirmed + in-progress)
    const activeOrders = confirmedOrders + inProgressOrders;
    
    // Tính tổng tiền các đơn hoàn thành
    const completedRevenue = myBookings
        .filter(b => b.status === 'completed')
        .reduce((sum, b) => sum + (b.total || b.price || 0), 0);
    
    // Tính hoa hồng (30% giá trị đơn)
    const commission = completedRevenue * 0.3;
    
    // Tính tổng tiền đang thực hiện (có thể thu)
    const pendingRevenue = myBookings
        .filter(b => b.status === 'in-progress' || b.status === 'confirmed')
        .reduce((sum, b) => sum + (b.total || b.price || 0), 0);
    
    // Tính đánh giá trung bình (giả lập)
    const avgRating = 4.8;
    const totalRatings = completedOrders + Math.floor(Math.random() * 5);
    
    // Cập nhật UI
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length >= 4) {
        statNumbers[0].textContent = activeOrders;
        statNumbers[1].textContent = completedOrders;
        statNumbers[2].textContent = avgRating.toFixed(1);
        statNumbers[3].textContent = formatPrice(commission);
    }
    
    const statLabels = document.querySelectorAll('.stat-label');
    if (statLabels.length >= 4) {
        statLabels[0].textContent = `Đang làm: ${activeOrders} (${inProgressOrders} đang xử lý)`;
        statLabels[1].textContent = `Hoàn thành: ${completedOrders}/${myBookings.length} đơn`;
        statLabels[2].textContent = `${avgRating}/5.0 (${totalRatings} đánh giá)`;
        
        const monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
                           'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
        const currentMonth = monthNames[new Date().getMonth()];
        statLabels[3].textContent = `${currentMonth} - Hoa hồng 30%`;
    }
    
    // Log chi tiết để kiểm tra
    console.log('📊 Thống kê đơn hàng:', {
        tổng_số_đơn: myBookings.length,
        chờ_xác_nhận: pendingOrders,
        đã_xác_nhận: confirmedOrders,
        đang_thực_hiện: inProgressOrders,
        hoàn_thành: completedOrders,
        đã_hủy: cancelledOrders,
        đang_làm: activeOrders,
        doanh_thu: formatPrice(completedRevenue),
        hoa_hồng: formatPrice(commission),
        tiềm_năng: formatPrice(pendingRevenue)
    });
}

// ========== TÍNH THU NHẬP CHI TIẾT ==========
function calculateDetailedIncome() {
    allBookings = JSON.parse(localStorage.getItem('userBookings')) || [];
    const myBookings = allBookings.filter(b => b.staffId === currentUser?.id);
    
    // Nhóm theo tháng
    const incomeByMonth = {};
    const completedOrders = myBookings.filter(b => b.status === 'completed');
    
    completedOrders.forEach(booking => {
        const date = booking.completedAt || booking.updatedAt || booking.createdAt;
        if (!date) return;
        
        const month = new Date(date).getMonth() + 1;
        const year = new Date(date).getFullYear();
        const key = `${month}/${year}`;
        
        if (!incomeByMonth[key]) {
            incomeByMonth[key] = {
                month: key,
                orders: 0,
                revenue: 0,
                commission: 0
            };
        }
        
        const amount = booking.total || booking.price || 0;
        incomeByMonth[key].orders += 1;
        incomeByMonth[key].revenue += amount;
        incomeByMonth[key].commission += amount * 0.3;
    });
    
    console.log('💰 Thu nhập chi tiết theo tháng:', incomeByMonth);
    
    // Lưu vào localStorage để dùng sau
    localStorage.setItem('staffIncome', JSON.stringify(Object.values(incomeByMonth)));
    
    return incomeByMonth;
}

// ========== HIỂN THỊ CHI TIẾT THU NHẬP ==========
function showIncomeDetails() {
    const incomeData = calculateDetailedIncome();
    const incomeList = Object.values(incomeData);
    
    if (incomeList.length === 0) {
        showNotification('Chưa có thu nhập từ đơn hoàn thành', 'info');
        return;
    }
    
    let message = '📊 CHI TIẾT THU NHẬP:\n\n';
    let totalCommission = 0;
    let totalOrders = 0;
    
    incomeList.forEach(item => {
        message += `📅 ${item.month}:\n`;
        message += `   • Số đơn: ${item.orders}\n`;
        message += `   • Doanh thu: ${formatPrice(item.revenue)}\n`;
        message += `   • Hoa hồng (30%): ${formatPrice(item.commission)}\n\n`;
        
        totalCommission += item.commission;
        totalOrders += item.orders;
    });
    
    message += `📈 TỔNG KẾT:\n`;
    message += `   • Tổng đơn: ${totalOrders}\n`;
    message += `   • Tổng hoa hồng: ${formatPrice(totalCommission)}`;
    
    // Hiển thị trong modal thông báo
    const modal = document.getElementById('incomeDetailModal');
    const content = document.getElementById('incomeDetailContent');
    
    if (modal && content) {
        content.innerHTML = message.replace(/\n/g, '<br>');
        modal.classList.add('active');
    } else {
        alert(message);
    }
}

// ========== RENDER ORDERS TABLE ==========
function renderOrdersTable() {
    const tbody = document.querySelector('#orders-section tbody');
    if (!tbody) return;
    
    let filteredBookings = allBookings;
    if (currentFilter !== 'all') {
        filteredBookings = allBookings.filter(b => b.status === currentFilter);
    }
    
    if (filteredBookings.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 30px;">Không có đơn hàng nào</td></tr>';
        return;
    }
    
    tbody.innerHTML = filteredBookings.map(booking => {
        const status = booking.status || 'pending';
        const paymentStatus = booking.paymentStatus || 'pending';
        const bookingDate = booking.date ? booking.date.split(' - ')[0] : 'Chưa có';
        const bookingTime = booking.time || '';
        
        return `
        <tr data-booking-id="${booking.id}" data-status="${status}">
            <td>#${booking.id}</td>
            <td>${booking.customerName}</td>
            <td>${booking.service || 'Dịch vụ'}</td>
            <td>${bookingDate}</td>
            <td>${bookingTime}</td>
            <td>${booking.location || booking.address || 'Chưa có'}</td>
            <td>${formatPrice(booking.total || booking.price || 0)}</td>
            <td>
                <span class="status-badge ${status}">${getStatusText(status)}</span>
                ${paymentStatus === 'pending' && status !== 'cancelled' && status !== 'completed' ? 
                    '<br><span class="payment-badge pending">Chưa TT</span>' : ''}
            </td>
            <td>
                <div class="action-buttons-container">
                    ${renderActionButtons(booking)}
                </div>
            </td>
        </tr>
        `;
    }).join('');
}

// ========== RENDER ACTION BUTTONS ==========
function renderActionButtons(booking) {
    const viewBtn = `<button class="btn-icon view" onclick="viewOrderDetail('${booking.id}')" title="Xem chi tiết"><i>👁️</i> Xem</button>`;
    
    switch(booking.status) {
        case 'pending':
            return `
                ${viewBtn}
                <button class="btn-icon accept" onclick="handleOrderAction('${booking.id}', 'accept')" title="Nhận đơn"><i>✅</i> Nhận</button>
                <button class="btn-icon reject" onclick="handleOrderAction('${booking.id}', 'reject')" title="Từ chối"><i>❌</i> Từ chối</button>
            `;
        case 'confirmed':
            return `
                ${viewBtn}
                <button class="btn-icon start" onclick="handleOrderAction('${booking.id}', 'start')" title="Bắt đầu thực hiện"><i>▶️</i> Bắt đầu</button>
                <button class="btn-icon cancel" onclick="handleOrderAction('${booking.id}', 'cancel')" title="Hủy đơn"><i>🗑️</i> Hủy</button>
            `;
        case 'in-progress':
            return `
                ${viewBtn}
                <button class="btn-icon update" onclick="updateOrderProgress('${booking.id}')" title="Cập nhật tiến độ"><i>🔄</i> Cập nhật</button>
                <button class="btn-icon complete" onclick="handleOrderAction('${booking.id}', 'complete')" title="Hoàn thành"><i>✅</i> Hoàn thành</button>
            `;
        case 'completed':
        case 'cancelled':
            return viewBtn;
        default:
            return viewBtn;
    }
}

// ========== XỬ LÝ HÀNH ĐỘNG ĐƠN HÀNG ==========
function handleOrderAction(bookingId, action) {
    console.log('handleOrderAction:', { bookingId, action });
    
    const actions = {
        accept: {
            confirm: 'Xác nhận nhận đơn này?',
            success: 'Đã nhận đơn thành công!',
            newStatus: 'confirmed',
            callback: () => {
                // Tạo task mới
                createTaskFromBooking(bookingId);
            }
        },
        reject: {
            confirm: 'Xác nhận từ chối đơn này?',
            success: 'Đã từ chối đơn!',
            newStatus: 'cancelled',
            needReason: true,
            callback: () => {
                removeTaskFromBooking(bookingId);
            }
        },
        start: {
            confirm: 'Xác nhận bắt đầu thực hiện đơn?',
            success: 'Đã bắt đầu thực hiện đơn!',
            newStatus: 'in-progress',
            progress: 25,
            callback: () => {
                updateTaskProgress(bookingId, 25);
            }
        },
        complete: {
            confirm: 'Xác nhận hoàn thành đơn?',
            success: 'Đã hoàn thành đơn!',
            newStatus: 'completed',
            progress: 100,
            callback: () => {
                updateTaskProgress(bookingId, 100);
                calculateIncome(bookingId);
            }
        },
        cancel: {
            confirm: 'Xác nhận hủy đơn này?',
            success: 'Đã hủy đơn!',
            newStatus: 'cancelled',
            needReason: true,
            callback: () => {
                removeTaskFromBooking(bookingId);
            }
        }
    };
    
    const actionConfig = actions[action];
    if (!actionConfig) return;
    
    const processAction = (reason = '') => {
        showConfirm(actionConfig.confirm, () => {
            let bookings = JSON.parse(localStorage.getItem('userBookings')) || [];
            const index = bookings.findIndex(b => b.id === bookingId);
            
            if (index !== -1) {
                // Cập nhật trạng thái
                bookings[index].status = actionConfig.newStatus;
                if (actionConfig.progress !== undefined) {
                    bookings[index].progress = actionConfig.progress;
                }
                if (action === 'start') {
                    bookings[index].startedAt = new Date().toISOString();
                } else if (action === 'complete') {
                    bookings[index].completedAt = new Date().toISOString();
                    // Tính thu nhập khi hoàn thành
                    calculateIncome(bookingId);
                } else if (action === 'reject' || action === 'cancel') {
                    bookings[index].cancelReason = reason;
                    bookings[index].cancelledAt = new Date().toISOString();
                    bookings[index].cancelledBy = currentUser?.name || 'Nhân viên';
                }
                
                bookings[index].updatedAt = new Date().toISOString();
                bookings[index].staffName = currentUser?.name;
                bookings[index].staffId = currentUser?.id;
                
                localStorage.setItem('userBookings', JSON.stringify(bookings));
                allBookings = bookings;
                
                // Gọi callback
                if (actionConfig.callback) {
                    actionConfig.callback();
                }
                
                // CẬP NHẬT THỐNG KÊ NGAY LẬP TỨC
                updateStats();
                
                showNotification(actionConfig.success, 'success');
                renderOrdersTable();
            }
        });
    };
    
    if (actionConfig.needReason) {
        const reason = prompt('Nhập lý do:');
        if (reason && reason.trim() !== '') {
            processAction(reason);
        } else if (reason !== null) {
            showNotification('Vui lòng nhập lý do!', 'error');
        }
    } else {
        processAction();
    }
}

// ========== CẬP NHẬT TIẾN ĐỘ ==========
function updateOrderProgress(bookingId) {
    const booking = allBookings.find(b => b.id === bookingId);
    if (!booking) {
        showNotification('Không tìm thấy đơn hàng!', 'error');
        return;
    }
    
    const currentProgress = booking.progress || 0;
    const progress = prompt('Nhập % tiến độ (0-100):', currentProgress);
    
    if (progress !== null && !isNaN(progress) && progress >= 0 && progress <= 100) {
        let bookings = JSON.parse(localStorage.getItem('userBookings')) || [];
        const index = bookings.findIndex(b => b.id === bookingId);
        
        if (index !== -1) {
            bookings[index].progress = parseInt(progress);
            bookings[index].updatedAt = new Date().toISOString();
            
            localStorage.setItem('userBookings', JSON.stringify(bookings));
            allBookings = bookings;
            
            updateTaskProgress(bookingId, parseInt(progress));
            
            showNotification(`Đã cập nhật tiến độ: ${progress}%`, 'success');
            renderOrdersTable();
        }
    }
}

// ========== TẠO TASK TỪ BOOKING ==========
function createTaskFromBooking(bookingId) {
    let tasks = JSON.parse(localStorage.getItem('staffTasks')) || [];
    const booking = allBookings.find(b => b.id === bookingId);
    
    if (!booking) return;
    
    // Kiểm tra task đã tồn tại
    if (tasks.some(t => t.bookingId === bookingId)) return;
    
    const newTask = {
        id: Date.now(),
        bookingId: bookingId,
        service: booking.service || 'Dịch vụ',
        customer: booking.customerName,
        address: booking.location || booking.address,
        time: booking.date,
        status: 'pending',
        progress: 0,
        assignedTo: currentUser?.id,
        assignedToName: currentUser?.name,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    localStorage.setItem('staffTasks', JSON.stringify(tasks));
}

// ========== CẬP NHẬT TIẾN ĐỘ TASK ==========
function updateTaskProgress(bookingId, progress) {
    let tasks = JSON.parse(localStorage.getItem('staffTasks')) || [];
    const index = tasks.findIndex(t => t.bookingId === bookingId);
    
    if (index !== -1) {
        tasks[index].progress = progress;
        tasks[index].updatedAt = new Date().toISOString();
        
        if (progress === 100) {
            tasks[index].status = 'completed';
            tasks[index].completedAt = new Date().toISOString();
        } else if (progress > 0) {
            tasks[index].status = 'in-progress';
        }
        
        localStorage.setItem('staffTasks', JSON.stringify(tasks));
    }
}

// ========== XÓA TASK ==========
function removeTaskFromBooking(bookingId) {
    let tasks = JSON.parse(localStorage.getItem('staffTasks')) || [];
    tasks = tasks.filter(t => t.bookingId !== bookingId);
    localStorage.setItem('staffTasks', JSON.stringify(tasks));
}

// ========== TÍNH THU NHẬP ==========
// ========== TÍNH THU NHẬP ==========
function calculateIncome(bookingId) {
    let staffIncome = JSON.parse(localStorage.getItem('staffIncome')) || [];
    const booking = allBookings.find(b => b.id === bookingId);
    
    if (!booking) return;
    
    const amount = booking.total || booking.price || 0;
    const commission = amount * 0.3;
    
    // Kiểm tra đã có record chưa
    const existing = staffIncome.find(i => i.bookingId === bookingId);
    if (existing) {
        existing.amount = commission;
        existing.status = 'completed';
        existing.completedAt = new Date().toISOString();
    } else {
        staffIncome.push({
            id: 'INC' + Date.now(),
            bookingId: bookingId,
            orderId: booking.id,
            customerName: booking.customerName,
            service: booking.service,
            amount: amount,
            commission: commission,
            date: new Date().toISOString(),
            completedAt: new Date().toISOString(),
            status: 'completed',
            staffId: currentUser?.id,
            staffName: currentUser?.name
        });
    }
    
    localStorage.setItem('staffIncome', JSON.stringify(staffIncome));
    
    // Cập nhật thống kê
    updateStats();
    
    console.log('💰 Đã tính hoa hồng:', {
        đơn_hàng: bookingId,
        khách: booking.customerName,
        tổng_tiền: formatPrice(amount),
        hoa_hồng: formatPrice(commission)
    });
}

// ========== XEM CHI TIẾT ĐƠN HÀNG ==========
function viewOrderDetail(bookingId) {
    const booking = allBookings.find(b => b.id === bookingId);
    if (!booking) {
        showNotification('Không tìm thấy đơn hàng!', 'error');
        return;
    }
    
    const modal = document.getElementById('orderDetailModal');
    const content = document.getElementById('orderDetailContent');
    
    if (!modal || !content) return;
    
    const statusText = getStatusText(booking.status);
    const paymentText = booking.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán';
    
    content.innerHTML = `
        <div class="detail-header">
            <h3>Đơn hàng #${booking.id}</h3>
            <span class="detail-badge ${booking.status}">${statusText}</span>
        </div>
        
        <div class="detail-info-grid">
            <div class="detail-info-item">
                <span class="detail-info-label">Khách hàng</span>
                <span class="detail-info-value">${booking.customerName}</span>
            </div>
            <div class="detail-info-item">
                <span class="detail-info-label">Số điện thoại</span>
                <span class="detail-info-value">${booking.phone || 'Chưa có'}</span>
            </div>
            <div class="detail-info-item">
                <span class="detail-info-label">Dịch vụ</span>
                <span class="detail-info-value">${booking.service || 'Dịch vụ'}</span>
            </div>
            <div class="detail-info-item">
                <span class="detail-info-label">Ngày đặt</span>
                <span class="detail-info-value">${booking.date || 'Chưa có'}</span>
            </div>
            <div class="detail-info-item">
                <span class="detail-info-label">Giờ</span>
                <span class="detail-info-value">${booking.time || 'Chưa có'}</span>
            </div>
            <div class="detail-info-item">
                <span class="detail-info-label">Địa chỉ</span>
                <span class="detail-info-value small">${booking.location || booking.address || 'Chưa có'}</span>
            </div>
            <div class="detail-info-item">
                <span class="detail-info-label">Thanh toán</span>
                <span class="detail-info-value">${paymentText}</span>
            </div>
            <div class="detail-info-item">
                <span class="detail-info-label">Nhân viên phụ trách</span>
                <span class="detail-info-value">${booking.staffName || 'Chưa phân công'}</span>
            </div>
        </div>
        
        <div class="detail-total">
            <span>Tổng tiền:</span>
            <span>${formatPrice(booking.total || booking.price || 0)}</span>
        </div>
        
        ${booking.progress ? `
        <div class="progress-section">
            <div class="progress-label">
                <span>Tiến độ thực hiện</span>
                <span>${booking.progress}%</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${booking.progress}%"></div>
            </div>
        </div>
        ` : ''}
        
        ${booking.notes ? `
        <div class="detail-notes">
            <strong>Ghi chú:</strong> ${booking.notes}
        </div>
        ` : ''}
        
        ${booking.cancelReason ? `
        <div class="detail-notes" style="background: #f8d7da; border-left-color: #dc3545;">
            <strong>Lý do hủy:</strong> ${booking.cancelReason}
        </div>
        ` : ''}
    `;
    
    modal.classList.add('active');
}

// ========== LỌC ĐƠN HÀNG ==========
function filterOrders(filter, event) {
    currentFilter = filter;
    
    // Cập nhật active tab
    document.querySelectorAll('#orders-section .filter-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }
    
    renderOrdersTable();
}

// ========== TÌM KIẾM ĐƠN HÀNG ==========
function searchOrders(searchTerm) {
    const tbody = document.querySelector('#orders-section tbody');
    if (!tbody) return;
    
    searchTerm = searchTerm.toLowerCase().trim();
    
    if (!searchTerm) {
        renderOrdersTable();
        return;
    }
    
    const filtered = allBookings.filter(booking => {
        return booking.id.toLowerCase().includes(searchTerm) ||
               booking.customerName.toLowerCase().includes(searchTerm) ||
               (booking.service && booking.service.toLowerCase().includes(searchTerm)) ||
               (booking.phone && booking.phone.includes(searchTerm));
    });
    
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">Không tìm thấy đơn hàng</td></tr>';
        return;
    }
    
    tbody.innerHTML = filtered.map(booking => {
        const status = booking.status || 'pending';
        const paymentStatus = booking.paymentStatus || 'pending';
        
        return `
        <tr>
            <td>#${booking.id}</td>
            <td>${booking.customerName}</td>
            <td>${booking.service || 'Dịch vụ'}</td>
            <td>${booking.date ? booking.date.split(' - ')[0] : 'Chưa có'}</td>
            <td>${booking.time || ''}</td>
            <td>${booking.location || booking.address || 'Chưa có'}</td>
            <td>${formatPrice(booking.total || booking.price || 0)}</td>
            <td>
                <span class="status-badge ${status}">${getStatusText(status)}</span>
                ${paymentStatus === 'pending' ? '<br><span class="payment-badge pending">Chưa TT</span>' : ''}
            </td>
            <td>
                <div class="action-buttons-container">
                    ${renderActionButtons(booking)}
                </div>
            </td>
        </tr>
    `}).join('');
}

// ========== QUẢN LÝ DỊCH VỤ ==========
function renderServices() {
    const grid = document.getElementById('staffServicesGrid');
    if (!grid) return;
    
    // Lọc dịch vụ của nhân viên hiện tại
    const myServices = staffServices.filter(s => s.ownerId === currentUser?.id);
    
    if (myServices.length === 0) {
        grid.innerHTML = '<div class="empty-state">Chưa có dịch vụ nào. Nhấn "Thêm dịch vụ" để tạo mới.</div>';
        return;
    }
    
    grid.innerHTML = myServices.map(service => `
        <div class="service-card" data-service-id="${service.id}">
            <h3>${service.name}</h3>
            <p class="service-price">${formatPrice(service.price)}<small>${service.unit ? '/' + service.unit : ''}</small></p>
            <p style="color:#666; margin: 10px 0;">${service.desc || ''}</p>
            <div class="service-actions">
                <button class="btn-icon update" onclick="editService(${service.id})">
                    <i>✏️</i> Sửa
                </button>
                <button class="btn-icon cancel" onclick="deleteService(${service.id})">
                    <i>🗑️</i> Xóa
                </button>
            </div>
        </div>
    `).join('');
}

// ========== MỞ MODAL THÊM/SỬA DỊCH VỤ ==========
function openServiceModal(service = null) {
    const modal = document.getElementById('serviceModal');
    const title = document.getElementById('serviceModalTitle');
    const idInput = document.getElementById('serviceId');
    const nameInput = document.getElementById('serviceName');
    const descInput = document.getElementById('serviceDesc');
    const priceInput = document.getElementById('servicePrice');
    const unitInput = document.getElementById('serviceUnit');
    
    if (!modal) return;
    
    if (service) {
        title.textContent = 'Sửa dịch vụ';
        idInput.value = service.id;
        nameInput.value = service.name || '';
        descInput.value = service.desc || '';
        priceInput.value = service.price || '';
        unitInput.value = service.unit || '';
    } else {
        title.textContent = 'Thêm dịch vụ mới';
        idInput.value = '';
        nameInput.value = '';
        descInput.value = '';
        priceInput.value = '';
        unitInput.value = '';
    }
    
    modal.classList.add('active');
}

// ========== SỬA DỊCH VỤ ==========
function editService(id) {
    const service = staffServices.find(s => s.id === id && s.ownerId === currentUser?.id);
    if (!service) {
        showNotification('Không tìm thấy dịch vụ!', 'error');
        return;
    }
    openServiceModal(service);
}

// ========== LƯU DỊCH VỤ ==========
function saveService(event) {
    event.preventDefault();
    
    if (!currentUser) {
        showNotification('Vui lòng đăng nhập lại!', 'error');
        return;
    }
    
    const id = document.getElementById('serviceId')?.value;
    const name = document.getElementById('serviceName')?.value.trim();
    const desc = document.getElementById('serviceDesc')?.value.trim();
    const price = parseFloat(document.getElementById('servicePrice')?.value);
    const unit = document.getElementById('serviceUnit')?.value.trim() || 'lần';
    
    if (!name) {
        showNotification('Vui lòng nhập tên dịch vụ!', 'error');
        return;
    }
    
    if (isNaN(price) || price < 0) {
        showNotification('Giá dịch vụ không hợp lệ!', 'error');
        return;
    }
    
    let services = JSON.parse(localStorage.getItem('staffServices')) || [];
    
    if (id) {
        // Sửa dịch vụ
        const index = services.findIndex(s => s.id == id && s.ownerId === currentUser.id);
        if (index !== -1) {
            services[index] = {
                ...services[index],
                name,
                desc,
                price,
                unit,
                updatedAt: new Date().toISOString()
            };
            showNotification('Cập nhật dịch vụ thành công!', 'success');
        }
    } else {
        // Thêm dịch vụ mới
        const newService = {
            id: Date.now(),
            ownerId: currentUser.id,
            name,
            desc,
            price,
            unit,
            createdAt: new Date().toISOString()
        };
        services.push(newService);
        showNotification('Thêm dịch vụ thành công!', 'success');
    }
    
    // Lưu vào localStorage
    localStorage.setItem('staffServices', JSON.stringify(services));
    staffServices = services;
    
    // Đóng modal và render lại
    closeModal('serviceModal');
    renderServices();
}

// ========== XÓA DỊCH VỤ ==========
function deleteService(id) {
    showConfirm('Xóa dịch vụ này?', () => {
        let services = JSON.parse(localStorage.getItem('staffServices')) || [];
        const beforeCount = services.length;
        
        services = services.filter(s => !(s.id === id && s.ownerId === currentUser?.id));
        
        if (services.length !== beforeCount) {
            localStorage.setItem('staffServices', JSON.stringify(services));
            staffServices = services;
            renderServices();
            showNotification('Đã xóa dịch vụ!', 'success');
        } else {
            showNotification('Không tìm thấy dịch vụ!', 'error');
        }
    });
}

// ========== QUẢN LÝ LỊCH LÀM VIỆC ==========
let currentScheduleView = 'list'; // list, week, month
let currentWeekDate = new Date();
let currentMonthDate = new Date();

// ========== HIỂN THỊ LỊCH THEO VIEW ==========
function setScheduleView(view) {
    currentScheduleView = view;
    
    // Cập nhật active tab
    document.querySelectorAll('#scheduleViewTabs .filter-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.currentTarget.classList.add('active');
    
    // Ẩn/hiện các container
    const scheduleList = document.getElementById('scheduleList');
    const calendarContainer = document.getElementById('calendarContainer');
    const scheduleNav = document.getElementById('scheduleNav');
    
    if (view === 'list') {
        scheduleList.style.display = 'block';
        calendarContainer.style.display = 'none';
        scheduleNav.style.display = 'none';
        renderScheduleList();
    } else {
        scheduleList.style.display = 'none';
        calendarContainer.style.display = 'block';
        scheduleNav.style.display = 'flex';
        
        if (view === 'week') {
            renderWeekView();
        } else if (view === 'month') {
            renderMonthView();
        }
    }
}

// ========== RENDER DANH SÁCH LỊCH ==========
function renderScheduleList() {
    const scheduleList = document.getElementById('scheduleList');
    if (!scheduleList) return;
    
    // Load dữ liệu mới nhất
    staffSchedule = JSON.parse(localStorage.getItem('staffSchedule')) || [];
    
    if (staffSchedule.length === 0) {
        scheduleList.innerHTML = '<div class="empty-state">Chưa có lịch làm việc nào. Nhấn "Tạo lịch" để đăng ký.</div>';
        return;
    }
    
    // Sắp xếp theo ngày gần nhất
    const sorted = [...staffSchedule].sort((a, b) => {
        const [d1, m1, y1] = a.date.split('/');
        const [d2, m2, y2] = b.date.split('/');
        return new Date(y2, m2-1, d2) - new Date(y1, m1-1, d1);
    });
    
    scheduleList.innerHTML = sorted.map(item => `
        <div class="schedule-item">
            <div class="schedule-info">
                <div class="schedule-date">
                    <strong>${item.date}</strong>
                    <span class="shift-badge ${item.shift.includes('Sáng') ? 'morning' : item.shift.includes('Chiều') ? 'afternoon' : 'evening'}">
                        ${item.shift}
                    </span>
                </div>
                ${item.notes ? `<div class="schedule-notes"><i>📝</i> ${item.notes}</div>` : ''}
                <div class="schedule-meta">
                    <span><i>👤</i> ${item.staffName || 'Nhân viên'}</span>
                    <span><i>🕒</i> Tạo: ${formatDateShort(item.createdAt)}</span>
                </div>
            </div>
            <div class="schedule-actions">
                <button class="btn-icon edit" onclick="editSchedule(${item.id})" title="Sửa">
                    <i>✏️</i>
                </button>
                <button class="btn-icon delete" onclick="deleteSchedule(${item.id})" title="Xóa">
                    <i>🗑️</i>
                </button>
            </div>
        </div>
    `).join('');
}

// ========== RENDER VIEW TUẦN ==========
function renderWeekView() {
    const calendarGrid = document.getElementById('calendarGrid');
    const calendarHeader = document.getElementById('calendarHeader');
    if (!calendarGrid || !calendarHeader) return;
    
    calendarGrid.innerHTML = '';
    
    // Lấy ngày đầu tuần (Thứ 2)
    const current = new Date(currentWeekDate);
    const day = current.getDay(); // 0: CN, 1-6: T2-T7
    const diff = current.getDate() - day + (day === 0 ? -6 : 1); // Điều chỉnh để Thứ 2 là đầu tuần
    const monday = new Date(current.setDate(diff));
    
    // Tạo mảng 7 ngày trong tuần
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);
        weekDays.push(date);
    }
    
    // Cập nhật header
    const startDate = formatDateVN(weekDays[0]);
    const endDate = formatDateVN(weekDays[6]);
    calendarHeader.textContent = `Tuần từ ${startDate} - ${endDate}`;
    
    // Load dữ liệu lịch
    staffSchedule = JSON.parse(localStorage.getItem('staffSchedule')) || [];
    
    // Render từng ngày
    weekDays.forEach(date => {
        const dateStr = formatDateVN(date);
        const daySchedule = staffSchedule.filter(item => item.date === dateStr);
        
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';
        
        // Thêm class cho ngày hiện tại
        const today = new Date();
        if (date.toDateString() === today.toDateString()) {
            dayCell.classList.add('today');
        }
        
        // Hiển thị số ngày và thứ
        const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
        dayCell.innerHTML = `
            <div class="day-header">
                <span class="day-number">${date.getDate()}</span>
                <span class="day-name">${dayNames[date.getDay()]}</span>
            </div>
        `;
        
        // Hiển thị các ca làm việc
        if (daySchedule.length > 0) {
            daySchedule.forEach(item => {
                const shiftClass = item.shift.includes('Sáng') ? 'morning' : 
                                  item.shift.includes('Chiều') ? 'afternoon' : 'evening';
                dayCell.innerHTML += `
                    <div class="day-shift ${shiftClass}" onclick="viewScheduleDetail(${item.id})">
                        <span class="shift-time">${item.shift}</span>
                        ${item.notes ? `<span class="shift-notes">📝</span>` : ''}
                    </div>
                `;
            });
        } else {
            dayCell.innerHTML += `<div class="no-shift">Không có lịch</div>`;
        }
        
        calendarGrid.appendChild(dayCell);
    });
}

// ========== RENDER VIEW THÁNG ==========
function renderMonthView() {
    const calendarGrid = document.getElementById('calendarGrid');
    const calendarHeader = document.getElementById('calendarHeader');
    if (!calendarGrid || !calendarHeader) return;
    
    calendarGrid.innerHTML = '';
    
    const year = currentMonthDate.getFullYear();
    const month = currentMonthDate.getMonth();
    
    // Cập nhật header
    const monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
                       'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
    calendarHeader.textContent = `${monthNames[month]} ${year}`;
    
    // Ngày đầu tiên của tháng
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // Điều chỉnh để hiển thị đúng từ Thứ 2
    let startDay = firstDay.getDay(); // 0: CN, 1-6: T2-T7
    startDay = startDay === 0 ? 6 : startDay - 1; // Chuyển thành 0-6 với 0 là T2
    
    // Tính ngày bắt đầu hiển thị (có thể là ngày của tháng trước)
    const startDate = new Date(firstDay);
    startDate.setDate(firstDay.getDate() - startDay);
    
    // Load dữ liệu lịch
    staffSchedule = JSON.parse(localStorage.getItem('staffSchedule')) || [];
    
    // Render 42 ô (6 tuần)
    for (let i = 0; i < 42; i++) {
        const currentDate = new Date(startDate);
        currentDate.setDate(startDate.getDate() + i);
        
        const dateStr = formatDateVN(currentDate);
        const isCurrentMonth = currentDate.getMonth() === month;
        const daySchedule = staffSchedule.filter(item => item.date === dateStr);
        
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';
        if (!isCurrentMonth) {
            dayCell.classList.add('other-month');
        }
        
        // Highlight ngày hiện tại
        const today = new Date();
        if (currentDate.toDateString() === today.toDateString()) {
            dayCell.classList.add('today');
        }
        
        dayCell.innerHTML = `<div class="day-number">${currentDate.getDate()}</div>`;
        
        // Hiển thị tối đa 2 ca làm việc
        if (daySchedule.length > 0) {
            const displayShifts = daySchedule.slice(0, 2);
            displayShifts.forEach(item => {
                const shiftClass = item.shift.includes('Sáng') ? 'morning' : 
                                  item.shift.includes('Chiều') ? 'afternoon' : 'evening';
                dayCell.innerHTML += `
                    <div class="day-shift mini ${shiftClass}" onclick="viewScheduleDetail(${item.id})" title="${item.shift}">
                        ${item.shift.substring(0, 2)}
                    </div>
                `;
            });
            if (daySchedule.length > 2) {
                dayCell.innerHTML += `<div class="more-shifts">+${daySchedule.length - 2}</div>`;
            }
        }
        
        calendarGrid.appendChild(dayCell);
    }
}

// ========== ĐIỀU HƯỚNG LỊCH ==========
function prevPeriod() {
    if (currentScheduleView === 'week') {
        currentWeekDate.setDate(currentWeekDate.getDate() - 7);
        renderWeekView();
    } else if (currentScheduleView === 'month') {
        currentMonthDate.setMonth(currentMonthDate.getMonth() - 1);
        renderMonthView();
    }
}

function nextPeriod() {
    if (currentScheduleView === 'week') {
        currentWeekDate.setDate(currentWeekDate.getDate() + 7);
        renderWeekView();
    } else if (currentScheduleView === 'month') {
        currentMonthDate.setMonth(currentMonthDate.getMonth() + 1);
        renderMonthView();
    }
}

function goToday() {
    if (currentScheduleView === 'week') {
        currentWeekDate = new Date();
        renderWeekView();
    } else if (currentScheduleView === 'month') {
        currentMonthDate = new Date();
        renderMonthView();
    }
}

// ========== XEM CHI TIẾT LỊCH ==========
function viewScheduleDetail(id) {
    const schedule = staffSchedule.find(item => item.id === id);
    if (!schedule) return;
    
    const message = `
        📅 Ngày: ${schedule.date}
        ⏰ Ca: ${schedule.shift}
        📝 Ghi chú: ${schedule.notes || 'Không có'}
        👤 Nhân viên: ${schedule.staffName || 'Nhân viên'}
    `;
    
    showNotification(message, 'info');
}

// ========== MỞ MODAL TẠO LỊCH ==========
function openCreateScheduleModal() {
    const modal = document.getElementById('scheduleModal');
    if (!modal) return;
    
    // Set ngày mặc định là hôm nay
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    
    document.getElementById('scheduleId').value = '';
    document.getElementById('scheduleDate').value = `${year}-${month}-${day}`;
    document.getElementById('scheduleShift').value = '';
    document.getElementById('scheduleNotes').value = '';
    document.getElementById('modalTitle').textContent = 'Đăng ký lịch làm việc';
    
    modal.classList.add('active');
}

// ========== LƯU LỊCH LÀM VIỆC (KHÔNG CẦN DUYỆT) ==========
function saveSchedule(event) {
    event.preventDefault();
    
    if (!currentUser) {
        showNotification('Vui lòng đăng nhập lại!', 'error');
        return;
    }
    
    const scheduleId = document.getElementById('scheduleId').value;
    const date = document.getElementById('scheduleDate').value;
    const shift = document.getElementById('scheduleShift').value;
    const notes = document.getElementById('scheduleNotes').value;
    
    if (!date || !shift) {
        showNotification('Vui lòng chọn ngày và ca làm việc!', 'error');
        return;
    }
    
    // Kiểm tra ngày không được trong quá khứ
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
        showNotification('Không thể đăng ký lịch cho ngày trong quá khứ!', 'error');
        return;
    }
    
    // Format date từ YYYY-MM-DD sang DD/MM/YYYY
    const [year, month, day] = date.split('-');
    const formattedDate = `${day}/${month}/${year}`;
    
    // Load dữ liệu hiện tại
    let schedule = JSON.parse(localStorage.getItem('staffSchedule')) || [];
    
    // Kiểm tra trùng lịch (cùng ngày và ca)
    const isDuplicate = schedule.some(item => 
        item.id != scheduleId && 
        item.date === formattedDate && 
        item.shift === shift
    );
    
    if (isDuplicate) {
        showNotification('Bạn đã đăng ký ca này rồi!', 'error');
        return;
    }
    
    if (scheduleId) {
        // Sửa lịch
        const index = schedule.findIndex(item => item.id == scheduleId);
        if (index !== -1) {
            schedule[index] = {
                ...schedule[index],
                date: formattedDate,
                shift: shift,
                notes: notes,
                updatedAt: new Date().toISOString()
            };
            showNotification('Cập nhật lịch thành công!', 'success');
        }
    } else {
        // Thêm lịch mới (KHÔNG CẦN DUYỆT)
        const newSchedule = {
            id: Date.now(),
            date: formattedDate,
            shift: shift,
            status: 'approved', // Tự động duyệt luôn
            notes: notes,
            staffId: currentUser.id,
            staffName: currentUser.name,
            createdAt: new Date().toISOString()
        };
        schedule.push(newSchedule);
        showNotification('Đăng ký lịch thành công!', 'success');
    }
    
    // Lưu vào localStorage
    localStorage.setItem('staffSchedule', JSON.stringify(schedule));
    staffSchedule = schedule;
    
    // Đóng modal
    closeModal('scheduleModal');
    
    // Render lại theo view hiện tại
    if (currentScheduleView === 'list') {
        renderScheduleList();
    } else if (currentScheduleView === 'week') {
        renderWeekView();
    } else if (currentScheduleView === 'month') {
        renderMonthView();
    }
}
// ========== TẠO DỮ LIỆU LỊCH LÀM VIỆC MẪU ==========
function createSampleSchedule() {
    // Kiểm tra nếu đã có dữ liệu thì không tạo mới
    const existingSchedule = JSON.parse(localStorage.getItem('staffSchedule')) || [];
    if (existingSchedule.length > 0) {
        console.log('Đã có dữ liệu lịch làm việc');
        return;
    }

    console.log('🔄 Đang tạo dữ liệu lịch làm việc mẫu...');
    
    const today = new Date();
    const sampleSchedule = [];
    
    // Lấy thông tin nhân viên hiện tại
    const userData = JSON.parse(localStorage.getItem('userData')) || {};
    const staffName = userData.name || 'Nguyễn Văn An';
    const staffId = userData.id || 1;
    
    // Tạo lịch cho 2 tuần tiếp theo
    for (let i = 0; i < 14; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        
        // Bỏ qua thứ 7 và Chủ nhật (nếu muốn làm việc cuối tuần thì xóa dòng này)
        // if (date.getDay() === 0 || date.getDay() === 6) continue;
        
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const dateStr = `${day}/${month}/${year}`;
        
        // Tạo lịch cho các ca khác nhau
        const shifts = [
            {
                shift: 'Sáng (8:00 - 12:00)',
                notes: i % 3 === 0 ? 'Làm việc bình thường' : '',
                color: 'morning'
            },
            {
                shift: 'Chiều (13:00 - 17:00)',
                notes: i % 4 === 0 ? 'Có việc bận, có thể đến muộn 15 phút' : '',
                color: 'afternoon'
            },
            {
                shift: 'Tối (18:00 - 22:00)',
                notes: i % 5 === 0 ? 'Làm thêm giờ' : '',
                color: 'evening'
            }
        ];
        
        // Mỗi ngày làm 1-2 ca
        if (i < 5) {
            // 5 ngày đầu: làm cả ngày
            sampleSchedule.push({
                id: Date.now() + i * 3,
                date: dateStr,
                shift: shifts[0].shift,
                status: 'approved',
                notes: shifts[0].notes,
                staffId: staffId,
                staffName: staffName,
                createdAt: new Date().toISOString()
            });
            
            sampleSchedule.push({
                id: Date.now() + i * 3 + 1,
                date: dateStr,
                shift: shifts[1].shift,
                status: 'approved',
                notes: shifts[1].notes,
                staffId: staffId,
                staffName: staffName,
                createdAt: new Date().toISOString()
            });
        } else if (i < 10) {
            // 5 ngày tiếp: làm sáng hoặc chiều
            const shiftIndex = i % 2;
            sampleSchedule.push({
                id: Date.now() + i * 3,
                date: dateStr,
                shift: shifts[shiftIndex].shift,
                status: 'approved',
                notes: shifts[shiftIndex].notes,
                staffId: staffId,
                staffName: staffName,
                createdAt: new Date().toISOString()
            });
        } else {
            // 4 ngày cuối: làm tối
            sampleSchedule.push({
                id: Date.now() + i * 3,
                date: dateStr,
                shift: shifts[2].shift,
                status: 'approved',
                notes: shifts[2].notes,
                staffId: staffId,
                staffName: staffName,
                createdAt: new Date().toISOString()
            });
        }
    }
    
    // Thêm một số lịch đặc biệt
    const specialDates = [
        {
            daysFromNow: 3,
            shift: 'Sáng (8:00 - 12:00)',
            notes: 'Họp nhóm đầu tuần'
        },
        {
            daysFromNow: 7,
            shift: 'Chiều (13:00 - 17:00)',
            notes: 'Bảo trì thiết bị'
        },
        {
            daysFromNow: 10,
            shift: 'Tối (18:00 - 22:00)',
            notes: 'Sự kiện khách hàng VIP'
        },
        {
            daysFromNow: 14,
            shift: 'Sáng (8:00 - 12:00)',
            notes: 'Đào tạo nhân viên mới'
        },
        {
            daysFromNow: 5,
            shift: 'Chiều (13:00 - 17:00)',
            notes: 'Kiểm kê cuối tháng'
        }
    ];
    
    specialDates.forEach((item, index) => {
        const date = new Date(today);
        date.setDate(today.getDate() + item.daysFromNow);
        
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const dateStr = `${day}/${month}/${year}`;
        
        sampleSchedule.push({
            id: Date.now() + 1000 + index,
            date: dateStr,
            shift: item.shift,
            status: 'approved',
            notes: item.notes,
            staffId: staffId,
            staffName: staffName,
            createdAt: new Date().toISOString()
        });
    });
    
    // Lưu vào localStorage
    localStorage.setItem('staffSchedule', JSON.stringify(sampleSchedule));
    staffSchedule = sampleSchedule;
    
    console.log(`✅ Đã tạo ${sampleSchedule.length} lịch làm việc mẫu`);
    
    // Hiển thị thông báo
    showNotification(`Đã tạo ${sampleSchedule.length} lịch làm việc mẫu`, 'success');
}

// ========== TẠO LỊCH CHO THÁNG HIỆN TẠI ==========
function createFullMonthSchedule() {
    const existingSchedule = JSON.parse(localStorage.getItem('staffSchedule')) || [];
    if (existingSchedule.length > 20) {
        console.log('Đã có nhiều dữ liệu lịch làm việc');
        return;
    }
    
    console.log('🔄 Đang tạo lịch làm việc cho cả tháng...');
    
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const userData = JSON.parse(localStorage.getItem('userData')) || {};
    const staffName = userData.name || 'Nguyễn Văn An';
    const staffId = userData.id || 1;
    
    // Lấy số ngày trong tháng hiện tại
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    const fullMonthSchedule = [];
    
    // Tạo lịch cho tất cả các ngày trong tháng
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(currentYear, currentMonth, day);
        const dayOfWeek = date.getDay(); // 0: CN, 1-6: T2-T7
        
        const dayStr = String(day).padStart(2, '0');
        const monthStr = String(currentMonth + 1).padStart(2, '0');
        const dateStr = `${dayStr}/${monthStr}/${currentYear}`;
        
        // Làm việc các ngày trong tuần (T2 - T6)
        if (dayOfWeek >= 1 && dayOfWeek <= 5) {
            // Làm cả ngày
            fullMonthSchedule.push({
                id: Date.now() + day * 3,
                date: dateStr,
                shift: 'Sáng (8:00 - 12:00)',
                status: 'approved',
                notes: day === 1 ? 'Đầu tháng - Họp giao ban' : '',
                staffId: staffId,
                staffName: staffName,
                createdAt: new Date().toISOString()
            });
            
            fullMonthSchedule.push({
                id: Date.now() + day * 3 + 1,
                date: dateStr,
                shift: 'Chiều (13:00 - 17:00)',
                status: 'approved',
                notes: day === 15 ? 'Giữa tháng - Báo cáo' : '',
                staffId: staffId,
                staffName: staffName,
                createdAt: new Date().toISOString()
            });
        }
        
        // Làm tối thứ 7
        if (dayOfWeek === 6) {
            fullMonthSchedule.push({
                id: Date.now() + day * 3 + 2,
                date: dateStr,
                shift: 'Tối (18:00 - 22:00)',
                status: 'approved',
                notes: 'Cuối tuần - Tăng cường',
                staffId: staffId,
                staffName: staffName,
                createdAt: new Date().toISOString()
            });
        }
    }
    
    // Lưu vào localStorage
    localStorage.setItem('staffSchedule', JSON.stringify(fullMonthSchedule));
    staffSchedule = fullMonthSchedule;
    
    console.log(`✅ Đã tạo ${fullMonthSchedule.length} lịch làm việc cho tháng ${currentMonth + 1}/${currentYear}`);
    showNotification(`Đã tạo ${fullMonthSchedule.length} lịch làm việc cho tháng này`, 'success');
}

// ========== XÓA TẤT CẢ LỊCH ==========
function clearAllSchedule() {
    showConfirm('Bạn có chắc muốn xóa TẤT CẢ lịch làm việc?', () => {
        localStorage.removeItem('staffSchedule');
        staffSchedule = [];
        
        // Render lại theo view hiện tại
        if (currentScheduleView === 'list') {
            renderScheduleList();
        } else if (currentScheduleView === 'week') {
            renderWeekView();
        } else if (currentScheduleView === 'month') {
            renderMonthView();
        }
        
        showNotification('Đã xóa tất cả lịch làm việc!', 'success');
    });
}
// ========== SỬA LỊCH ==========
function editSchedule(id) {
    const schedule = staffSchedule.find(item => item.id === id);
    if (!schedule) {
        showNotification('Không tìm thấy lịch!', 'error');
        return;
    }
    
    // Chuyển đổi ngày từ DD/MM/YYYY sang YYYY-MM-DD
    const [day, month, year] = schedule.date.split('/');
    const inputDate = `${year}-${month}-${day}`;
    
    document.getElementById('scheduleId').value = schedule.id;
    document.getElementById('scheduleDate').value = inputDate;
    document.getElementById('scheduleShift').value = schedule.shift;
    document.getElementById('scheduleNotes').value = schedule.notes || '';
    document.getElementById('modalTitle').textContent = 'Chỉnh sửa lịch làm việc';
    
    openModal('scheduleModal');
}

// ========== XÓA LỊCH ==========
function deleteSchedule(id) {
    showConfirm('Bạn có chắc muốn xóa lịch làm việc này?', () => {
        let schedule = JSON.parse(localStorage.getItem('staffSchedule')) || [];
        const beforeCount = schedule.length;
        
        schedule = schedule.filter(item => item.id !== id);
        
        if (schedule.length !== beforeCount) {
            localStorage.setItem('staffSchedule', JSON.stringify(schedule));
            staffSchedule = schedule;
            
            // Render lại theo view hiện tại
            if (currentScheduleView === 'list') {
                renderScheduleList();
            } else if (currentScheduleView === 'week') {
                renderWeekView();
            } else if (currentScheduleView === 'month') {
                renderMonthView();
            }
            
            showNotification('Đã xóa lịch làm việc!', 'success');
        }
    });
}

// ========== UTILITY FUNCTIONS CHO LỊCH ==========
function formatDateVN(date) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

function formatDateShort(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

// ========== MỞ MODAL TẠO LỊCH ==========
function openCreateScheduleModal() {
    const modal = document.getElementById('scheduleModal');
    if (!modal) return;
    
    document.getElementById('scheduleId').value = '';
    document.getElementById('scheduleDate').value = '';
    document.getElementById('scheduleShift').value = '';
    document.getElementById('scheduleNotes').value = '';
    document.getElementById('modalTitle').textContent = 'Đăng ký lịch làm việc';
    
    modal.classList.add('active');
}

// ========== LƯU LỊCH LÀM VIỆC ==========
function saveSchedule(event) {
    event.preventDefault();
    
    const scheduleId = document.getElementById('scheduleId').value;
    const date = document.getElementById('scheduleDate').value;
    const shift = document.getElementById('scheduleShift').value;
    const notes = document.getElementById('scheduleNotes').value;
    
    if (!date || !shift) {
        showNotification('Vui lòng nhập đầy đủ thông tin!', 'error');
        return;
    }
    
    // Format date từ YYYY-MM-DD sang DD/MM/YYYY
    const [year, month, day] = date.split('-');
    const formattedDate = `${day}/${month}/${year}`;
    
    let schedule = JSON.parse(localStorage.getItem('staffSchedule')) || [];
    
    if (scheduleId) {
        // Sửa lịch
        const index = schedule.findIndex(item => item.id == scheduleId);
        if (index !== -1) {
            schedule[index] = {
                ...schedule[index],
                date: formattedDate,
                shift: shift,
                notes: notes,
                updatedAt: new Date().toISOString()
            };
            showNotification('Cập nhật lịch thành công!', 'success');
        }
    } else {
        // Thêm lịch mới
        const newSchedule = {
            id: Date.now(),
            date: formattedDate,
            shift: shift,
            status: 'pending',
            notes: notes,
            staffId: currentUser?.id,
            staffName: currentUser?.name,
            createdAt: new Date().toISOString()
        };
        schedule.push(newSchedule);
        showNotification('Đăng ký lịch thành công!', 'success');
    }
    
    localStorage.setItem('staffSchedule', JSON.stringify(schedule));
    staffSchedule = schedule;
    
    closeModal('scheduleModal');
    renderSchedule();
}

// ========== SỬA LỊCH ==========
function editSchedule(id) {
    const schedule = staffSchedule.find(item => item.id === id);
    if (!schedule) {
        showNotification('Không tìm thấy lịch!', 'error');
        return;
    }
    
    // Chuyển đổi ngày từ DD/MM/YYYY sang YYYY-MM-DD
    const [day, month, year] = schedule.date.split('/');
    const inputDate = `${year}-${month}-${day}`;
    
    document.getElementById('scheduleId').value = schedule.id;
    document.getElementById('scheduleDate').value = inputDate;
    document.getElementById('scheduleShift').value = schedule.shift;
    document.getElementById('scheduleNotes').value = schedule.notes || '';
    document.getElementById('modalTitle').textContent = 'Chỉnh sửa lịch làm việc';
    
    openModal('scheduleModal');
}

// ========== XÓA LỊCH ==========
function deleteSchedule(id) {
    showConfirm('Xóa lịch làm việc này?', () => {
        let schedule = JSON.parse(localStorage.getItem('staffSchedule')) || [];
        schedule = schedule.filter(item => item.id !== id);
        
        localStorage.setItem('staffSchedule', JSON.stringify(schedule));
        staffSchedule = schedule;
        
        renderSchedule();
        showNotification('Đã xóa lịch làm việc!', 'success');
    });
}

// ========== HIỂN THỊ SECTION ==========
function showSection(section) {
    // Ẩn tất cả sections
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
    
    // Hiện section được chọn
    const target = document.getElementById(section + '-section');
    if (target) target.classList.add('active');
    
    // Active nút tương ứng
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.section === section) {
            btn.classList.add('active');
        }
    });
    
    // Render dữ liệu cho section
    switch(section) {
        case 'orders':
            renderOrdersTable();
            break;
        case 'services':
            renderServices();
            break;
        case 'profile':
            loadProfileInfo();
            break;
        case 'schedule':
            // Mặc định hiển thị view danh sách
            currentScheduleView = 'list';
            document.querySelectorAll('#scheduleViewTabs .filter-tab').forEach(tab => {
                tab.classList.remove('active');
                if (tab.textContent.includes('Danh sách')) {
                    tab.classList.add('active');
                }
            });
            document.getElementById('scheduleList').style.display = 'block';
            document.getElementById('calendarContainer').style.display = 'none';
            document.getElementById('scheduleNav').style.display = 'none';
            renderScheduleList();
            break;
    }
}

// ========== THÔNG TIN CÁ NHÂN ==========
function loadProfileInfo() {
    const profileInfo = document.getElementById('profileInfo');
    if (!profileInfo || !currentUser) return;
    
    profileInfo.innerHTML = `
        <div class="info-item">
            <label>Họ và tên</label>
            <span>${currentUser.name || 'Chưa cập nhật'}</span>
        </div>
        <div class="info-item">
            <label>Email</label>
            <span>${currentUser.email || 'Chưa cập nhật'}</span>
        </div>
        <div class="info-item">
            <label>Số điện thoại</label>
            <span>${currentUser.phone || 'Chưa cập nhật'}</span>
        </div>
        <div class="info-item">
            <label>Chuyên môn</label>
            <span>${currentUser.specialtyName || currentUser.specialty || 'Chưa cập nhật'}</span>
        </div>
        <div class="info-item">
            <label>Kinh nghiệm</label>
            <span>${currentUser.experience || 0} năm</span>
        </div>
        <div class="info-item">
            <label>Ngày sinh</label>
            <span>${currentUser.dob ? formatDate(currentUser.dob) : 'Chưa cập nhật'}</span>
        </div>
        <div class="info-item">
            <label>Địa chỉ</label>
            <span>${currentUser.address || 'Chưa cập nhật'}</span>
        </div>
        <div class="info-item">
            <label>Giới tính</label>
            <span>${currentUser.gender || 'Chưa cập nhật'}</span>
        </div>
    `;
}

// ========== USER MENU ==========
function toggleUserMenu() {
    const menu = document.getElementById('userMenuDropdown');
    if (menu) menu.classList.toggle('show');
}

// ========== ĐĂNG XUẤT ==========
function logout() {
    showConfirm('Bạn có chắc chắn muốn đăng xuất?', () => {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userName');
        localStorage.removeItem('userData');
        window.location.href = 'index.html';
    });
}

// ========== MODAL FUNCTIONS ==========
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
}

// ========== UTILITY FUNCTIONS ==========
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price).replace('₫', 'đ');
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
}

function getStatusText(status) {
    const map = {
        'pending': 'Chờ xác nhận',
        'confirmed': 'Đã xác nhận',
        'in-progress': 'Đang thực hiện',
        'completed': 'Hoàn thành',
        'cancelled': 'Đã hủy'
    };
    return map[status] || status;
}

function updateTime() {
    const now = new Date();
    const headerContent = document.querySelector('.header-content p');
    if (headerContent && currentUser) {
        headerContent.innerHTML = `Xin chào, ${currentUser.name} | ${now.toLocaleDateString('vi-VN')}`;
    }
}

// ========== NOTIFICATION ==========
function showNotification(message, type = 'success') {
    // Tạo notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i>${type === 'success' ? '✅' : '❌'}</i>
        <span>${message}</span>
    `;
    
    // Style cho notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : '#dc3545'};
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        gap: 8px;
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ========== CONFIRM MODAL ==========
function showConfirm(message, callback) {
    const modal = document.getElementById('confirmModal');
    const messageEl = document.getElementById('confirmMessage');
    const confirmBtn = document.getElementById('confirmBtn');
    
    if (!modal || !messageEl || !confirmBtn) return;
    
    messageEl.textContent = message;
    
    // Clone button để remove event listeners cũ
    const newConfirmBtn = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
    
    newConfirmBtn.onclick = () => {
        modal.classList.remove('active');
        setTimeout(callback, 100);
    };
    
    modal.classList.add('active');
}

// Thêm CSS animationsup
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Thêm các biến global để lưu trữ dữ liệu tìm kiếm
let searchScheduleTerm = '';
let searchServiceTerm = '';

// ========== TÌM KIẾM LỊCH LÀM VIỆC ==========
function searchSchedule() {
    const searchInput = document.getElementById('searchSchedule');
    if (!searchInput) return;
    
    searchScheduleTerm = searchInput.value.toLowerCase().trim();
    
    // Render lại theo view hiện tại
    if (currentScheduleView === 'list') {
        renderScheduleList();
    } else if (currentScheduleView === 'week') {
        renderWeekView();
    } else if (currentScheduleView === 'month') {
        renderMonthView();
    }

     updateSearchResultCount();
}

// ========== TÌM KIẾM DỊCH VỤ ==========
function searchServices() {
    const searchInput = document.getElementById('searchService');
    if (!searchInput) return;
    
    searchServiceTerm = searchInput.value.toLowerCase().trim();
    renderServices();
}

// ========== RENDER DANH SÁCH LỊCH (CÓ TÌM KIẾM) ==========
function renderScheduleList() {
    const scheduleList = document.getElementById('scheduleList');
    if (!scheduleList) return;
    
    // Load dữ liệu mới nhất
    staffSchedule = JSON.parse(localStorage.getItem('staffSchedule')) || [];
    
    // Lọc theo từ khóa tìm kiếm
    let filteredSchedule = staffSchedule;
    if (searchScheduleTerm) {
        filteredSchedule = staffSchedule.filter(item => {
            return (
                (item.date && item.date.toLowerCase().includes(searchScheduleTerm)) ||
                (item.shift && item.shift.toLowerCase().includes(searchScheduleTerm)) ||
                (item.notes && item.notes.toLowerCase().includes(searchScheduleTerm)) ||
                (item.staffName && item.staffName.toLowerCase().includes(searchScheduleTerm))
            );
        });
    }
    
    if (filteredSchedule.length === 0) {
        scheduleList.innerHTML = `
            <div class="empty-state">
                ${searchScheduleTerm ? 'Không tìm thấy lịch làm việc phù hợp' : 'Chưa có lịch làm việc nào. Nhấn "Tạo lịch" để đăng ký.'}
            </div>
        `;
        return;
    }
    
    // Sắp xếp theo ngày gần nhất
    const sorted = [...filteredSchedule].sort((a, b) => {
        const [d1, m1, y1] = a.date.split('/');
        const [d2, m2, y2] = b.date.split('/');
        return new Date(y2, m2-1, d2) - new Date(y1, m1-1, d1);
    });
    
    scheduleList.innerHTML = sorted.map(item => `
        <div class="schedule-item">
            <div class="schedule-info">
                <div class="schedule-date">
                    <strong>${item.date}</strong>
                    <span class="shift-badge ${item.shift.includes('Sáng') ? 'morning' : item.shift.includes('Chiều') ? 'afternoon' : 'evening'}">
                        ${item.shift}
                    </span>
                </div>
                ${item.notes ? `<div class="schedule-notes"><i>📝</i> ${item.notes}</div>` : ''}
                <div class="schedule-meta">
                    <span><i>👤</i> ${item.staffName || 'Nhân viên'}</span>
                    <span><i>🕒</i> Tạo: ${formatDateShort(item.createdAt)}</span>
                </div>
            </div>
            <div class="schedule-actions">
                <button class="btn-icon edit" onclick="editSchedule(${item.id})" title="Sửa">
                    <i>✏️</i>
                </button>
                <button class="btn-icon delete" onclick="deleteSchedule(${item.id})" title="Xóa">
                    <i>🗑️</i>
                </button>
            </div>
        </div>
    `).join('');
}

// ========== RENDER DỊCH VỤ (CÓ TÌM KIẾM) ==========
function renderServices() {
    const grid = document.getElementById('staffServicesGrid');
    if (!grid) return;
    
    // Lọc dịch vụ của nhân viên hiện tại
    let myServices = staffServices.filter(s => s.ownerId === currentUser?.id);
    
    // Lọc theo từ khóa tìm kiếm
    if (searchServiceTerm) {
        myServices = myServices.filter(service => {
            return (
                (service.name && service.name.toLowerCase().includes(searchServiceTerm)) ||
                (service.desc && service.desc.toLowerCase().includes(searchServiceTerm)) ||
                (service.unit && service.unit.toLowerCase().includes(searchServiceTerm))
            );
        });
    }
    
    if (myServices.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                ${searchServiceTerm ? 'Không tìm thấy dịch vụ phù hợp' : 'Chưa có dịch vụ nào. Nhấn "Thêm dịch vụ" để tạo mới.'}
            </div>
        `;
        return;
    }
    
    grid.innerHTML = myServices.map(service => `
        <div class="service-card" data-service-id="${service.id}">
            <h3>${highlightText(service.name, searchServiceTerm)}</h3>
            <p class="service-price">${formatPrice(service.price)}<small>${service.unit ? '/' + service.unit : ''}</small></p>
            <p style="color:#666; margin: 10px 0;">${highlightText(service.desc || '', searchServiceTerm)}</p>
            <div class="service-actions">
                <button class="btn-icon update" onclick="editService(${service.id})">
                    <i>✏️</i> Sửa
                </button>
                <button class="btn-icon cancel" onclick="deleteService(${service.id})">
                    <i>🗑️</i> Xóa
                </button>
            </div>
        </div>
    `).join('');
}

// ========== HÀM HIGHLIGHT TEXT KHI TÌM KIẾM ==========
function highlightText(text, searchTerm) {
    if (!searchTerm || !text) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<span style="background-color: #fff3cd; font-weight: bold;">$1</span>');
}

// ========== RENDER VIEW TUẦN (CÓ TÌM KIẾM) ==========
function renderWeekView() {
    const calendarGrid = document.getElementById('calendarGrid');
    const calendarHeader = document.getElementById('calendarHeader');
    if (!calendarGrid || !calendarHeader) return;
    
    calendarGrid.innerHTML = '';
    
    // Lấy ngày đầu tuần (Thứ 2)
    const current = new Date(currentWeekDate);
    const day = current.getDay();
    const diff = current.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(current.setDate(diff));
    
    // Tạo mảng 7 ngày trong tuần
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);
        weekDays.push(date);
    }
    
    // Cập nhật header
    const startDate = formatDateVN(weekDays[0]);
    const endDate = formatDateVN(weekDays[6]);
    calendarHeader.textContent = `Tuần từ ${startDate} - ${endDate}`;
    
    // Load dữ liệu lịch
    staffSchedule = JSON.parse(localStorage.getItem('staffSchedule')) || [];
    
    // Lọc theo từ khóa tìm kiếm nếu có
    let filteredSchedule = staffSchedule;
    if (searchScheduleTerm) {
        filteredSchedule = staffSchedule.filter(item => {
            return (
                (item.date && item.date.toLowerCase().includes(searchScheduleTerm)) ||
                (item.shift && item.shift.toLowerCase().includes(searchScheduleTerm)) ||
                (item.notes && item.notes.toLowerCase().includes(searchScheduleTerm))
            );
        });
    }
    
    // Render từng ngày
    weekDays.forEach(date => {
        const dateStr = formatDateVN(date);
        const daySchedule = filteredSchedule.filter(item => item.date === dateStr);
        
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';
        
        // Thêm class cho ngày hiện tại
        const today = new Date();
        if (date.toDateString() === today.toDateString()) {
            dayCell.classList.add('today');
        }
        
        // Hiển thị số ngày và thứ
        const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
        dayCell.innerHTML = `
            <div class="day-header">
                <span class="day-number">${date.getDate()}</span>
                <span class="day-name">${dayNames[date.getDay()]}</span>
            </div>
        `;
        
        // Hiển thị các ca làm việc
        if (daySchedule.length > 0) {
            daySchedule.forEach(item => {
                const shiftClass = item.shift.includes('Sáng') ? 'morning' : 
                                  item.shift.includes('Chiều') ? 'afternoon' : 'evening';
                dayCell.innerHTML += `
                    <div class="day-shift ${shiftClass}" onclick="viewScheduleDetail(${item.id})">
                        <span class="shift-time">${item.shift}</span>
                        ${item.notes ? `<span class="shift-notes">📝</span>` : ''}
                    </div>
                `;
            });
        } else {
            dayCell.innerHTML += `<div class="no-shift">Không có lịch</div>`;
        }
        
        calendarGrid.appendChild(dayCell);
    });
}

// ========== RENDER VIEW THÁNG (CÓ TÌM KIẾM) ==========
function renderMonthView() {
    const calendarGrid = document.getElementById('calendarGrid');
    const calendarHeader = document.getElementById('calendarHeader');
    if (!calendarGrid || !calendarHeader) return;
    
    calendarGrid.innerHTML = '';
    
    const year = currentMonthDate.getFullYear();
    const month = currentMonthDate.getMonth();
    
    // Cập nhật header
    const monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
                       'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
    calendarHeader.textContent = `${monthNames[month]} ${year}`;
    
    // Ngày đầu tiên của tháng
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // Điều chỉnh để hiển thị đúng từ Thứ 2
    let startDay = firstDay.getDay();
    startDay = startDay === 0 ? 6 : startDay - 1;
    
    // Tính ngày bắt đầu hiển thị
    const startDate = new Date(firstDay);
    startDate.setDate(firstDay.getDate() - startDay);
    
    // Load dữ liệu lịch
    staffSchedule = JSON.parse(localStorage.getItem('staffSchedule')) || [];
    
    // Lọc theo từ khóa tìm kiếm nếu có
    let filteredSchedule = staffSchedule;
    if (searchScheduleTerm) {
        filteredSchedule = staffSchedule.filter(item => {
            return (
                (item.date && item.date.toLowerCase().includes(searchScheduleTerm)) ||
                (item.shift && item.shift.toLowerCase().includes(searchScheduleTerm)) ||
                (item.notes && item.notes.toLowerCase().includes(searchScheduleTerm))
            );
        });
    }
    
    // Render 42 ô (6 tuần)
    for (let i = 0; i < 42; i++) {
        const currentDate = new Date(startDate);
        currentDate.setDate(startDate.getDate() + i);
        
        const dateStr = formatDateVN(currentDate);
        const isCurrentMonth = currentDate.getMonth() === month;
        const daySchedule = filteredSchedule.filter(item => item.date === dateStr);
        
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';
        if (!isCurrentMonth) {
            dayCell.classList.add('other-month');
        }
        
        // Highlight ngày hiện tại
        const today = new Date();
        if (currentDate.toDateString() === today.toDateString()) {
            dayCell.classList.add('today');
        }
        
        dayCell.innerHTML = `<div class="day-number">${currentDate.getDate()}</div>`;
        
        // Hiển thị tối đa 2 ca làm việc
        if (daySchedule.length > 0) {
            const displayShifts = daySchedule.slice(0, 2);
            displayShifts.forEach(item => {
                const shiftClass = item.shift.includes('Sáng') ? 'morning' : 
                                  item.shift.includes('Chiều') ? 'afternoon' : 'evening';
                dayCell.innerHTML += `
                    <div class="day-shift mini ${shiftClass}" onclick="viewScheduleDetail(${item.id})" title="${item.shift}">
                        ${item.shift.substring(0, 2)}
                    </div>
                `;
            });
            if (daySchedule.length > 2) {
                dayCell.innerHTML += `<div class="more-shifts">+${daySchedule.length - 2}</div>`;
            }
        }
        
        calendarGrid.appendChild(dayCell);
    }
}

// ========== XÓA TỪ KHÓA TÌM KIẾM ==========
function clearSearch(inputId) {
    const input = document.getElementById(inputId);
    if (input) {
        input.value = '';
        if (inputId === 'searchSchedule') {
            searchScheduleTerm = '';
            searchSchedule();
        } else if (inputId === 'searchService') {
            searchServiceTerm = '';
            searchServices();
        }
    }
}

// Thêm vào file staff.js - hàm hiển thị số lượng kết quả
function updateSearchResultCount() {
    const scheduleSection = document.getElementById('schedule-section');
    if (!scheduleSection) return;
    
    let resultDiv = document.getElementById('scheduleSearchResult');
    if (!resultDiv) {
        resultDiv = document.createElement('div');
        resultDiv.id = 'scheduleSearchResult';
        resultDiv.className = 'search-result-info';
        scheduleSection.insertBefore(resultDiv, document.getElementById('scheduleViewTabs'));
    }
    
    if (searchScheduleTerm) {
        const count = staffSchedule.filter(item => {
            return (
                (item.date && item.date.toLowerCase().includes(searchScheduleTerm)) ||
                (item.shift && item.shift.toLowerCase().includes(searchScheduleTerm)) ||
                (item.notes && item.notes.toLowerCase().includes(searchScheduleTerm)) ||
                (item.staffName && item.staffName.toLowerCase().includes(searchScheduleTerm))
            );
        }).length;
        
        resultDiv.style.display = 'flex';
        resultDiv.innerHTML = `
            <span>
                <i>🔍</i> 
                Tìm kiếm: "<strong>${searchScheduleTerm}</strong>" 
                <span class="result-count">${count}</span> kết quả
            </span>
            <button class="clear-search-btn" onclick="clearSearch('searchSchedule')">
                <i>✕</i> Xóa tìm kiếm
            </button>
        `;
    } else {
        resultDiv.style.display = 'none';
    }
}