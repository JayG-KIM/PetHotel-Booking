// DOM이 로드된 후 실행
document.addEventListener('DOMContentLoaded', function() {
    // 모바일 메뉴 토글
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // 메뉴 링크 클릭 시 모바일 메뉴 닫기
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // 스크롤 시 헤더 스타일 변경 - 구글맵 스타일
    window.addEventListener('scroll', function() {
        const header = document.querySelector('.header');
        if (window.scrollY > 50) {
            header.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.15)';
        } else {
            header.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.12)';
        }
    });

    // 부드러운 스크롤
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = target.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 검색 기능 - 구글맵 스타일
    setupSearchFunctionality();

    // 구글 로그인 상태 확인
    checkLoginStatus();

    // 예약 폼 처리
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // 로그인 상태 확인
            if (!isLoggedIn()) {
                showNotification('로그인이 필요합니다.', 'error');
                return;
            }
            
            // 폼 데이터 수집
            const formData = new FormData(bookingForm);
            const bookingData = {};
            
            formData.forEach((value, key) => {
                bookingData[key] = value;
            });

            // 간단한 유효성 검사
            if (validateBookingForm(bookingData)) {
                // 예약 성공 메시지 표시
                showNotification('예약이 성공적으로 완료되었습니다!', 'success');
                bookingForm.reset();
                
                // 예약 정보를 콘솔에 출력 (실제로는 서버로 전송)
                console.log('예약 정보:', bookingData);
            }
        });
    }

    // 문의 폼 처리
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // 폼 데이터 수집
            const formData = new FormData(contactForm);
            const contactData = {};
            
            formData.forEach((value, key) => {
                contactData[key] = value;
            });

            // 간단한 유효성 검사
            if (validateContactForm(contactData)) {
                // 문의 성공 메시지 표시
                showNotification('문의가 성공적으로 전송되었습니다!', 'success');
                contactForm.reset();
                
                // 문의 정보를 콘솔에 출력 (실제로는 서버로 전송)
                console.log('문의 정보:', contactData);
            }
        });
    }

    // 날짜 입력 필드 설정
    setupDateInputs();

    // 애니메이션 효과
    setupAnimations();

    // 가격 계산기 초기화
    updatePriceDisplay();
});

// 구글 로그인 상태 확인
function checkLoginStatus() {
    const token = localStorage.getItem('google_token');
    if (token) {
        // 토큰이 있으면 사용자 정보 표시
        showUserProfile();
        showBookingSection();
    } else {
        // 토큰이 없으면 로그인 버튼 표시
        showLoginButton();
        showLoginRequired();
    }
}

// 구글 로그인 응답 처리
function handleCredentialResponse(response) {
    // JWT 토큰 디코딩 (실제 구현에서는 서버에서 검증)
    const token = response.credential;
    const payload = JSON.parse(atob(token.split('.')[1]));
    
    // 토큰 저장
    localStorage.setItem('google_token', token);
    localStorage.setItem('user_info', JSON.stringify({
        name: payload.name,
        email: payload.email,
        picture: payload.picture
    }));
    
    // UI 업데이트
    showUserProfile();
    showBookingSection();
    
    // 로그인 성공 메시지
    showNotification(`${payload.name}님, 환영합니다!`, 'success');
}

// 사용자 프로필 표시
function showUserProfile() {
    const loginBtn = document.getElementById('g_id_signin');
    const userProfile = document.getElementById('user-profile');
    const userInfo = JSON.parse(localStorage.getItem('user_info') || '{}');
    
    if (loginBtn) loginBtn.style.display = 'none';
    if (userProfile) {
        userProfile.style.display = 'flex';
        
        // 사용자 정보 설정
        const userAvatar = document.getElementById('user-avatar');
        const userName = document.getElementById('user-name');
        
        if (userAvatar) userAvatar.src = userInfo.picture || '';
        if (userName) userName.textContent = userInfo.name || '사용자';
        
        // 로그아웃 버튼 이벤트
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', handleLogout);
        }
    }
}

