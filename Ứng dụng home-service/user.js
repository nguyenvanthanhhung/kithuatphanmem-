// Thêm hàm debug ở đầu file user.js
console.log('User.js loaded');
console.log('isLoggedIn:', localStorage.getItem('isLoggedIn'));
console.log('userRole:', localStorage.getItem('userRole'));
console.log('userData:', localStorage.getItem('userData'));

// Kiểm tra quyền truy cập
// Xóa hoặc comment hàm checkPageAccess hiện tại
// Thay bằng hàm mới:

// Kiểm tra quyền truy cập - đơn giản hóa


// HOẶC: Sửa lại hàm hiện tại

// Kiểm tra quyền truy cập
// Thay thế hàm checkPageAccess hiện tại
function checkPageAccess(allowedRole) {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userRole = localStorage.getItem('userRole');
    
    console.log('checkPageAccess:', { isLoggedIn, userRole, allowedRole });
    
    if (!isLoggedIn) {
        console.log('Not logged in, redirecting to index');
        window.location.href = 'index.html';
        return false;
    }
    
    // Nếu là user, cho phép truy cập trang user.html
    if (allowedRole === 'user' && userRole === 'user') {
        return true;
    }
    
    // Nếu là staff hoặc admin cố tình vào trang user, chuyển hướng về dashboard của họ
    if (userRole === 'staff') {
        console.log('Staff accessing user page, redirecting to staff.html');
        window.location.href = 'staff.html';
        return false;
    } else if (userRole === 'admin') {
        console.log('Admin accessing user page, redirecting to admin.html');
        window.location.href = 'admin.html';
        return false;
    }
    
    return true;
}

// ========== INITIALIZATION ==========
// XÓA TẤT CẢ CÁC HÀM DOMContentLoaded TRÙNG LẶP, CHỈ GIỮ LẠI MỘT CÁI DUY NHẤT:

document.addEventListener('DOMContentLoaded', function() {
    console.log('User.js loaded');
    
    // Kiểm tra đăng nhập
    if (!checkPageAccess('user')) return;
    
    // Kiểm tra đăng nhập
    checkLoginStatus();
    
    // Kiểm tra tham số refresh từ URL
    const urlParams = new URLSearchParams(window.location.search);
    const section = urlParams.get('section');
    
    // Load user data
    loadUserData();
    
    // Load sample data
    loadSampleData();
    
    // Update UI with user data
    updateUI();
    
    // Nếu có section parameter, hiển thị section đó
    if (section) {
        showSection(section);
    } else {
        // Mặc định hiển thị profile
        showSection('profile');
    }
    
    // Log để debug
    console.log('User initialized');
});

// ========== GLOBAL VARIABLES ==========
let currentUser = null;
let userBookings = [];
let userPayments = [];
let savedServices = [];
let userActivities = [];
let userReviews = [];



// ========== CHECK LOGIN STATUS ==========
function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userRole = localStorage.getItem('userRole');
    
    if (!isLoggedIn || userRole !== 'user') {
        showNotification('Vui lòng đăng nhập để tiếp tục!', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
        return;
    }
    
    // Get current user data
    const userData = localStorage.getItem('userData');
    if (userData) {
        currentUser = JSON.parse(userData);
    }
}

// ========== LOAD USER DATA ==========
function loadUserData() {
    if (!currentUser) return;
    
    const displayName = document.getElementById('userDisplayName');
    const headerUserName = document.getElementById('headerUserName');
    const memberSince = document.getElementById('memberSince');
    
    if (displayName) displayName.textContent = currentUser.name;
    if (headerUserName) headerUserName.textContent = currentUser.name;
    if (memberSince) memberSince.textContent = currentUser.memberSince || '2024';
    
    // Load profile info
    loadProfileInfo();
}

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

// ========== LOAD BOOKINGS FROM LOCALSTORAGE ==========
function loadUserBookingsFromStorage() {
    const storedBookings = localStorage.getItem('userBookings');
    if (storedBookings) {
        try {
            userBookings = JSON.parse(storedBookings);
            console.log('Loaded bookings from storage:', userBookings.length);
        } catch (e) {
            console.error('Error parsing bookings:', e);
            userBookings = [];
        }
    } else {
        userBookings = [];
    }
    
    const storedPayments = localStorage.getItem('userPayments');
    if (storedPayments) {
        try {
            userPayments = JSON.parse(storedPayments);
            console.log('Loaded payments from storage:', userPayments.length);
        } catch (e) {
            console.error('Error parsing payments:', e);
            userPayments = [];
        }
    } else {
        userPayments = [];
    }
}

// ========== LOAD SAMPLE DATA ==========
function loadSampleData() {
    // Load dữ liệu thật từ localStorage trước
    loadUserBookingsFromStorage();
    
    // Chỉ tạo dữ liệu mẫu nếu không có dữ liệu thật
    if (!userBookings || userBookings.length === 0) {
        userBookings = [
            {
                id: 'BK214',
                service: 'Sửa thiết bị gia dụng',
                date: '12/03/2026 - 08:00',
                location: 'Hà Nội',
                price: 260000,
                status: 'pending',
                paymentStatus: 'pending'
            },
            {
                id: 'BK002',
                service: 'Sửa máy lạnh',
                date: '10/03/2026 - 14:00',
                location: 'Quận 2, TP.HCM',
                price: 310000,
                status: 'completed',
                paymentStatus: 'completed'
            },
            {
                id: 'BK003',
                service: 'Giặt sofa',
                date: '08/03/2026 - 09:00',
                location: 'Quận 1, TP.HCM',
                price: 360000,
                status: 'completed',
                paymentStatus: 'completed'
            }
        ];
        // Lưu dữ liệu mẫu vào localStorage
        localStorage.setItem('userBookings', JSON.stringify(userBookings));
    }
    
    if (!userPayments || userPayments.length === 0) {
        userPayments = [
            {
                id: 'PAY001',
                service: 'Sửa máy lạnh',
                bookingId: 'BK002',
                date: '10/03/2026',
                amount: 310000,
                status: 'completed'
            },
            {
                id: 'PAY002',
                service: 'Giặt sofa',
                bookingId: 'BK003',
                date: '08/03/2026',
                amount: 360000,
                status: 'completed'
            }
        ];
        localStorage.setItem('userPayments', JSON.stringify(userPayments));
    }
    
    // Sample saved services
    savedServices = [
        {
            id: 1,
            name: 'Dọn dẹp cuối tuần',
            desc: 'Dọn dẹp toàn bộ nhà cửa vào cuối tuần',
            price: 300000,
            notes: 'Ưu tiên sáng chủ nhật'
        },
        {
            id: 2,
            name: 'Bảo trì máy lạnh',
            desc: 'Vệ sinh và bảo dưỡng máy lạnh định kỳ',
            price: 250000,
            notes: '2 máy lạnh'
        }
    ];
    
    // Sample activities
    userActivities = [
        {
            date: 'Hôm nay',
            title: 'Đặt dịch vụ sửa máy lạnh',
            desc: 'Đơn hàng #BK214 - Chờ xác nhận'
        },
        {
            date: 'Hôm qua',
            title: 'Thanh toán đơn hàng #BK002',
            desc: '310.000đ - Thành công'
        }
    ];
    
    // Update stats
    updateStats();
}

// ========== UPDATE STATS ==========
function updateStats() {
    const totalBookings = document.getElementById('totalBookings');
    const monthlyBookings = document.getElementById('monthlyBookings');
    const completedBookings = document.getElementById('completedBookings');
    const completionRate = document.getElementById('completionRate');
    const loyaltyPoints = document.getElementById('loyaltyPoints');
    const membershipLevel = document.getElementById('membershipLevel');
    const totalSpent = document.getElementById('totalSpent');
    const yearlySpent = document.getElementById('yearlySpent');
    
    if (totalBookings) totalBookings.textContent = userBookings ? userBookings.length : 0;
    
    // Tính số đơn trong tháng hiện tại
    if (monthlyBookings) {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        const monthlyCount = userBookings ? userBookings.filter(b => {
            try {
                // Parse date từ định dạng "12/03/2026 - 08:00"
                if (b.date) {
                    const dateParts = b.date.split(' - ')[0].split('/');
                    if (dateParts.length === 3) {
                        const bookingDate = new Date(dateParts[2], dateParts[1] - 1, dateParts[0]);
                        return bookingDate.getMonth() === currentMonth && 
                               bookingDate.getFullYear() === currentYear;
                    }
                }
                return false;
            } catch (e) {
                return false;
            }
        }).length : 0;
        
        monthlyBookings.textContent = `Tháng này: ${monthlyCount}`;
    }
    
    const completed = userBookings ? userBookings.filter(b => b.status === 'completed').length : 0;
    if (completedBookings) completedBookings.textContent = completed;
    
    if (completionRate) {
        const total = userBookings ? userBookings.length : 0;
        const rate = total > 0 ? Math.round(completed / total * 100) : 0;
        completionRate.textContent = `Tỉ lệ: ${rate}%`;
    }
    
    if (loyaltyPoints) loyaltyPoints.textContent = '450';
    if (membershipLevel) membershipLevel.textContent = 'Hạng Bạc';
    
    const totalSpentAmount = userPayments ? userPayments.reduce((sum, p) => sum + (p.amount || 0), 0) : 0;
    if (totalSpent) totalSpent.textContent = formatPrice(totalSpentAmount);
    if (yearlySpent) yearlySpent.textContent = 'Năm 2026';
}

