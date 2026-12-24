document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. ЛОГИКА ДЛЯ АУДИОПЛЕЕРА (Страница Биография)
    // ==========================================
    const audio = document.getElementById('audio');
    
    if (audio) {
        try {
            const playBtn = document.getElementById('play-btn');
            const pauseBtn = document.getElementById('pause-btn');
            const volumeSlider = document.getElementById('volume-slider');
            const progressContainer = document.getElementById('progress-container');
            const progressBar = document.getElementById('progress-bar');

            if (playBtn && pauseBtn) {
                playBtn.addEventListener('click', () => {
                    if (audio.paused || audio.ended) {
                        audio.play();
                        playBtn.innerHTML = '<span class="icon">■</span> Выключить';
                        pauseBtn.style.display = 'inline-flex'; 
                        pauseBtn.innerHTML = '<span class="icon">⏸</span> Пауза';
                    } else {
                        audio.pause();
                        audio.currentTime = 0;
                        progressBar.style.width = '0%';
                        playBtn.innerHTML = '<span class="icon">▶</span> Включить';
                        pauseBtn.style.display = 'none';
                    }
                });

                pauseBtn.addEventListener('click', () => {
                    if (audio.paused) {
                        audio.play();
                        pauseBtn.innerHTML = '<span class="icon">⏸</span> Пауза';
                    } else {
                        audio.pause();
                        pauseBtn.innerHTML = '<span class="icon">▶</span> Продолжить';
                    }
                });
            }

            if (volumeSlider) {
                volumeSlider.addEventListener('input', (e) => {
                    audio.volume = e.target.value;
                });
            }

            if (progressBar) {
                audio.addEventListener('timeupdate', () => {
                    if (audio.duration) {
                        const percent = (audio.currentTime / audio.duration) * 100;
                        progressBar.style.width = percent + '%';
                    }
                });
            }

            if (progressContainer) {
                progressContainer.addEventListener('click', (e) => {
                    const rect = progressContainer.getBoundingClientRect();
                    const clickX = e.clientX - rect.left;
                    const width = rect.width;
                    audio.currentTime = (clickX / width) * audio.duration;
                });
            }

            audio.addEventListener('ended', () => {
                audio.currentTime = 0;
                if(progressBar) progressBar.style.width = '0%';
                if(playBtn) playBtn.innerHTML = '<span class="icon">▶</span> Включить';
                if(pauseBtn) pauseBtn.style.display = 'none';
            });
        } catch (e) {
            console.log("Ошибка в аудиоплеере:", e);
        }
    }

    // ==========================================
    // 2. ЛОГИКА ДЛЯ ФОРМЫ + LOCALSTORAGE (Главная)
    // ==========================================
    const STORAGE_KEY = 'kulibin_club_members';

    function getMembers() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            console.warn('Не удалось прочитать localStorage:', e);
            return [];
        }
    }

    function saveMembers(members) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
        } catch (e) {
            console.warn('Не удалось записать в localStorage:', e);
        }
    }

    function roleText(role) {
        const map = {
            shkl: 'Школьник',
            student: 'Студент',
            vzrosli: 'Взрослый'
        };
        return map[role] || role;
    }

    // --- Отрисовка списка участников ---
    const membersList = document.getElementById('members-list');

    function renderMembers() {
        if (!membersList) return;

        const members = getMembers();
        membersList.innerHTML = '';

        if (members.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'empty-members';
            empty.textContent = 'Пока никто не присоединился. Будьте первым!';
            membersList.appendChild(empty);
            return;
        }

        members.forEach((member, index) => {
            const card = document.createElement('div');
            card.className = 'member-card';

            const info = document.createElement('div');
            info.className = 'member-info';

            const nameEl = document.createElement('div');
            nameEl.className = 'member-name';
            nameEl.textContent = member.name || 'Без имени';

            const metaEl = document.createElement('div');
            metaEl.className = 'member-meta';
            const genderStr = member.gender === 'm' ? 'Мужской' : 'Женский';
            metaEl.textContent = `${genderStr} · ${roleText(member.role)}`;

            info.appendChild(nameEl);
            info.appendChild(metaEl);

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'delete-btn';
            delBtn.title = 'Удалить участника';
            delBtn.setAttribute('aria-label', 'Удалить участника');
            delBtn.textContent = '×';
            delBtn.addEventListener('click', () => {
                const current = getMembers();
                current.splice(index, 1);
                saveMembers(current);
                renderMembers();
            });

            card.appendChild(info);
            card.appendChild(delBtn);
            membersList.appendChild(card);
        });
    }

    // --- Обработка формы ---
    const form = document.getElementById('forma');

    if (form) {
        form.addEventListener('submit', function(event) {
            event.preventDefault();

            const nameInput = form.querySelector('input[type="text"]');
            const genderChecked = form.querySelector('input[name="gender"]:checked');
            const roleSelect = form.querySelector('select');

            const nameValue = nameInput ? nameInput.value.trim() : '';
            const roleValue = roleSelect ? roleSelect.value : '';

            if (nameValue !== '' && genderChecked !== null && roleValue !== '') {
                const genderText = genderChecked.value === 'm' ? 'Мужской' : 'Женский';

                const members = getMembers();
                members.push({
                    name: nameValue,
                    gender: genderChecked.value,
                    role: roleValue,
                    date: new Date().toISOString()
                });
                saveMembers(members);


                renderMembers();

                alert(`Вы теперь в команде!\nВаше имя: ${nameValue}\nВаш пол: ${genderText}`);
                form.reset();
            } else {
                alert('Пожалуйста, заполните все поля!');
            }
        });
    }

    renderMembers();

    // ==========================================
    // 3. КНОПКА "НАВЕРХ" (На всех страницах)
    // ==========================================
    const backToTopBtn = document.getElementById("backToTop");

    if (backToTopBtn) {
        const toggleBackToTop = () => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
            
            if (scrollTop > 150) {
                backToTopBtn.classList.add("show");
            } else {
                backToTopBtn.classList.remove("show");
            }
        };

        window.addEventListener("scroll", toggleBackToTop);
        document.addEventListener("scroll", toggleBackToTop);
        toggleBackToTop();

        backToTopBtn.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
            document.documentElement.scrollTop = 0;
            document.body.scrollTop = 0;
        });
    }

    // ==========================================
    // 4. ЛОГИКА ДЛЯ БУРГЕР-МЕНЮ (Мобильное меню)
    // ==========================================
    const burgerMenu = document.getElementById('burger-menu');
    const navMenu = document.getElementById('nav-menu');

    if (burgerMenu && navMenu) {
        burgerMenu.addEventListener('click', () => {
            burgerMenu.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }

    // ==========================================
    // 5. Лайтбокс для галереи
    // ==========================================
    const galleryElement = document.getElementById('lightgallery');

    if (galleryElement && typeof lightGallery === 'function') {
        lightGallery(galleryElement, {
            selector: 'a',
            licenseKey: '0000-0000-000-0000',
            speed: 300,
            download: false,
            counter: true,
            getCaptionFromTitleOrAlt: true
        });
    }

});