// 로그인 버튼 표시
function showLoginButton() {
    const loginBtn = document.getElementById('g_id_signin');
    const userProfile = document.getElementById('user-profile');
    
    if (loginBtn) loginBtn.style.display = 'flex';
    if (userProfile) userProfile.style.display = 'none';
}

// 예약 섹션 표시
function showBookingSection() {
    const loginRequired = document.getElementById('login-required');
    const bookingContainer = document.getElementById('booking-container');
    
    if (loginRequired) loginRequired.style.display = 'none';
    if (bookingContainer) bookingContainer.style.display = 'grid';
}

// 로그인 필요 메시지 표시
function showLoginRequired() {
    const loginRequired = document.getElementById('login-required');
    const bookingContainer = document.getElementById('booking-container');
    
    if (loginRequired) loginRequired.style.display = 'block';
    if (bookingContainer) bookingContainer.style.display = 'none';
}

// 로그아웃 처리
function handleLogout() {
    // 로컬 스토리지 클리어
    localStorage.removeItem('google_token');
    localStorage.removeItem('user_info');
    
    // UI 업데이트
    showLoginButton();
    showLoginRequired();
    
    // 로그아웃 성공 메시지
    showNotification('로그아웃되었습니다.', 'info');
}

// 로그인 상태 확인
function isLoggedIn() {
    return localStorage.getItem('google_token') !== null;
}

// 검색 기능 설정 - 구글맵 스타일
function setupSearchFunctionality() {
    const searchInput = document.querySelector('.search-input');
    const searchButton = document.querySelector('.search-button');

    if (searchInput && searchButton) {
        // 검색 입력 필드 포커스 효과
        searchInput.addEventListener('focus', function() {
            this.parentElement.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.15)';
            this.parentElement.style.borderColor = '#1a73e8';
        });

        searchInput.addEventListener('blur', function() {
            this.parentElement.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
            this.parentElement.style.borderColor = '#dadce0';
        });

        // 검색 버튼 클릭 이벤트
        searchButton.addEventListener('click', function() {
            performSearch(searchInput.value);
        });

        // Enter 키 이벤트
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch(this.value);
            }
        });

        // 실시간 검색 제안 (구글맵 스타일)
        searchInput.addEventListener('input', function() {
            showSearchSuggestions(this.value);
        });
    }
}

// 검색 실행
function performSearch(query) {
    if (!query.trim()) {
        showNotification('검색어를 입력해주세요.', 'error');
        return;
    }

    // 검색 결과 시뮬레이션
    showNotification(`"${query}"에 대한 검색 결과를 찾는 중...`, 'info');
    
    // 실제 구현에서는 API 호출
    setTimeout(() => {
        showSearchResults(query);
    }, 1000);
}

// 검색 제안 표시
function showSearchSuggestions(query) {
    // 기존 제안 제거
    removeSearchSuggestions();

    if (query.length < 2) return;

    const suggestions = [
        '서울 강남구 펫 호텔',
        '서울 서초구 펫 호텔',
        '서울 마포구 펫 호텔',
        '서울 종로구 펫 호텔',
        '서울 송파구 펫 호텔'
    ].filter(suggestion => 
        suggestion.toLowerCase().includes(query.toLowerCase())
    );

    if (suggestions.length > 0) {
        const suggestionBox = createSearchSuggestions(suggestions);
        const searchBox = document.querySelector('.search-box');
        searchBox.parentNode.insertBefore(suggestionBox, searchBox.nextSibling);
    }
}