// ========== UPDATE UI ==========
function updateUI() {
    loadBookings();
    loadPayments();
    loadSavedServices();
    loadActivities();
}

// Thêm vào hàm loadBookings trong user.js để hiển thị đúng trạng thái
// Thêm vào hàm loadBookings để kiểm tra
function loadBookings(filter = 'all') {
    console.log('Loading bookings with filter:', filter);
    
    const bookingsList = document.getElementById('bookingsList');
    if (!bookingsList) {
        console.error('bookingsList element not found');
        return;
    }
    
    // Luôn load dữ liệu mới nhất từ localStorage
    loadUserBookingsFromStorage();
    console.log('User bookings after load:', userBookings);
    
    let filteredBookings = userBookings || [];
    
    if (filter !== 'all') {
        filteredBookings = filteredBookings.filter(b => b.status === filter);
    }
    
    console.log('Filtered bookings:', filteredBookings);
    
    if (!filteredBookings || filteredBookings.length === 0) {
        bookingsList.innerHTML = '<div class="empty-state">Không có đơn đặt dịch vụ nào</div>';
        return;
    }
    
    // Tạo HTML với các sự kiện inline
    let html = '';
    filteredBookings.forEach(booking => {
        const bookingDate = booking.date || 'Chưa có ngày';
        const bookingLocation = booking.location || booking.address || 'Chưa có địa chỉ';
        const bookingPrice = booking.price || booking.total || 0;
        const progress = booking.progress || 0;
        
        // Xác định text hiển thị cho trạng thái
        let statusText = '';
        let statusClass = booking.status || 'pending';
        
        switch(booking.status) {
            case 'pending':
                statusText = 'Chờ xác nhận';
                break;
            case 'confirmed':
                statusText = 'Đã xác nhận';
                break;
            case 'in-progress':
                statusText = `Đang thực hiện (${progress}%)`;
                break;
            case 'completed':
                statusText = 'Hoàn thành';
                break;
            case 'cancelled':
                statusText = 'Đã hủy';
                break;
            default:
                statusText = 'Chờ xác nhận';
        }
        
        html += `
        <div class="booking-card ${booking.status || 'pending'}">
            <div class="booking-header">
                <h3>🔧 ${booking.service || 'Dịch vụ'}</h3>
                <span class="booking-id">#${booking.id}</span>
            </div>
            <div class="booking-body">
                <div class="booking-info">
                    <p><i>📅</i> ${bookingDate}</p>
                    <p><i>📍</i> ${bookingLocation}</p>
                </div>
                <div class="booking-info">
                    <p><i>💰</i> ${formatPrice(bookingPrice)}</p>
                    <p><i>📊</i> <span class="badge ${statusClass}">${statusText}</span></p>
                    <p><i>💳</i> <span class="badge ${booking.paymentStatus || 'pending'}">${getPaymentStatusText(booking.paymentStatus || 'pending')}</span></p>
                </div>
            </div>
            
            ${booking.status === 'in-progress' ? `
                <div class="progress-section" style="margin: 10px 0; padding: 0 15px;">
                    <div class="progress-label">
                        <span>Tiến độ</span>
                        <span>${progress}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                </div>
            ` : ''}
            
            ${booking.staffName ? `
                <div style="padding: 0 15px 10px; color: #666;">
                    <i>👨‍🔧</i> Nhân viên: ${booking.staffName}
                </div>
            ` : ''}
            
            <div class="booking-footer">
                <button class="btn-view" onclick="viewBookingDetail('${booking.id}')"><i>👁️</i> Xem chi tiết</button>
        `;
        
        // Nút thanh toán (nếu chưa thanh toán)
        if (booking.paymentStatus === 'pending' && booking.status !== 'cancelled') {
            html += `<button class="btn-pay" onclick="payBooking('${booking.id}')"><i>💳</i> Thanh toán</button>`;
        }
        
        // Nút hủy đơn (nếu đang ở trạng thái pending)
        if (booking.status === 'pending') {
            html += `<button class="btn-cancel" onclick="cancelBooking('${booking.id}')"><i>❌</i> Hủy đơn</button>`;
            console.log('Added cancel button for booking:', booking.id); // Debug
        }
        
        // Nút đánh giá (nếu hoàn thành và đã thanh toán)
        if (booking.status === 'completed' && booking.paymentStatus === 'completed' && !booking.reviewed) {
            html += `<button class="btn-review" onclick="reviewBooking('${booking.id}')"><i>⭐</i> Đánh giá</button>`;
        }
        
        html += `
            </div>
        </div>
        `;
    });
    
    bookingsList.innerHTML = html;
    console.log('Bookings HTML rendered');
}

// Cập nhật hàm getStatusText
function getStatusText(status) {
    const statusMap = {
        'pending': 'Chờ xác nhận',
        'confirmed': 'Đã xác nhận',
        'in-progress': 'Đang thực hiện',
        'completed': 'Hoàn thành',
        'cancelled': 'Đã hủy'
    };
    return statusMap[status] || status;
}

// Cập nhật hàm getTimelineSteps
function getTimelineSteps(status, paymentStatus) {
    const steps = [
        { name: 'Đặt dịch vụ', key: 'created', completed: true },
        { name: 'Chờ xác nhận', key: 'pending', completed: status !== 'pending' },
        { name: 'Đã xác nhận', key: 'confirmed', completed: ['confirmed', 'in-progress', 'completed'].includes(status) },
        { name: 'Đang thực hiện', key: 'in-progress', completed: ['in-progress', 'completed'].includes(status) },
        { name: 'Hoàn thành', key: 'completed', completed: status === 'completed' }
    ];
    
    let html = '';
    steps.forEach((step, index) => {
        const isCompleted = step.completed;
        const isActive = !isCompleted && index > 0 && steps[index - 1].completed;
        
        let dotClass = 'pending';
        if (isCompleted) dotClass = 'completed';
        else if (isActive) dotClass = 'active';
        
        html += `
            <div class="timeline-step">
                <div class="timeline-dot ${dotClass}">${isCompleted ? '✓' : ''}</div>
                <div class="timeline-content">
                    <p>${step.name}</p>
                    <small>${isCompleted ? 'Hoàn tất' : (isActive ? 'Đang xử lý' : 'Chờ')}</small>
                </div>
            </div>
        `;
    });
    
    // Thêm bước thanh toán
    const paymentCompleted = paymentStatus === 'completed';
    html += `
        <div class="timeline-step">
            <div class="timeline-dot ${paymentCompleted ? 'completed' : 'pending'}">${paymentCompleted ? '✓' : ''}</div>
            <div class="timeline-content">
                <p>Thanh toán</p>
                <small>${paymentCompleted ? 'Đã thanh toán' : 'Chưa thanh toán'}</small>
            </div>
        </div>
    `;
    
    return html;
}

// ========== LOAD PAYMENTS ==========
function loadPayments() {
    const paymentsList = document.getElementById('paymentsList');
    if (!paymentsList) return;
    
    // Load payments từ localStorage
    const storedPayments = localStorage.getItem('userPayments');
    if (storedPayments) {
        try {
            userPayments = JSON.parse(storedPayments);
        } catch (e) {
            console.error('Error parsing payments:', e);
            userPayments = [];
        }
    }
    
    if (!userPayments || userPayments.length === 0) {
        paymentsList.innerHTML = '<div class="empty-state">Không có lịch sử thanh toán</div>';
        return;
    }
    
    paymentsList.innerHTML = userPayments.map(payment => `
        <div class="payment-card">
            <div class="payment-icon">💳</div>
            <div class="payment-details">
                <h3>${payment.service || 'Dịch vụ'}</h3>
                <p>Mã đơn: #${payment.bookingId || payment.id} | Ngày: ${payment.date || 'Chưa có ngày'}</p>
            </div>
            <div class="payment-amount">${formatPrice(payment.amount || 0)}</div>
            <div class="payment-status ${payment.status || 'pending'}">${getPaymentStatusText(payment.status || 'pending')}</div>
        </div>
    `).join('');
}

// ========== LOAD SAVED SERVICES ==========
function loadSavedServices() {
    const savedList = document.getElementById('savedServicesList');
    if (!savedList) return;
    
    if (savedServices.length === 0) {
        savedList.innerHTML = '<div class="empty-state">Chưa có dịch vụ nào được lưu</div>';
        return;
    }
    
    savedList.innerHTML = savedServices.map(service => `
        <div class="saved-card">
            <h3>${service.name}</h3>
            <p class="saved-desc">${service.desc}</p>
            <div class="saved-price">${formatPrice(service.price)}</div>
            <div class="saved-notes">📝 ${service.notes}</div>
            <div class="saved-actions">
                <button class="btn-use" onclick="useSavedService(${service.id})"><i>📝</i> Sử dụng</button>
                <button class="btn-delete" onclick="deleteSavedService(${service.id})"><i>🗑️</i> Xóa</button>
            </div>
        </div>
    `).join('');
}

// ========== LOAD ACTIVITIES ==========
function loadActivities() {
    const timeline = document.getElementById('activityTimeline');
    if (!timeline) return;
    
    if (userActivities.length === 0) {
        timeline.innerHTML = '<div class="empty-state">Không có hoạt động gần đây</div>';
        return;
    }
    
    timeline.innerHTML = userActivities.map(activity => `
        <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-content">
                <span class="timeline-date">${activity.date}</span>
                <h4>${activity.title}</h4>
                <p>${activity.desc}</p>
            </div>
        </div>
    `).join('');
}

