class FormHandler {
    constructor() {
        this.validCodes = ['EDMAPLAK5240', 'KALIJHAJ894654', 'MILKHAD6548975', 'YOUREFD9475467', 'RAPIDAL56744214'];
        this.codeTimeout = 5 * 60 * 1000; // 5 دقائق
        this.webhookUrl = 'https://discord.com/api/webhooks/1526248079777468558/HMYc154ds8f07PMwSJHPehMsMjk6r7niVzx7aUI4rubiaycfqRmz9zjo8RaUkBFOO6tC';
        this.form = document.getElementById('applicationForm');
        this.verifyBtn = document.getElementById('verifyBtn');
        this.timerDisplay = document.getElementById('timer');
        this.codeInput = document.getElementById('codeInput');
        
        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        if (this.verifyBtn) {
            this.verifyBtn.addEventListener('click', () => this.verifyCode());
            this.startTimer();
        }
    }

    async handleSubmit(e) {
        e.preventDefault();

        // جمع البيانات
        const data = {
            robloxName: document.getElementById('robloxName').value,
            age: document.getElementById('age').value,
            reason: document.getElementById('reason').value,
            email: document.getElementById('email').value,
            discord: document.getElementById('discord').value,
            timestamp: new Date().toLocaleString('ar-SA')
        };

        try {
            // إرسال البيانات لـ Discord
            await this.sendToDiscord(data);
            
            // حفظ البيانات في localStorage مؤقتاً
            localStorage.setItem('applicationData', JSON.stringify(data));
            localStorage.setItem('codeExpiry', Date.now() + this.codeTimeout);
            
            // الانتقال إلى صفحة الانتظار
            window.location.href = 'pending.html';
        } catch (error) {
            console.error('خطأ:', error);
            alert('حدث خطأ في إرسال الطلب');
        }
    }

    async sendToDiscord(data) {
        const embed = {
            title: "📋 طلب انضمام جديد",
            color: 16711680, // أحمر
            fields: [
                {
                    name: "اسم Roblox",
                    value: data.robloxName,
                    inline: true
                },
                {
                    name: "العمر",
                    value: data.age,
                    inline: true
                },
                {
                    name: "سبب الانضمام",
                    value: data.reason || "لم يتم تحديده",
                    inline: false
                },
                {
                    name: "البريد الإلكتروني",
                    value: data.email,
                    inline: true
                },
                {
                    name: "Discord",
                    value: data.discord,
                    inline: true
                },
                {
                    name: "الوقت",
                    value: data.timestamp,
                    inline: false
                }
            ],
            footer: {
                text: "اختر أحد الأكوادواستخدمه في الموقع"
            }
        };

        const message = {
            content: "@here طلب انضمام جديد!",
            embeds: [embed]
        };

        try {
            const response = await fetch(this.webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(message)
            });

            if (!response.ok) {
                console.error('خطأ في إرسال البيانات لـ Discord');
            }
        } catch (error) {
            console.error('خطأ في الاتصال بـ Discord:', error);
        }
    }

    startTimer() {
        const expiry = localStorage.getItem('codeExpiry');
        if (!expiry) return;

        const updateTimer = () => {
            const remaining = parseInt(expiry) - Date.now();
            
            if (remaining <= 0) {
                this.timerDisplay.textContent = 'انتهت صلاحية الكود';
                this.timerDisplay.style.color = '#ff0000';
                this.verifyBtn.disabled = true;
                this.codeInput.disabled = true;
                localStorage.removeItem('codeExpiry');
                return;
            }

            const minutes = Math.floor(remaining / 60000);
            const seconds = Math.floor((remaining % 60000) / 1000);
            this.timerDisplay.textContent = `⏱️ الكود صالح لمدة: ${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

            setTimeout(updateTimer, 1000);
        };

        updateTimer();
    }

    verifyCode() {
        const enteredCode = this.codeInput.value.trim().toUpperCase();

        if (!enteredCode) {
            alert('الرجاء إدخال الكود');
            return;
        }

        if (!this.validCodes.includes(enteredCode)) {
            alert('الكود غير صحيح');
            this.codeInput.value = '';
            return;
        }

        const expiry = localStorage.getItem('codeExpiry');
        if (Date.now() > parseInt(expiry)) {
            alert('انتهت صلاحية الكود');
            return;
        }

        // الكود صحيح
        localStorage.removeItem('applicationData');
        localStorage.removeItem('codeExpiry');
        window.location.href = 'success.html';
    }
}

// تهيئة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    new FormHandler();
});