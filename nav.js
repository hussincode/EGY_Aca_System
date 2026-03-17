function createSidebar() {
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    const userRole = loggedInUser ? loggedInUser.role : null;

    const sidebarHTML = `
        <div class="logo-details">
            <img src="logo.jpg" alt="Academy Logo">
            <h2>ايجى اسبورتنج كلوب</h2>
        </div>
        <a href="indx.html" id="nav-indx"><i class="fa-solid fa-chart-pie"></i> لوحة التحكم</a>
        <a href="players.html" id="nav-players"><i class="fa-solid fa-users"></i> اللاعبين</a>
        <a href="staff.html" id="nav-staff"><i class="fa-solid fa-user-tie"></i> المدربين والموظفين</a>
        <a href="branches.html" id="nav-branches"><i class="fa-solid fa-building"></i> الفروع</a>
        <a href="games.html" id="nav-games"><i class="fa-solid fa-futbol"></i> الألعاب</a>
        <a href="subscriptions.html" id="nav-subscriptions"><i class="fa-solid fa-id-card"></i> الاشتراكات</a>
        <a href="attendance.html" id="nav-attendance"><i class="fa-solid fa-check"></i> الحضور</a>
        ${userRole !== 'مدرب' ? `<a href="financ.html" id="nav-financ"><i class="fa-solid fa-money-bill"></i> الإيرادات والمصروفات</a>` : ''}
        ${userRole === 'Admin' ? `<a href="users.html" id="nav-users"><i class="fa-solid fa-user-gear"></i> المستخدمين</a>` : ''}
        <hr>
        <a href="settings.html" id="nav-settings"><i class="fa-solid fa-gear"></i> إعدادات النظام</a>
        <a href="#" onclick="logout()"><i class="fa-solid fa-right-from-bracket"></i> تسجيل الخروج</a>
    `;
    const sidebarContainer = document.getElementById('sidebar-container');
    if (sidebarContainer) {
        sidebarContainer.innerHTML = sidebarHTML;

        // Set active link
        const pageName = window.location.pathname.split('/').pop().split('.')[0];
        const activeLink = document.getElementById(`nav-${pageName}`);
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }
}

function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) sidebar.classList.toggle('open');
}

function logout() {
    localStorage.removeItem('loggedInUser');
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', createSidebar);