// ========== SECTION FUNCTIONS ==========
function showSection(section) {
    document.querySelectorAll('.content-section').forEach(s => {
        s.classList.remove('active');
    });
    
    const sectionElement = document.getElementById(section + '-section');
    if (sectionElement) {
        sectionElement.classList.add('active');
        
        // Refresh dữ liệu khi chuyển section
        if (section === 'bookings') {
            loadBookings();
        } else if (section === 'payments') {
            loadPayments();
        } else if (section === 'saved') {
            loadSavedServices();
        } else if (section === 'profile') {
            loadUserData();
            loadActivities();
        }
    }
    
    // Update active button
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Find and activate the correct button
    const activeBtn = Array.from(document.querySelectorAll('.action-btn')).find(btn => 
        btn.getAttribute('onclick')?.includes(section)
    );
    if (activeBtn) activeBtn.classList.add('active');
}

// ========== BOOKING FUNCTIONS ==========
function filterBookings(filter) {
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }
    loadBookings(filter);
}

// ========== VIEW BOOKING DETAIL ==========
function viewBookingDetail(bookingId) {
    // Tìm booking trong danh sách
    const booking = userBookings.find(b => b.id === bookingId);
    if (!booking) {
        showNotification('Không tìm thấy đơn hàng!', 'error');
        return;
    }
    
    const modal = document.getElementById('bookingDetailModal');
    const content = document.getElementById('bookingDetailContent');
    const payBtn = document.getElementById('detailPayBtn');
    const reviewBtn = document.getElementById('detailReviewBtn');
    
    if (!modal || !content) return;
    
    // Format ngày tháng
    const bookingDate = booking.date || 'Chưa có ngày';
    const bookingTime = booking.time || '';
    const fullDateTime = bookingTime ? `${bookingDate} - ${bookingTime}` : bookingDate;
    
    // Lấy thông tin nhân viên (nếu có)
    const staffInfo = booking.staffName ? `
        <div class="detail-info-item">
            <span class="detail-info-label">Nhân viên phụ trách</span>
            <span class="detail-info-value small">${booking.staffName}</span>
        </div>
    ` : '';
    
    // Lấy danh sách dịch vụ phát sinh
    let additionalServicesHtml = '';
    if (booking.additionalServices && booking.additionalServices.length > 0) {
        additionalServicesHtml = booking.additionalServices.map(s => `
            <div class="detail-service-item">
                <span class="detail-service-name">${s.service} (x${s.quantity})</span>
                <span class="detail-service-price">${formatPrice(s.price)}</span>
            </div>
        `).join('');
    }
    
    // Ghi chú
    const notesHtml = booking.notes ? `
        <div class="detail-notes">
            <i>📝</i> Ghi chú: ${booking.notes}
        </div>
    ` : '';
    
    // Timeline trạng thái
    const timelineSteps = getTimelineSteps(booking.status, booking.paymentStatus);
    
    // Tổng tiền
    const totalAmount = booking.total || booking.price || 0;
    
    content.innerHTML = `
        <div class="detail-header">
            <h3>#${booking.id}</h3>
            <span class="detail-badge ${booking.status}">${getStatusText(booking.status)}</span>
        </div>
        
        <div class="detail-info-grid">
            <div class="detail-info-item">
                <span class="detail-info-label">Dịch vụ chính</span>
                <span class="detail-info-value">${booking.service || 'Chưa xác định'}</span>
            </div>
            <div class="detail-info-item">
                <span class="detail-info-label">Ngày giờ</span>
                <span class="detail-info-value small">${fullDateTime}</span>
            </div>
            <div class="detail-info-item">
                <span class="detail-info-label">Địa chỉ</span>
                <span class="detail-info-value small">${booking.location || booking.address || 'Chưa có'}</span>
            </div>
            <div class="detail-info-item">
                <span class="detail-info-label">Số điện thoại</span>
                <span class="detail-info-value small">${booking.phone || 'Chưa có'}</span>
            </div>
            <div class="detail-info-item">
                <span class="detail-info-label">Số nhân viên</span>
                <span class="detail-info-value">${booking.staffCount || 1} người</span>
            </div>
            <div class="detail-info-item">
                <span class="detail-info-label">Thanh toán</span>
                <span class="detail-info-value small">${getPaymentStatusText(booking.paymentStatus)}</span>
            </div>
            ${staffInfo}
        </div>
        
        <div class="detail-services">
            <h4><i>🔧</i> Chi tiết dịch vụ</h4>
            <div class="detail-service-item">
                <span class="detail-service-name">${booking.service || 'Dịch vụ chính'}</span>
                <span class="detail-service-price">${formatPrice(booking.price || 0)}</span>
            </div>
            ${additionalServicesHtml}
        </div>
        
        <div class="detail-total">
            <span>Tổng thanh toán:</span>
            <span>${formatPrice(totalAmount)}</span>
        </div>
        
        ${notesHtml}
        
        <div class="detail-timeline">
            <h4><i>📊</i> Trạng thái đơn hàng</h4>
            ${timelineSteps}
        </div>
    `;
    
    // Hiển thị nút phù hợp với trạng thái
    if (payBtn) {
        payBtn.style.display = booking.paymentStatus === 'pending' ? 'block' : 'none';
        payBtn.setAttribute('onclick', `payBooking('${booking.id}')`);
    }
    
    if (reviewBtn) {
        reviewBtn.style.display = (booking.status === 'completed' && booking.paymentStatus === 'completed') ? 'block' : 'none';
        reviewBtn.setAttribute('onclick', `reviewBooking('${booking.id}')`);
    }
    
    // Mở modal
    modal.classList.add('active');
}

// Hàm phụ để lấy text trạng thái
function getStatusText(status) {
    const statusMap = {
        'pending': 'Chờ xác nhận',
        'confirmed': 'Đã xác nhận',
        'in-progress': 'Đang thực hiện',
        'completed': 'Hoàn thành',
        'cancelled': 'Đã hủy'
    };
    return statusMap[status] || status;
}

// Hàm tạo timeline
function getTimelineSteps(status, paymentStatus) {
    const steps = [
        { name: 'Đặt dịch vụ', key: 'created', completed: true },
        { name: 'Chờ xác nhận', key: 'pending', completed: status !== 'pending' },
        { name: 'Đã xác nhận', key: 'confirmed', completed: ['confirmed', 'in-progress', 'completed'].includes(status) },
        { name: 'Đang thực hiện', key: 'in-progress', completed: ['in-progress', 'completed'].includes(status) },
        { name: 'Hoàn thành', key: 'completed', completed: status === 'completed' }
    ];
    
    let html = '';
    steps.forEach((step, index) => {
        const isCompleted = step.completed;
        const isActive = !isCompleted && index > 0 && steps[index - 1].completed;
        
        let dotClass = 'pending';
        if (isCompleted) dotClass = 'completed';
        else if (isActive) dotClass = 'active';
        
        html += `
            <div class="timeline-step">
                <div class="timeline-dot ${dotClass}">${isCompleted ? '✓' : ''}</div>
                <div class="timeline-content">
                    <p>${step.name}</p>
                    <small>${isCompleted ? 'Hoàn tất' : (isActive ? 'Đang xử lý' : 'Chờ')}</small>
                </div>
            </div>
        `;
    });
    
    // Thêm bước thanh toán
    const paymentCompleted = paymentStatus === 'completed';
    html += `
        <div class="timeline-step">
            <div class="timeline-dot ${paymentCompleted ? 'completed' : 'pending'}">${paymentCompleted ? '✓' : ''}</div>
            <div class="timeline-content">
                <p>Thanh toán</p>
                <small>${paymentCompleted ? 'Đã thanh toán' : 'Chưa thanh toán'}</small>
            </div>
        </div>
    `;
    
    return html;
}

// Hàm thanh toán từ modal chi tiết
function payFromDetail() {
    const payBtn = document.getElementById('detailPayBtn');
    if (payBtn) {
        const bookingId = payBtn.getAttribute('onclick').match(/'([^']+)'/)[1];
        payBooking(bookingId);
    }
}

// Hàm đánh giá từ modal chi tiết
function reviewFromDetail() {
    const reviewBtn = document.getElementById('detailReviewBtn');
    if (reviewBtn) {
        const bookingId = reviewBtn.getAttribute('onclick').match(/'([^']+)'/)[1];
        reviewBooking(bookingId);
    }
}

function payBooking(bookingId) {
    showConfirm('Xác nhận thanh toán đơn #' + bookingId + '?', function() {
        const storedBookings = localStorage.getItem('userBookings');
        if (storedBookings) {
            const bookings = JSON.parse(storedBookings);
            const bookingIndex = bookings.findIndex(b => b.id === bookingId);
            if (bookingIndex !== -1) {
                // Cập nhật trạng thái thanh toán
                bookings[bookingIndex].paymentStatus = 'completed';
                localStorage.setItem('userBookings', JSON.stringify(bookings));
                
                // Tạo payment record
                const payment = {
                    id: 'PAY' + Date.now(),
                    bookingId: bookingId,
                    service: bookings[bookingIndex].service,
                    date: new Date().toLocaleDateString('vi-VN'),
                    amount: bookings[bookingIndex].price || bookings[bookingIndex].total,
                    status: 'completed',
                    method: 'cash' // Mặc định là tiền mặt khi thanh toán sau
                };
                
                const storedPayments = localStorage.getItem('userPayments') || '[]';
                const payments = JSON.parse(storedPayments);
                payments.push(payment);
                localStorage.setItem('userPayments', JSON.stringify(payments));
                
                // Cập nhật biến toàn cục
                userBookings = bookings;
                userPayments = payments;
                
                // Load lại dữ liệu
                loadBookings();
                loadPayments();
                
                // Đóng modal chi tiết nếu đang mở
                closeModal('bookingDetailModal');
                
                // Hiển thị thông báo thành công
                showNotification('✅ Thanh toán đơn #' + bookingId + ' thành công!', 'success');
            }
        }
    });
}