// 검색 제안 생성
function createSearchSuggestions(suggestions) {
    const suggestionBox = document.createElement('div');
    suggestionBox.className = 'search-suggestions';
    suggestionBox.style.cssText = `
        position: absolute;
        top: 100%;
        left: 50%;
        transform: translateX(-50%);
        background: white;
        border: 1px solid #dadce0;
        border-radius: 8px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
        width: 100%;
        max-width: 600px;
        z-index: 1000;
        margin-top: 4px;
    `;

    suggestions.forEach(suggestion => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        item.textContent = suggestion;
        item.style.cssText = `
            padding: 12px 16px;
            cursor: pointer;
            border-bottom: 1px solid #f1f3f4;
            transition: background-color 0.2s ease;
        `;

        item.addEventListener('mouseenter', () => {
            item.style.backgroundColor = '#f8f9fa';
        });

        item.addEventListener('mouseleave', () => {
            item.style.backgroundColor = 'white';
        });

        item.addEventListener('click', () => {
            document.querySelector('.search-input').value = suggestion;
            removeSearchSuggestions();
            performSearch(suggestion);
        });

        suggestionBox.appendChild(item);
    });

    return suggestionBox;
}

// 검색 제안 제거
function removeSearchSuggestions() {
    const existingSuggestions = document.querySelector('.search-suggestions');
    if (existingSuggestions) {
        existingSuggestions.remove();
    }
}

// 검색 결과 표시
function showSearchResults(query) {
    showNotification(`"${query}"에 대한 검색이 완료되었습니다.`, 'success');
    
    // 실제 구현에서는 검색 결과를 페이지에 표시
    // 예: 객실 목록 필터링, 지도에 마커 표시 등
}

// 예약 폼 유효성 검사
function validateBookingForm(data) {
    const errors = [];

    if (!data.petName.trim()) {
        errors.push('반려동물 이름을 입력해주세요.');
    }

    if (!data.petType) {
        errors.push('반려동물 종류를 선택해주세요.');
    }

    if (!data.roomType) {
        errors.push('객실 타입을 선택해주세요.');
    }

    if (!data.checkIn) {
        errors.push('체크인 날짜를 선택해주세요.');
    }

    if (!data.checkOut) {
        errors.push('체크아웃 날짜를 선택해주세요.');
    }

    if (data.checkIn && data.checkOut) {
        const checkIn = new Date(data.checkIn);
        const checkOut = new Date(data.checkOut);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (checkIn < today) {
            errors.push('체크인 날짜는 오늘 이후로 선택해주세요.');
        }

        if (checkOut <= checkIn) {
            errors.push('체크아웃 날짜는 체크인 날짜 이후로 선택해주세요.');
        }
    }

    if (!data.ownerName.trim()) {
        errors.push('보호자 이름을 입력해주세요.');
    }

    if (!data.phone.trim()) {
        errors.push('연락처를 입력해주세요.');
    }

    if (errors.length > 0) {
        showNotification(errors.join('\n'), 'error');
        return false;
    }

    return true;
}

// 문의 폼 유효성 검사
function validateContactForm(data) {
    const errors = [];

    if (!data.contactName.trim()) {
        errors.push('이름을 입력해주세요.');
    }

    if (!data.contactEmail.trim()) {
        errors.push('이메일을 입력해주세요.');
    } else if (!isValidEmail(data.contactEmail)) {
        errors.push('올바른 이메일 형식을 입력해주세요.');
    }

    if (!data.contactSubject.trim()) {
        errors.push('제목을 입력해주세요.');
    }

    if (!data.contactMessage.trim()) {
        errors.push('메시지를 입력해주세요.');
    }

    if (errors.length > 0) {
        showNotification(errors.join('\n'), 'error');
        return false;
    }

    return true;
}

