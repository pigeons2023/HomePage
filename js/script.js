        // --- 1. 初始化 Lenis 平滑滚动 ---
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // 类似 iOS 的阻尼
            smooth: true
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);

        // --- 2. 光标跟随系统 ---
        const cursorOuter = document.querySelector('.cursor-outer');
        const cursorInner = document.querySelector('.cursor-inner');
        let mouseX = 0, mouseY = 0;
        let outlineX = 0, outlineY = 0;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // 内点直接跟随，同时设置translate(-50%, -50%)使中心点对齐鼠标位置
            cursorInner.style.transform = `translate(-50%, -50%) translate(${mouseX}px, ${mouseY}px)`;
        });

        // 只有非移动端才运行复杂的跟随动画
        if (window.matchMedia("(min-width: 900px)").matches) {
            const animateOutline = () => {
                // 缓动公式：当前值 += (目标值 - 当前值) * 速度系数
                outlineX += (mouseX - outlineX) * 0.15;
                outlineY += (mouseY - outlineY) * 0.15;
                
                // 外圈同样设置translate(-50%, -50%)使中心点对齐鼠标位置
                cursorOuter.style.transform = `translate(-50%, -50%) translate(${outlineX}px, ${outlineY}px)`;
                requestAnimationFrame(animateOutline);
            };
            animateOutline();
        }

        // --- 3. 磁性吸附逻辑 & 悬停状态 ---
        const magnets = document.querySelectorAll('.magnetic-card, .magnetic-text, .avatar-wrap');
        
        magnets.forEach(el => {
            // 在所有可以交互的元素上，小圆圈放大一点点
            el.addEventListener('mouseenter', () => {
                document.body.classList.add('hover-target');
            });
            
            el.addEventListener('mouseleave', () => {
                document.body.classList.remove('hover-target');
                // 复位 transform
                el.style.transform = 'translate(0, 0)';
            });

            // 保留文字和头像的移动磁吸效果
            if (el.classList.contains('magnetic-text') || el.classList.contains('avatar-wrap')) {
                el.addEventListener('mousemove', (e) => {
                    const rect = el.getBoundingClientRect();
                    const x = e.clientX - rect.left - rect.width / 2;
                    const y = e.clientY - rect.top - rect.height / 2;
                    
                    // 磁力强度
                    el.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
                });
            }
        });

        // --- 4. 侧边栏进场动画 (简单的 JS 触发 CSS) ---
        window.addEventListener('load', () => {
            const sidebar = document.getElementById('sidebar');
            const cards = document.querySelectorAll('.art-card');
            const sectionLabel = document.getElementById('section-label');
            
            // 动态更新section-label内容
            const currentYear = new Date().getFullYear();
            if (currentYear === 2026) {
                sectionLabel.textContent = 'Selected Works (2026)';
            } else if (currentYear > 2026) {
                sectionLabel.textContent = `Selected Works (2026 - ${currentYear})`;
            }
            
            sidebar.style.transition = 'opacity 1s ease, transform 1s ease';
            sidebar.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                sidebar.style.opacity = '1';
                sidebar.style.transform = 'translateY(0)';
            }, 100);

            // 卡片瀑布流
            cards.forEach((card, index) => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(50px)';
                card.style.transition = 'opacity 0.8s ease, transform 0.8s ease, border-color 0.4s';
                
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 300 + (index * 150));
            });
        });

        // --- 5. 时钟 ---
        function updateClock() {
            const now = new Date();
            document.getElementById('clock').innerText = now.toLocaleTimeString('en-GB', { hour12: false });
        }
        setInterval(updateClock, 1000);
        updateClock();

        // --- 6. 时间差计算器 ---
        function updateTimeSince() {
            const now = new Date();
            const targetDate = new Date('2026-02-06T00:00:00');
            
            // 计算时间差
            const diffInMilliseconds = now - targetDate;
            const diffInSeconds = Math.floor(diffInMilliseconds / 1000);
            
            // 计算时、分、秒（取绝对值）
            const absDiffInSeconds = Math.abs(diffInSeconds);
            const hours = Math.floor(absDiffInSeconds / (60 * 60));
            const remainingSecondsAfterHours = absDiffInSeconds % (60 * 60);
            const minutes = Math.floor(remainingSecondsAfterHours / 60);
            const seconds = remainingSecondsAfterHours % 60;
            
            // 确定符号
            const sign = diffInSeconds < 0 ? '-' : '';
            
            // 格式化显示
            const timeSinceElement = document.getElementById('time-since');
            timeSinceElement.innerText = `${sign}${hours}h ${minutes}m ${seconds}s`;
        }
        setInterval(updateTimeSince, 1000);
        updateTimeSince();