// SỬA LẠI HÀM cancelBooking
function cancelBooking(bookingId) {
    console.log('=== CANCEL BOOKING START ===');
    console.log('Booking ID to cancel:', bookingId);
    console.log('Current userBookings:', userBookings);
    
    // Kiểm tra bookingId
    if (!bookingId) {
        console.error('Booking ID is empty or undefined');
        showNotification('Không tìm thấy mã đơn hàng!', 'error');
        return;
    }
    
    // Tìm booking trong danh sách
    const booking = userBookings.find(b => b.id === bookingId);
    console.log('Found booking:', booking);
    
    if (!booking) {
        console.error('Booking not found with ID:', bookingId);
        showNotification('Không tìm thấy đơn hàng!', 'error');
        return;
    }
    
    // Kiểm tra trạng thái booking
    if (booking.status !== 'pending') {
        console.log('Booking status:', booking.status);
        showNotification('Chỉ có thể hủy đơn ở trạng thái chờ xác nhận!', 'error');
        return;
    }
    
    // Hiển thị modal xác nhận
    showConfirm(
        `Bạn có chắc chắn muốn hủy đơn #${bookingId}?`, 
        function() {
            console.log('Confirm callback executed for:', bookingId);
            
            try {
                // Lấy bookings từ localStorage
                const storedBookings = localStorage.getItem('userBookings');
                console.log('Stored bookings from localStorage:', storedBookings);
                
                if (!storedBookings) {
                    console.error('No bookings in localStorage');
                    showNotification('Không có dữ liệu đơn hàng!', 'error');
                    return;
                }
                
                // Parse bookings
                let bookings = JSON.parse(storedBookings);
                console.log('Parsed bookings:', bookings);
                
                // Tìm index của booking cần hủy
                const bookingIndex = bookings.findIndex(b => b.id === bookingId);
                console.log('Booking index:', bookingIndex);
                
                if (bookingIndex === -1) {
                    console.error('Booking not found in localStorage with ID:', bookingId);
                    showNotification('Không tìm thấy đơn hàng trong dữ liệu!', 'error');
                    return;
                }
                
                // Kiểm tra trạng thái hiện tại
                console.log('Current booking status:', bookings[bookingIndex].status);
                
                // Cập nhật trạng thái thành cancelled
                bookings[bookingIndex].status = 'cancelled';
                bookings[bookingIndex].cancelledAt = new Date().toISOString();
                bookings[bookingIndex].cancelledReason = 'Khách hàng hủy';
                
                console.log('Updated booking:', bookings[bookingIndex]);
                
                // Lưu lại vào localStorage
                localStorage.setItem('userBookings', JSON.stringify(bookings));
                console.log('Saved updated bookings to localStorage');
                
                // Cập nhật biến toàn cục
                userBookings = bookings;
                console.log('Updated userBookings global variable:', userBookings);
                
                // Load lại danh sách bookings trong UI
                console.log('Reloading bookings list...');
                loadBookings();
                
                // Đóng modal chi tiết nếu đang mở
                closeModal('bookingDetailModal');
                console.log('Closed booking detail modal');
                
                // Hiển thị thông báo thành công
                showNotification(`✅ Hủy đơn #${bookingId} thành công!`, 'success');
                
                // Refresh stats
                updateStats();
                
                console.log('=== CANCEL BOOKING SUCCESS ===');
                
            } catch (error) {
                console.error('=== ERROR IN CANCEL BOOKING ===');
                console.error('Error:', error);
                console.error('Error stack:', error.stack);
                showNotification('Có lỗi xảy ra khi hủy đơn: ' + error.message, 'error');
            }
        }
    );
}

// ========== REVIEW FUNCTIONS ==========
function reviewBooking(bookingId) {
    console.log('Review booking:', bookingId);
    
    // Load reviews mới nhất
    loadReviewsFromStorage();
    
    // Kiểm tra xem đã đánh giá chưa
    const existingReview = userReviews.find(r => r.bookingId === bookingId);
    
    if (existingReview) {
        console.log('Existing review found:', existingReview);
        showNotification('Bạn đã đánh giá đơn hàng này rồi!', 'info');
        return;
    }
    
    // Mở modal đánh giá
    openReviewModal(bookingId);
}

function openReviewModal(bookingId) {
    const booking = userBookings.find(b => b.id === bookingId);
    if (!booking) return;
    
    // Tạo modal đánh giá nếu chưa có
    let reviewModal = document.getElementById('reviewModal');
    if (!reviewModal) {
        reviewModal = document.createElement('div');
        reviewModal.id = 'reviewModal';
        reviewModal.className = 'modal';
        reviewModal.innerHTML = `
            <div class="modal-content">
                <span class="close-modal" onclick="closeModal('reviewModal')">&times;</span>
                <h2><i>⭐</i> Đánh giá dịch vụ</h2>
                <div id="reviewContent"></div>
            </div>
        `;
        document.body.appendChild(reviewModal);
    }
    
    const content = document.getElementById('reviewContent');
    content.innerHTML = `
        <div style="text-align: center; margin-bottom: 20px;">
            <h3>${booking.service}</h3>
            <p>Mã đơn: #${booking.id}</p>
        </div>
        
        <div class="form-group">
            <label>Chất lượng dịch vụ</label>
            <div style="display: flex; gap: 10px; justify-content: center; font-size: 2rem;">
                ${[1,2,3,4,5].map(i => `<span style="cursor: pointer;" onclick="setRating(${i})" id="star-${i}">☆</span>`).join('')}
            </div>
            <input type="hidden" id="reviewRating" value="0">
        </div>
        
        <div class="form-group">
            <label>Nhận xét</label>
            <textarea id="reviewComment" rows="4" placeholder="Chia sẻ trải nghiệm của bạn..."></textarea>
        </div>
        
        <div class="form-group">
            <label>Hình ảnh (tùy chọn)</label>
            <input type="file" id="reviewImage" accept="image/*" multiple>
        </div>
        
        <div class="confirm-actions">
            <button class="btn-cancel" onclick="closeModal('reviewModal')">Hủy</button>
            <button class="btn-confirm" onclick="submitReview('${bookingId}')">Gửi đánh giá</button>
        </div>
    `;
    
    reviewModal.classList.add('active');
}

function setRating(rating) {
    console.log('Setting rating:', rating);
    
    const ratingInput = document.getElementById('reviewRating');
    if (ratingInput) {
        ratingInput.value = rating;
    }
    
    // Cập nhật hiển thị sao
    for (let i = 1; i <= 5; i++) {
        const star = document.getElementById(`star-${i}`);
        if (star) {
            star.innerHTML = i <= rating ? '⭐' : '☆';
        }
    }
    
    // Cập nhật text
    const ratingText = document.getElementById('ratingText');
    if (ratingText) {
        const texts = ['Rất tệ', 'Tệ', 'Bình thường', 'Tốt', 'Tuyệt vời'];
        ratingText.innerHTML = texts[rating-1];
        ratingText.style.color = '#667eea';
    }
}