// 이메일 유효성 검사
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// 알림 메시지 표시 - 구글맵 스타일
function showNotification(message, type = 'info') {
    // 기존 알림 제거
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // 새 알림 생성
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    const icon = type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ';
    notification.innerHTML = `
        <span class="notification-icon">${icon}</span>
        <span class="notification-message">${message}</span>
        <button class="notification-close">&times;</button>
    `;

    // 구글맵 스타일의 알림
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#34a853' : type === 'error' ? '#ea4335' : '#1a73e8'};
        color: white;
        padding: 12px 16px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 8px;
        max-width: 400px;
        animation: slideIn 0.3s ease;
        font-family: 'Google Sans', sans-serif;
        font-size: 14px;
    `;

    // 닫기 버튼 이벤트
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.remove();
    });

    // 자동 제거 (5초 후)
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);

    // 페이지에 추가
    document.body.appendChild(notification);

    // CSS 애니메이션 추가
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
}

// 날짜 입력 필드 설정
function setupDateInputs() {
    const checkInInput = document.getElementById('checkIn');
    const checkOutInput = document.getElementById('checkOut');

    if (checkInInput && checkOutInput) {
        // 오늘 날짜를 최소값으로 설정
        const today = new Date().toISOString().split('T')[0];
        checkInInput.min = today;
        checkOutInput.min = today;

        // 체크인 날짜 변경 시 체크아웃 최소값 업데이트
        checkInInput.addEventListener('change', function() {
            if (this.value) {
                const nextDay = new Date(this.value);
                nextDay.setDate(nextDay.getDate() + 1);
                checkOutInput.min = nextDay.toISOString().split('T')[0];
                
                // 체크아웃이 체크인보다 이전이면 초기화
                if (checkOutInput.value && checkOutInput.value <= this.value) {
                    checkOutInput.value = '';
                }
            }
        });
    }
}

// 애니메이션 효과 설정 - 구글맵 스타일
function setupAnimations() {
    // Intersection Observer를 사용한 스크롤 애니메이션
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // 애니메이션을 적용할 요소들
    const animatedElements = document.querySelectorAll('.service-card, .room-card, .form-group');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        observer.observe(el);
    });

    // 서비스 카드에 지연 애니메이션 추가
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach((card, index) => {
        card.style.transitionDelay = `${index * 0.1}s`;
    });

    // 객실 카드에 지연 애니메이션 추가
    const roomCards = document.querySelectorAll('.room-card');
    roomCards.forEach((card, index) => {
        card.style.transitionDelay = `${index * 0.1}s`;
    });
}

// 가격 계산기 (추가 기능)
function calculatePrice(roomType, nights) {
    const prices = {
        'standard': 30000,
        'premium': 50000,
        'vip': 80000
    };

    const basePrice = prices[roomType] || 0;
    let totalPrice = basePrice * nights;

    // 7박 이상 시 할인
    if (nights >= 7) {
        totalPrice *= 0.9; // 10% 할인
    }

    return totalPrice;
}

// 객실 타입 변경 시 가격 표시 업데이트
function updatePriceDisplay() {
    const roomTypeSelect = document.getElementById('roomType');
    const checkInInput = document.getElementById('checkIn');
    const checkOutInput = document.getElementById('checkOut');

    if (roomTypeSelect && checkInInput && checkOutInput) {
        const updatePrice = () => {
            const roomType = roomTypeSelect.value;
            const checkIn = new Date(checkInInput.value);
            const checkOut = new Date(checkOutInput.value);

            if (roomType && checkInInput.value && checkOutInput.value && checkOut > checkIn) {
                const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
                const totalPrice = calculatePrice(roomType, nights);
                
                // 가격 표시 업데이트 (실제 구현에서는 DOM 요소에 표시)
                console.log(`총 가격: ₩${totalPrice.toLocaleString()} (${nights}박)`);
            }
        };

        roomTypeSelect.addEventListener('change', updatePrice);
        checkInInput.addEventListener('change', updatePrice);
        checkOutInput.addEventListener('change', updatePrice);
    }
}

// 페이지 클릭 시 검색 제안 숨기기
document.addEventListener('click', function(e) {
    if (!e.target.closest('.search-box') && !e.target.closest('.search-suggestions')) {
        removeSearchSuggestions();
    }
});