// SỬA LẠI HÀM submitReview
function submitReview(bookingId) {
    console.log('=== SUBMIT REVIEW START ===');
    console.log('Booking ID:', bookingId);
    
    try {
        // Lấy giá trị từ form
        const ratingElement = document.getElementById('reviewRating');
        const commentElement = document.getElementById('reviewComment');
        const fileInput = document.getElementById('reviewImage');
        
        console.log('Rating element:', ratingElement);
        console.log('Comment element:', commentElement);
        console.log('File input:', fileInput);
        
        if (!ratingElement) {
            console.error('Không tìm thấy element reviewRating');
            showNotification('Lỗi: Không tìm thấy form đánh giá', 'error');
            return;
        }
        
        const rating = ratingElement.value;
        const comment = commentElement ? commentElement.value : '';
        
        console.log('Rating value:', rating);
        console.log('Comment value:', comment);
        
        // Validation
        if (rating === '0' || !rating) {
            showNotification('Vui lòng chọn số sao!', 'error');
            return;
        }
        
        if (!comment || !comment.trim()) {
            showNotification('Vui lòng nhập nhận xét!', 'error');
            return;
        }
        
        if (comment.length > 500) {
            showNotification('Nhận xét không được vượt quá 500 ký tự!', 'error');
            return;
        }
        
        // Tìm booking
        console.log('User bookings:', userBookings);
        const booking = userBookings.find(b => b.id === bookingId);
        
        if (!booking) {
            console.error('Không tìm thấy booking:', bookingId);
            showNotification('Không tìm thấy đơn hàng!', 'error');
            return;
        }
        
        console.log('Found booking:', booking);
        
        // Xử lý ảnh (nếu có)
        const images = [];
        
        if (fileInput && fileInput.files && fileInput.files.length > 0) {
            console.log('Found', fileInput.files.length, 'files');
            
            // Vì FileReader là bất đồng bộ, chúng ta sẽ xử lý sau
            // Ở đây tạm thời bỏ qua ảnh để đảm bảo gửi được
            console.log('Images will be processed later');
        }
        
        // Tạo review object
        const review = {
            id: 'REV' + Date.now(),
            bookingId: bookingId,
            service: booking.service || 'Dịch vụ',
            rating: parseInt(rating),
            comment: comment.trim(),
            date: new Date().toLocaleDateString('vi-VN'),
            time: new Date().toLocaleTimeString('vi-VN'),
            images: [],
            staffName: booking.staffName || '',
            location: booking.location || booking.address || ''
        };
        
        console.log('Review object created:', review);
        
        // Lưu vào localStorage
        // Load reviews hiện có
        let existingReviews = [];
        const storedReviews = localStorage.getItem('userReviews');
        
        if (storedReviews) {
            try {
                existingReviews = JSON.parse(storedReviews);
                console.log('Existing reviews:', existingReviews);
            } catch (e) {
                console.error('Error parsing existing reviews:', e);
                existingReviews = [];
            }
        }
        
        // Thêm review mới
        existingReviews.push(review);
        
        // Lưu lại
        localStorage.setItem('userReviews', JSON.stringify(existingReviews));
        console.log('Saved to localStorage. Total reviews:', existingReviews.length);
        
        // Cập nhật biến toàn cục
        userReviews = existingReviews;
        
        // Cập nhật booking để đánh dấu đã đánh giá
        const bookingIndex = userBookings.findIndex(b => b.id === bookingId);
        if (bookingIndex !== -1) {
            userBookings[bookingIndex].reviewed = true;
            userBookings[bookingIndex].reviewId = review.id;
            localStorage.setItem('userBookings', JSON.stringify(userBookings));
            console.log('Updated booking:', userBookings[bookingIndex]);
        }
        
        // Đóng modal
        const modal = document.getElementById('reviewModal');
        if (modal) {
            modal.classList.remove('active');
            console.log('Closed review modal');
        }
        
        // Hiển thị thông báo thành công
        showNotification('✅ Cảm ơn bạn đã đánh giá!', 'success');
        
        // Refresh dữ liệu
        if (document.querySelector('.content-section.active')?.id === 'profile-section') {
            loadActivities();
        }
        
        // Reload bookings để cập nhật nút đánh giá
        loadBookings();
        
        console.log('=== SUBMIT REVIEW SUCCESS ===');
        
    } catch (error) {
        console.error('=== ERROR IN SUBMIT REVIEW ===');
        console.error('Error:', error);
        console.error('Error stack:', error.stack);
        showNotification('Có lỗi xảy ra: ' + error.message, 'error');
    }
}

// ========== SAVED SERVICES FUNCTIONS ==========
function openSaveServiceModal() {
    const modal = document.getElementById('saveServiceModal');
    if (modal) modal.classList.add('active');
}

function saveNewService(event) {
    event.preventDefault();
    
    const serviceName = document.getElementById('serviceName');
    const serviceDesc = document.getElementById('serviceDesc');
    const servicePrice = document.getElementById('servicePrice');
    const serviceNotes = document.getElementById('serviceNotes');
    
    if (!serviceName || !serviceDesc || !servicePrice) return;
    
    const newService = {
        id: savedServices.length + 1,
        name: serviceName.value,
        desc: serviceDesc.value,
        price: parseInt(servicePrice.value),
        notes: serviceNotes ? serviceNotes.value : ''
    };
    
    savedServices.push(newService);
    loadSavedServices();
    closeModal('saveServiceModal');
    showNotification('Đã lưu dịch vụ mới!', 'success');
    
    // Reset form
    serviceName.value = '';
    serviceDesc.value = '';
    servicePrice.value = '';
    if (serviceNotes) serviceNotes.value = '';
}

function useSavedService(serviceId) {
    const service = savedServices.find(s => s.id === serviceId);
    if (service) {
        showNotification('Sử dụng dịch vụ: ' + service.name);
        // Có thể chuyển đến trang booking với thông tin đã điền sẵn
        sessionStorage.setItem('selectedService', JSON.stringify({
            name: service.name,
            price: service.price
        }));
        window.location.href = 'booking.html';
    }
}

function deleteSavedService(serviceId) {
    showConfirm('Xóa dịch vụ đã lưu?', function() {
        savedServices = savedServices.filter(s => s.id !== serviceId);
        loadSavedServices();
        showNotification('Đã xóa dịch vụ', 'success');
    });
}

// ========== PROFILE FUNCTIONS ==========
function openEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    if (!modal || !currentUser) return;
    
    const editName = document.getElementById('editName');
    const editEmail = document.getElementById('editEmail');
    const editPhone = document.getElementById('editPhone');
    const editDob = document.getElementById('editDob');
    const editAddress = document.getElementById('editAddress');
    const editGender = document.getElementById('editGender');
    
    if (editName) editName.value = currentUser.name || '';
    if (editEmail) editEmail.value = currentUser.email || '';
    if (editPhone) editPhone.value = currentUser.phone || '';
    if (editDob) editDob.value = currentUser.dob || '';
    if (editAddress) editAddress.value = currentUser.address || '';
    if (editGender) editGender.value = currentUser.gender || 'Nam';
    
    modal.classList.add('active');
}

function saveProfileChanges(event) {
    event.preventDefault();
    
    const editName = document.getElementById('editName');
    const editEmail = document.getElementById('editEmail');
    const editPhone = document.getElementById('editPhone');
    const editDob = document.getElementById('editDob');
    const editAddress = document.getElementById('editAddress');
    const editGender = document.getElementById('editGender');
    
    if (!currentUser) return;
    
    currentUser.name = editName ? editName.value : currentUser.name;
    currentUser.email = editEmail ? editEmail.value : currentUser.email;
    currentUser.phone = editPhone ? editPhone.value : currentUser.phone;
    currentUser.dob = editDob ? editDob.value : currentUser.dob;
    currentUser.address = editAddress ? editAddress.value : currentUser.address;
    currentUser.gender = editGender ? editGender.value : currentUser.gender;
    
    // Update localStorage
    localStorage.setItem('userData', JSON.stringify(currentUser));
    localStorage.setItem('userName', currentUser.name);
    
    // Update UI
    loadUserData();
    
    closeModal('editProfileModal');
    showNotification('Cập nhật thông tin thành công!', 'success');
}

function openChangePasswordModal() {
    const modal = document.getElementById('changePasswordModal');
    if (modal) modal.classList.add('active');
}

function changePassword(event) {
    event.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword');
    const newPassword = document.getElementById('newPassword');
    const confirmPassword = document.getElementById('confirmNewPassword');
    
    if (!currentPassword || !newPassword || !confirmPassword) return;
    
    if (currentPassword.value !== currentUser.password) {
        showNotification('Mật khẩu hiện tại không đúng!', 'error');
        return;
    }
    
    if (newPassword.value.length < 6) {
        showNotification('Mật khẩu mới phải có ít nhất 6 ký tự!', 'error');
        return;
    }
    
    if (newPassword.value !== confirmPassword.value) {
        showNotification('Mật khẩu xác nhận không khớp!', 'error');
        return;
    }
    
    currentUser.password = newPassword.value;
    localStorage.setItem('userData', JSON.stringify(currentUser));
    
    closeModal('changePasswordModal');
    showNotification('Đổi mật khẩu thành công!', 'success');
    
    // Reset form
    currentPassword.value = '';
    newPassword.value = '';
    confirmPassword.value = '';
}

function changeAvatar() {
    showNotification('Chức năng đang được phát triển', 'info');
}

// ========== NOTIFICATION FUNCTIONS ==========
function showNotificationModal() {
    const modal = document.getElementById('notificationModal');
    const list = document.getElementById('notificationList');
    
    if (!modal || !list) return;
    
    list.innerHTML = `
        <div class="notification-item">
            <div class="notification-icon">🔔</div>
            <div class="notification-content">
                <h4>Đơn hàng #BK214 đã được xác nhận</h4>
                <p>2 phút trước</p>
            </div>
        </div>
        <div class="notification-item">
            <div class="notification-icon">💳</div>
            <div class="notification-content">
                <h4>Thanh toán đơn hàng #BK002 thành công</h4>
                <p>1 ngày trước</p>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
}

// ========== USER MENU FUNCTIONS ==========
function toggleUserMenu() {
    const menu = document.getElementById('userMenuDropdown');
    if (menu) {
        menu.classList.toggle('show');
    }
}

// Close menu when clicking outside
document.addEventListener('click', function(event) {
    const menu = document.getElementById('userMenuDropdown');
    const profile = document.querySelector('.user-profile');
    
    if (menu && profile && !profile.contains(event.target) && menu.classList.contains('show')) {
        menu.classList.remove('show');
    }
});

// ========== NAVIGATION FUNCTIONS ==========
function goToHomePage() {
    window.location.href = 'index.html';
}

function logout() {
    showConfirm('Bạn có chắc chắn muốn đăng xuất?', function() {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userName');
        localStorage.removeItem('userData');
        
        window.location.href = 'index.html';
    });
}

// ========== MODAL FUNCTIONS ==========
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

// SỬA LẠI HÀM showConfirm
function showConfirm(message, callback) {
    console.log('showConfirm called with message:', message);
    
    const modal = document.getElementById('confirmModal');
    const confirmMessage = document.getElementById('confirmMessage');
    const confirmBtn = document.getElementById('confirmBtn');
    const cancelBtn = document.querySelector('#confirmModal .btn-cancel');
    
    if (!modal) {
        console.error('confirmModal not found in DOM');
        // Tạo modal nếu chưa có
        createConfirmModal();
        // Thử lại sau khi tạo
        setTimeout(() => showConfirm(message, callback), 100);
        return;
    }
    
    if (!confirmMessage || !confirmBtn || !cancelBtn) {
        console.error('Confirm modal elements not found');
        return;
    }
    
    // Xóa tất cả event listeners cũ bằng cách clone và thay thế nút
    const newConfirmBtn = confirmBtn.cloneNode(true);
    const newCancelBtn = cancelBtn.cloneNode(true);
    
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
    cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
    
    // Cập nhật message
    confirmMessage.textContent = message;
    
    // Thêm event listener cho nút xác nhận
    newConfirmBtn.onclick = function() {
        console.log('Confirm button clicked');
        modal.classList.remove('active');
        if (typeof callback === 'function') {
            console.log('Executing callback...');
            callback();
        } else {
            console.error('Callback is not a function:', callback);
        }
    };
    
    // Thêm event listener cho nút hủy
    newCancelBtn.onclick = function() {
        console.log('Cancel button clicked');
        modal.classList.remove('active');
    };
    
    // Đóng modal khi click outside
    modal.onclick = function(event) {
        if (event.target === modal) {
            console.log('Clicked outside modal');
            modal.classList.remove('active');
        }
    };
    
    // Hiển thị modal
    modal.classList.add('active');
    console.log('Confirm modal shown');
}

// Hàm tạo confirm modal nếu chưa có
function createConfirmModal() {
    console.log('Creating confirm modal');
    
    // Kiểm tra xem đã tồn tại chưa
    if (document.getElementById('confirmModal')) {
        return;
    }
    
    const modal = document.createElement('div');
    modal.id = 'confirmModal';
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 400px;">
            <span class="close-modal" onclick="closeModal('confirmModal')">&times;</span>
            <h2><i>❓</i> Xác nhận</h2>
            <p id="confirmMessage" style="text-align: center; margin: 20px 0; font-size: 1.1rem;">Bạn có chắc chắn muốn thực hiện thao tác này?</p>
            <div class="confirm-actions" style="display: flex; gap: 10px; justify-content: center;">
                <button class="btn-cancel" style="flex: 1; padding: 12px; background: #6c757d; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">Hủy</button>
                <button class="btn-confirm" id="confirmBtn" style="flex: 1; padding: 12px; background: #28a745; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">Xác nhận</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    console.log('Confirm modal created');
}

// ========== PASSWORD STRENGTH ==========
function checkPasswordStrength(password) {
    const bar = document.getElementById('password-strength-bar');
    if (!bar) return;
    
    bar.className = 'strength-bar';
    
    if (password.length === 0) {
        bar.style.width = '0';
        return;
    }
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]+/)) strength++;
    if (password.match(/[A-Z]+/)) strength++;
    if (password.match(/[0-9]+/)) strength++;
    if (password.match(/[^a-zA-Z0-9]+/)) strength++;
    
    if (strength <= 2) {
        bar.classList.add('weak');
    } else if (strength <= 3) {
        bar.classList.add('medium');
    } else {
        bar.classList.add('strong');
    }
}

// ========== NOTIFICATION FROM SCRIPT.JS ==========
function showNotification(message, type = 'success') {
    // Sử dụng hàm từ script.js nếu có, nếu không thì tự xử lý
    if (typeof window.showNotification === 'function') {
        window.showNotification(message, type);
    } else {
        alert(message);
    }
}

// ========== UTILITY FUNCTIONS ==========
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price);
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
}

function getPaymentStatusText(status) {
    const statusMap = {
        'pending': 'Chưa thanh toán',
        'completed': 'Đã thanh toán',
        'cancelled': 'Đã hủy'
    };
    return statusMap[status] || status;
}

// ========== REFRESH DATA ==========
function refreshUserData() {
    // Load lại dữ liệu từ localStorage
    loadUserBookingsFromStorage();
    
    // Cập nhật stats
    updateStats();
    
    // Load lại các section đang hiển thị
    const activeSection = document.querySelector('.content-section.active');
    if (activeSection) {
        if (activeSection.id === 'bookings-section') {
            loadBookings();
        } else if (activeSection.id === 'payments-section') {
            loadPayments();
        }
    }
}

// Gọi refresh khi trang được focus lại
window.addEventListener('focus', function() {
    refreshUserData();
});

// Thêm vào cuối file
function openForgotPasswordModal() {
    if (typeof window.openForgotPasswordModal === 'function') {
        window.openForgotPasswordModal();
    } else {
        // Nếu không có hàm từ script.js, tự xử lý
        window.location.href = 'index.html';
        setTimeout(() => {
            localStorage.setItem('openForgotPassword', 'true');
        }, 500);
    }
}


// Thêm hàm loadReviews từ localStorage
function loadReviewsFromStorage() {
    const storedReviews = localStorage.getItem('userReviews');
    if (storedReviews) {
        try {
            userReviews = JSON.parse(storedReviews);
            console.log('Loaded reviews from storage:', userReviews.length);
        } catch (e) {
            console.error('Error parsing reviews:', e);
            userReviews = [];
        }
    } else {
        userReviews = [];
    }
    return userReviews;
}

// Cập nhật hàm loadSampleData để load reviews
function loadSampleData() {
    // Load dữ liệu thật từ localStorage trước
    loadUserBookingsFromStorage();
    loadReviewsFromStorage(); // Thêm dòng này
     loadReviewsFromStorage();
    
    // Chỉ tạo dữ liệu mẫu nếu không có dữ liệu thật
    if (!userBookings || userBookings.length === 0) {
        userBookings = [
            {
                id: 'BK214',
                service: 'Sửa thiết bị gia dụng',
                date: '12/03/2026 - 08:00',
                location: 'Hà Nội',
                price: 260000,
                status: 'pending',
                paymentStatus: 'pending'
            },
            {
                id: 'BK002',
                service: 'Sửa máy lạnh',
                date: '10/03/2026 - 14:00',
                location: 'Quận 2, TP.HCM',
                price: 310000,
                status: 'completed',
                paymentStatus: 'completed'
            },
            {
                id: 'BK003',
                service: 'Giặt sofa',
                date: '08/03/2026 - 09:00',
                location: 'Quận 1, TP.HCM',
                price: 360000,
                status: 'completed',
                paymentStatus: 'completed'
            }
        ];
        // Lưu dữ liệu mẫu vào localStorage
        localStorage.setItem('userBookings', JSON.stringify(userBookings));
    }
    
    if (!userPayments || userPayments.length === 0) {
        userPayments = [
            {
                id: 'PAY001',
                service: 'Sửa máy lạnh',
                bookingId: 'BK002',
                date: '10/03/2026',
                amount: 310000,
                status: 'completed'
            },
            {
                id: 'PAY002',
                service: 'Giặt sofa',
                bookingId: 'BK003',
                date: '08/03/2026',
                amount: 360000,
                status: 'completed'
            }
        ];
        localStorage.setItem('userPayments', JSON.stringify(userPayments));
    }
    
    // Tạo dữ liệu mẫu cho reviews nếu chưa có
    if (!userReviews || userReviews.length === 0) {
        // Kiểm tra xem có booking completed nào chưa được đánh giá không
        const completedBookings = userBookings.filter(b => b.status === 'completed' && b.paymentStatus === 'completed');
        
        if (completedBookings.length > 0) {
            // Tạo review mẫu cho booking đầu tiên
            const sampleBooking = completedBookings[0];
            userReviews = [
                {
                    id: 'REV' + Date.now(),
                    bookingId: sampleBooking.id,
                    service: sampleBooking.service,
                    rating: 5,
                    comment: 'Dịch vụ rất tốt, nhân viên thân thiện và chuyên nghiệp. Sẽ tiếp tục sử dụng dịch vụ!',
                    date: new Date().toLocaleDateString('vi-VN'),
                    images: []
                }
            ];
            localStorage.setItem('userReviews', JSON.stringify(userReviews));
        }
    }
    
    // Sample saved services
    savedServices = [
        {
            id: 1,
            name: 'Dọn dẹp cuối tuần',
            desc: 'Dọn dẹp toàn bộ nhà cửa vào cuối tuần',
            price: 300000,
            notes: 'Ưu tiên sáng chủ nhật'
        },
        {
            id: 2,
            name: 'Bảo trì máy lạnh',
            desc: 'Vệ sinh và bảo dưỡng máy lạnh định kỳ',
            price: 250000,
            notes: '2 máy lạnh'
        }
    ];
    
    // Sample activities
    userActivities = [
        {
            date: 'Hôm nay',
            title: 'Đặt dịch vụ sửa máy lạnh',
            desc: 'Đơn hàng #BK214 - Chờ xác nhận'
        },
        {
            date: 'Hôm qua',
            title: 'Đánh giá dịch vụ',
            desc: 'Đánh giá 5 sao cho đơn #BK002'
        }
    ];
    
    // Update stats
    updateStats();
}

// Cập nhật hàm reviewBooking
function reviewBooking(bookingId) {
    // Load reviews mới nhất
    loadReviewsFromStorage();
    
    // Kiểm tra xem đã đánh giá chưa
    const existingReview = userReviews.find(r => r.bookingId === bookingId);
    
    if (existingReview) {
        // Hiển thị review đã có
        showExistingReview(existingReview);
        return;
    }
    
    // Mở modal đánh giá
    openReviewModal(bookingId);
}

// Hàm hiển thị review đã có
function showExistingReview(review) {
    const modal = document.getElementById('viewReviewModal');
    if (!modal) {
        // Tạo modal nếu chưa có
        createViewReviewModal();
    }
    
    const viewModal = document.getElementById('viewReviewModal');
    const content = document.getElementById('viewReviewContent');
    
    if (!viewModal || !content) return;
    
    // Tạo HTML hiển thị review
    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
        starsHtml += i <= review.rating ? '⭐' : '☆';
    }
    
    content.innerHTML = `
        <div style="text-align: center; margin-bottom: 20px;">
            <h3>${review.service}</h3>
            <p>Mã đơn: #${review.bookingId}</p>
        </div>
        
        <div style="background: #f8faff; padding: 20px; border-radius: 15px; margin-bottom: 20px;">
            <div style="font-size: 24px; text-align: center; margin-bottom: 15px;">
                ${starsHtml}
            </div>
            
            <div style="text-align: center; margin-bottom: 15px;">
                <span style="background: #667eea; color: white; padding: 5px 15px; border-radius: 20px; font-weight: 600;">
                    ${review.rating}/5 sao
                </span>
            </div>
            
            <p style="font-size: 16px; line-height: 1.6; color: #333; font-style: italic;">
                "${review.comment}"
            </p>
            
            <div style="display: flex; justify-content: space-between; margin-top: 15px; color: #999; font-size: 14px;">
                <span>📅 ${review.date}</span>
                <span>🆔 #${review.id}</span>
            </div>
        </div>
        
        ${review.images && review.images.length > 0 ? `
            <div>
                <h4 style="margin-bottom: 10px;">Hình ảnh đính kèm</h4>
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">
                    ${review.images.map(img => `
                        <img src="${img}" style="width: 100%; height: 100px; object-fit: cover; border-radius: 8px;">
                    `).join('')}
                </div>
            </div>
        ` : ''}
    `;
    
    viewModal.classList.add('active');
}

// Tạo modal xem review
function createViewReviewModal() {
    const modal = document.createElement('div');
    modal.id = 'viewReviewModal';
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px;">
            <span class="close-modal" onclick="closeModal('viewReviewModal')">&times;</span>
            <h2><i>⭐</i> Đánh giá của bạn</h2>
            
            <div id="viewReviewContent"></div>
            
            <div class="confirm-actions" style="margin-top: 20px;">
                <button class="btn-cancel" onclick="closeModal('viewReviewModal')">Đóng</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// Cập nhật hàm openReviewModal
function openReviewModal(bookingId) {
    console.log('Opening review modal for booking:', bookingId);
    
    const booking = userBookings.find(b => b.id === bookingId);
    if (!booking) {
        console.error('Booking not found:', bookingId);
        return;
    }
    
    // Tạo modal đánh giá nếu chưa có
    let reviewModal = document.getElementById('reviewModal');
    if (!reviewModal) {
        console.log('Creating review modal');
        reviewModal = document.createElement('div');
        reviewModal.id = 'reviewModal';
        reviewModal.className = 'modal';
        reviewModal.innerHTML = `
            <div class="modal-content" style="max-width: 500px;">
                <span class="close-modal" onclick="closeModal('reviewModal')">&times;</span>
                <h2><i>⭐</i> Đánh giá dịch vụ</h2>
                <div id="reviewContent"></div>
            </div>
        `;
        document.body.appendChild(reviewModal);
    }
    
    const content = document.getElementById('reviewContent');
    if (!content) {
        console.error('Review content element not found');
        return;
    }
    
    // Tạo nội dung modal
    content.innerHTML = `
        <div style="text-align: center; margin-bottom: 20px;">
            <h3>${booking.service || 'Dịch vụ'}</h3>
            <p>Mã đơn: #${booking.id}</p>
            <p style="color: #ffc107; font-size: 14px;">Đánh giá của bạn giúp chúng tôi cải thiện dịch vụ!</p>
        </div>
        
        <div class="form-group">
            <label>Chất lượng dịch vụ <span style="color: red;">*</span></label>
            <div style="display: flex; gap: 10px; justify-content: center; font-size: 2.5rem; margin: 10px 0;">
                ${[1,2,3,4,5].map(i => `
                    <span style="cursor: pointer; transition: all 0.2s;" 
                          onclick="setRating(${i})" 
                          id="star-${i}">☆</span>
                `).join('')}
            </div>
            <div style="text-align: center; margin: 5px 0; color: #667eea; font-weight: 600;" id="ratingText">
                Chọn số sao
            </div>
            <input type="hidden" id="reviewRating" value="0">
        </div>
        
        <div class="form-group">
            <label>Nhận xét <span style="color: red;">*</span></label>
            <textarea id="reviewComment" rows="4" placeholder="Chia sẻ trải nghiệm của bạn về dịch vụ..." style="width: 100%; padding: 10px; border: 2px solid #e0e0e0; border-radius: 10px;"></textarea>
            <div style="text-align: right; color: #999; font-size: 12px; margin-top: 5px;">
                <span id="charCount">0</span>/500
            </div>
        </div>
        
        <div class="form-group">
            <label>Hình ảnh (tùy chọn)</label>
            <input type="file" id="reviewImage" accept="image/*" style="width: 100%; padding: 10px; border: 2px solid #e0e0e0; border-radius: 10px;">
        </div>
        
        <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button class="btn-cancel" onclick="closeModal('reviewModal')" style="flex: 1; padding: 12px; background: #6c757d; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">
                Hủy
            </button>
            <button class="btn-confirm" onclick="submitReview('${bookingId}')" style="flex: 1; padding: 12px; background: #28a745; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">
                <i>⭐</i> Gửi đánh giá
            </button>
        </div>
    `;
    
    // Thêm sự kiện cho textarea
    setTimeout(() => {
        const textarea = document.getElementById('reviewComment');
        if (textarea) {
            textarea.addEventListener('input', function() {
                const count = this.value.length;
                document.getElementById('charCount').textContent = count;
                
                // Đổi màu khi gần đạt giới hạn
                const charCounter = document.querySelector('#charCount').parentElement;
                if (count > 450) {
                    charCounter.style.color = '#ffc107';
                } else if (count > 480) {
                    charCounter.style.color = '#dc3545';
                } else {
                    charCounter.style.color = '#999';
                }
            });
        }
    }, 100);
    
    reviewModal.classList.add('active');
    console.log('Review modal opened');
}

// Hàm preview rating
function previewRating(rating) {
    for (let i = 1; i <= 5; i++) {
        const star = document.getElementById(`star-${i}`);
        if (star) {
            star.innerHTML = i <= rating ? '⭐' : '☆';
        }
    }
    const ratingText = document.getElementById('ratingText');
    if (ratingText) {
        const texts = ['Rất tệ', 'Tệ', 'Bình thường', 'Tốt', 'Tuyệt vời'];
        ratingText.innerHTML = `<span style="color: #667eea; font-weight: 600;">${texts[rating-1]}</span>`;
    }
}

// Hàm reset rating preview
function resetRatingPreview() {
    const currentRating = document.getElementById('reviewRating').value;
    if (currentRating && currentRating !== '0') {
        setRating(parseInt(currentRating));
    } else {
        for (let i = 1; i <= 5; i++) {
            const star = document.getElementById(`star-${i}`);
            if (star) {
                star.innerHTML = '☆';
            }
        }
        const ratingText = document.getElementById('ratingText');
        if (ratingText) {
            ratingText.innerHTML = '<span style="color: #999;">Chọn số sao bạn đánh giá</span>';
        }
    }
}

// Hàm preview images
function previewImages(event) {
    const files = event.target.files;
    const preview = document.getElementById('imagePreview');
    
    if (!preview) return;
    
    preview.innerHTML = '';
    
    for (let i = 0; i < Math.min(files.length, 3); i++) {
        const file = files[i];
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const img = document.createElement('img');
            img.src = e.target.result;
            img.style.width = '80px';
            img.style.height = '80px';
            img.style.objectFit = 'cover';
            img.style.borderRadius = '8px';
            img.style.border = '2px solid #667eea';
            preview.appendChild(img);
        };
        
        reader.readAsDataURL(file);
    }
    
    if (files.length > 3) {
        showNotification('Chỉ có thể tải lên tối đa 3 ảnh!', 'warning');
    }
}

// Cập nhật hàm submitReview để lưu vào localStorage
// Cập nhật hàm submitReview để lưu vào localStorage
function submitReview(bookingId) {
    console.log('Submitting review for booking:', bookingId);
    
    const rating = document.getElementById('reviewRating').value;
    const comment = document.getElementById('reviewComment').value;
    
    if (rating === '0') {
        showNotification('Vui lòng chọn số sao!', 'error');
        return;
    }
    
    if (!comment.trim()) {
        showNotification('Vui lòng nhập nhận xét!', 'error');
        return;
    }
    
    if (comment.length > 500) {
        showNotification('Nhận xét không được vượt quá 500 ký tự!', 'error');
        return;
    }
    
    const booking = userBookings.find(b => b.id === bookingId);
    if (!booking) {
        showNotification('Không tìm thấy đơn hàng!', 'error');
        return;
    }
    
    // Xử lý ảnh (nếu có)
    const fileInput = document.getElementById('reviewImage');
    const images = [];
    
    if (fileInput && fileInput.files.length > 0) {
        // Trong thực tế, bạn sẽ upload ảnh lên server
        // Ở đây chúng ta chỉ lưu tên file hoặc base64 cho demo
        for (let i = 0; i < Math.min(fileInput.files.length, 3); i++) {
            const file = fileInput.files[i];
            // Tạo URL tạm thời cho ảnh
            const reader = new FileReader();
            reader.onload = function(e) {
                images.push(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    }
    
    // Tạo review object
    const review = {
        id: 'REV' + Date.now(),
        bookingId: bookingId,
        service: booking.service,
        rating: parseInt(rating),
        comment: comment.trim(),
        date: new Date().toLocaleDateString('vi-VN'),
        time: new Date().toLocaleTimeString('vi-VN'),
        images: images,
        staffName: booking.staffName || 'Không có thông tin',
        location: booking.location || booking.address || ''
    };
    
    console.log('Review created:', review);
    
    // Lưu vào localStorage
    loadReviewsFromStorage(); // Load reviews hiện có
    userReviews.push(review);
    localStorage.setItem('userReviews', JSON.stringify(userReviews));
    console.log('Saved to localStorage:', userReviews);
    
    // Cập nhật booking để đánh dấu đã đánh giá
    const bookingIndex = userBookings.findIndex(b => b.id === bookingId);
    if (bookingIndex !== -1) {
        userBookings[bookingIndex].reviewed = true;
        userBookings[bookingIndex].reviewId = review.id;
        localStorage.setItem('userBookings', JSON.stringify(userBookings));
    }
    
    // Đóng modal
    closeModal('reviewModal');
    
    // Hiển thị thông báo thành công
    showNotification('✅ Cảm ơn bạn đã đánh giá!', 'success');
    
    // Refresh dữ liệu nếu cần
    if (document.querySelector('.content-section.active')?.id === 'profile-section') {
        loadActivities(); // Cập nhật timeline
    }
    
    // Reload bookings để cập nhật nút đánh giá
    loadBookings();
}

// Hàm hiển thị thông báo đánh giá thành công
function showSuccessReview(review) {
    // Tạo modal success riêng cho review
    const modal = document.getElementById('reviewSuccessModal');
    if (!modal) {
        createReviewSuccessModal();
    }
    
    const successModal = document.getElementById('reviewSuccessModal');
    const content = document.getElementById('reviewSuccessContent');
    
    if (!successModal || !content) return;
    
    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
        starsHtml += i <= review.rating ? '⭐' : '☆';
    }
    
    content.innerHTML = `
        <div class="success-icon" style="font-size: 4rem; animation: bounce 1s ease;">✅</div>
        <h3 style="color: #333; margin: 1rem 0;">Cảm ơn bạn đã đánh giá!</h3>
        <p style="color: #666; margin-bottom: 1rem;">Đánh giá của bạn giúp chúng tôi cải thiện dịch vụ tốt hơn.</p>
        
        <div style="background: #f8faff; padding: 15px; border-radius: 15px; margin: 15px 0;">
            <div style="font-size: 20px; margin-bottom: 10px;">${starsHtml}</div>
            <p style="color: #333; font-style: italic;">"${review.comment}"</p>
        </div>
        
        <div style="display: flex; gap: 10px; justify-content: center;">
            <button class="btn-primary" onclick="closeModal('reviewSuccessModal')">Đóng</button>
            <button class="btn-review" onclick="viewAllReviews()">Xem tất cả đánh giá</button>
        </div>
    `;
    
    successModal.classList.add('active');
    
    // Tự động đóng sau 3 giây
    setTimeout(() => {
        closeModal('reviewSuccessModal');
    }, 3000);
}

// Tạo modal success cho review
function createReviewSuccessModal() {
    const modal = document.createElement('div');
    modal.id = 'reviewSuccessModal';
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content success-content" style="max-width: 400px;">
            <span class="close-modal" onclick="closeModal('reviewSuccessModal')">&times;</span>
            <div id="reviewSuccessContent"></div>
        </div>
    `;
    document.body.appendChild(modal);
}

// Hàm xem tất cả đánh giá
function viewAllReviews() {
    closeModal('reviewSuccessModal');
    
    // Tạo modal danh sách review
    let listModal = document.getElementById('reviewsListModal');
    if (!listModal) {
        listModal = document.createElement('div');
        listModal.id = 'reviewsListModal';
        listModal.className = 'modal';
        listModal.innerHTML = `
            <div class="modal-content" style="max-width: 600px; max-height: 80vh; overflow-y: auto;">
                <span class="close-modal" onclick="closeModal('reviewsListModal')">&times;</span>
                <h2><i>⭐</i> Đánh giá của tôi</h2>
                <div id="reviewsListContent"></div>
            </div>
        `;
        document.body.appendChild(listModal);
    }
    
    const content = document.getElementById('reviewsListContent');
    loadReviewsFromStorage();
    
    if (userReviews.length === 0) {
        content.innerHTML = '<div class="empty-state">Bạn chưa có đánh giá nào</div>';
    } else {
        let html = '';
        userReviews.forEach(review => {
            let starsHtml = '';
            for (let i = 1; i <= 5; i++) {
                starsHtml += i <= review.rating ? '⭐' : '☆';
            }
            
            html += `
                <div style="background: white; border: 2px solid #e0e0e0; border-radius: 15px; padding: 15px; margin-bottom: 15px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <h4 style="color: #333;">${review.service}</h4>
                        <span style="color: #999; font-size: 12px;">${review.date}</span>
                    </div>
                    <div style="font-size: 16px; margin-bottom: 10px;">${starsHtml}</div>
                    <p style="color: #666; margin-bottom: 10px;">${review.comment}</p>
                    <div style="display: flex; gap: 10px; justify-content: flex-end;">
                        <button class="btn-view" style="padding: 5px 10px;" onclick="showExistingReview(${JSON.stringify(review).replace(/"/g, '&quot;')})">Xem chi tiết</button>
                    </div>
                </div>
            `;
        });
        content.innerHTML = html;
    }
    
    listModal.classList.add('active');
}

// Cập nhật hàm loadActivities để hiển thị hoạt động đánh giá
function loadActivities() {
    const timeline = document.getElementById('activityTimeline');
    if (!timeline) return;
    
    // Load reviews để hiển thị trong timeline
    loadReviewsFromStorage();
    
    // Tạo mảng activities từ bookings và reviews
    let activities = [];
    
    // Thêm activities từ bookings
    if (userBookings && userBookings.length > 0) {
        userBookings.slice(0, 3).forEach(booking => {
            activities.push({
                date: booking.date ? booking.date.split(' - ')[0] : 'Gần đây',
                title: `Đặt dịch vụ ${booking.service}`,
                desc: `Đơn hàng #${booking.id} - ${getStatusText(booking.status)}`
            });
        });
    }
    
    // Thêm activities từ reviews
    if (userReviews && userReviews.length > 0) {
        userReviews.slice(0, 2).forEach(review => {
            activities.push({
                date: review.date,
                title: `Đánh giá dịch vụ ${review.service}`,
                desc: `Đánh giá ${review.rating}/5 sao - "${review.comment.substring(0, 50)}${review.comment.length > 50 ? '...' : ''}"`
            });
        });
    }
    
    // Sắp xếp theo ngày (mới nhất lên đầu)
    activities.sort((a, b) => {
        if (a.date === 'Hôm nay') return -1;
        if (b.date === 'Hôm nay') return 1;
        if (a.date === 'Hôm qua') return -1;
        if (b.date === 'Hôm qua') return 1;
        return 0;
    });
    
    if (activities.length === 0) {
        timeline.innerHTML = '<div class="empty-state">Không có hoạt động gần đây</div>';
        return;
    }
    
    timeline.innerHTML = activities.map(activity => `
        <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-content">
                <span class="timeline-date">${activity.date}</span>
                <h4>${activity.title}</h4>
                <p>${activity.desc}</p>
            </div>
        </div>
    `).join('');
}

function loadReviewsFromStorage() {
    const storedReviews = localStorage.getItem('userReviews');
    if (storedReviews) {
        try {
            userReviews = JSON.parse(storedReviews);
            console.log('Loaded reviews from storage:', userReviews.length);
        } catch (e) {
            console.error('Error parsing reviews:', e);
            userReviews = [];
        }
    } else {
        userReviews = [];
    }
    return userReviews;
}

// Hàm debug để kiểm tra reviews trong localStorage
function debugReviews() {
    console.log('=== DEBUG REVIEWS ===');
    const stored = localStorage.getItem('userReviews');
    console.log('Raw localStorage:', stored);
    
    if (stored) {
        try {
            const reviews = JSON.parse(stored);
            console.log('Parsed reviews:', reviews);
        } catch (e) {
            console.error('Error parsing:', e);
        }
    } else {
        console.log('No reviews in localStorage');
    }
    
    console.log('userReviews variable:', userReviews);
}

// Gọi hàm debug khi cần
// debugReviews();