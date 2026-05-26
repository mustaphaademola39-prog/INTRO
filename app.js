document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const authCard = document.getElementById('authCard');
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    
    // Desktop Panel Switches
    const signUpBtn = document.getElementById('signUpBtn');
    const signInBtn = document.getElementById('signInBtn');
    
    // Mobile Link Panel Switches
    const mobileSignUpLink = document.getElementById('mobileSignUpLink');
    const mobileSignInLink = document.getElementById('mobileSignInLink');
    
    const signInContainer = document.querySelector('.sign-in-container');
    const signUpContainer = document.querySelector('.sign-up-container');
    
    // Forms
    const signInForm = document.getElementById('signInForm');
    const signUpForm = document.getElementById('signUpForm');
    
    // Password toggles
    const passwordToggleButtons = document.querySelectorAll('.password-toggle-btn');
    
    // Toast Notification Container
    const toastContainer = document.getElementById('toastContainer');

    /* ==========================================================================
       THEME SYSTEM (PERSISTENT & SYSTEM PREFERENCE INITIALIZATION)
       ========================================================================== */
    const initTheme = () => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-mode');
        } else if (savedTheme === 'light') {
            document.body.classList.remove('dark-mode');
        } else {
            // Check system preferences if no saved choice
            const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (systemPrefersDark) {
                document.body.classList.add('dark-mode');
            }
        }
    };

    const toggleTheme = () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        showToast(
            isDark ? 'Dark Mode Activated' : 'Light Mode Activated', 
            `Successfully switched to the ${isDark ? 'dark' : 'light'} visual profile.`,
            'success',
            2000
        );
    };

    themeToggleBtn.addEventListener('click', toggleTheme);
    initTheme();

    /* ==========================================================================
       PANEL SWITCHING (SLIDES ON DESKTOP, FADES/STACKS ON MOBILE)
       ========================================================================== */
    
    // Handle initial state setup for Mobile
    const initLayout = () => {
        if (window.innerWidth <= 768) {
            signInContainer.classList.add('mobile-active');
            signUpContainer.classList.remove('mobile-active');
        } else {
            signInContainer.classList.remove('mobile-active');
            signUpContainer.classList.remove('mobile-active');
        }
    };

    // Desktop transitions
    signUpBtn.addEventListener('click', () => {
        authCard.classList.add('right-panel-active');
    });

    signInBtn.addEventListener('click', () => {
        authCard.classList.remove('right-panel-active');
    });

    // Mobile transitions
    mobileSignUpLink.addEventListener('click', () => {
        signInContainer.classList.remove('mobile-active');
        signUpContainer.classList.add('mobile-active');
    });

    mobileSignInLink.addEventListener('click', () => {
        signUpContainer.classList.remove('mobile-active');
        signInContainer.classList.add('mobile-active');
    });

    window.addEventListener('resize', initLayout);
    initLayout(); // Initial run

    /* ==========================================================================
       PASSWORD VISIBILITY TOGGLING
       ========================================================================== */
    passwordToggleButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            // Prevent form triggers
            const wrapper = btn.closest('.input-wrapper');
            const input = wrapper.querySelector('input');
            const eyeIcon = btn.querySelector('.eye-icon');
            const eyeOffIcon = btn.querySelector('.eye-off-icon');

            if (input.type === 'password') {
                input.type = 'text';
                eyeIcon.style.display = 'none';
                eyeOffIcon.style.display = 'block';
            } else {
                input.type = 'password';
                eyeIcon.style.display = 'block';
                eyeOffIcon.style.display = 'none';
            }
        });
    });

    /* ==========================================================================
       FORM VALIDATION LOGIC
       ========================================================================== */
    
    // Helper validation checkers
    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const validateInput = (input) => {
        const wrapper = input.closest('.input-wrapper');
        let isValid = true;

        if (input.required && !input.value.trim()) {
            isValid = false;
        }

        // Email validation checks
        if (isValid && input.type === 'email') {
            isValid = isValidEmail(input.value.trim());
        }

        // Length validation for Sign Up password
        if (isValid && input.id === 'regPassword') {
            isValid = input.value.length >= 8;
        }

        // Confirm Password Match Check
        if (isValid && input.id === 'regConfirmPassword') {
            const passwordInput = document.getElementById('regPassword');
            isValid = input.value === passwordInput.value;
        }

        // Terms and conditions validation check
        if (input.type === 'checkbox') {
            const checkboxWrapper = input.closest('.custom-checkbox');
            isValid = input.checked;
        }

        // Apply error classes
        if (!isValid) {
            if (input.type === 'checkbox') {
                input.classList.add('invalid-checkbox'); // For custom checkbox styles
            } else {
                wrapper.classList.add('invalid');
            }
        } else {
            if (input.type === 'checkbox') {
                input.classList.remove('invalid-checkbox');
            } else {
                wrapper.classList.remove('invalid');
            }
        }

        return isValid;
    };

    // Attach real-time input validation on input & blur events
    const setupRealTimeValidation = (form) => {
        const inputs = form.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('blur', () => validateInput(input));
            
            // For real-time updates when corrected
            input.addEventListener('input', () => {
                const wrapper = input.closest('.input-wrapper');
                if (wrapper && wrapper.classList.contains('invalid')) {
                    validateInput(input);
                }
            });
        });
    };

    setupRealTimeValidation(signInForm);
    setupRealTimeValidation(signUpForm);

    /* ==========================================================================
       SUBMIT HANDLERS & MOCK AUTH SIMULATION
       ========================================================================== */
    
    // Sign In Submission
    signInForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const inputs = signInForm.querySelectorAll('input:not([type="checkbox"])');
        let formValid = true;

        inputs.forEach(input => {
            if (!validateInput(input)) {
                formValid = false;
            }
        });

        if (!formValid) {
            triggerShake(signInForm);
            showToast('Authentication Error', 'Please check your inputs and try again.', 'error');
            return;
        }

        // Simulating login request
        const email = document.getElementById('loginEmail').value;
        const rememberMe = document.getElementById('loginRemember').checked;
        simulateLoading(signInForm, () => {
            showToast(
                'Access Granted', 
                `Welcome back! Authenticated as ${email}. ${rememberMe ? '(Remember me saved)' : ''}`, 
                'success'
            );
            signInForm.reset();
            // Reset input classes
            inputs.forEach(input => {
                input.closest('.input-wrapper').classList.remove('invalid');
            });
        });
    });

    // Sign Up Submission
    signUpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const inputs = signUpForm.querySelectorAll('input');
        let formValid = true;

        inputs.forEach(input => {
            if (!validateInput(input)) {
                formValid = false;
            }
        });

        if (!formValid) {
            triggerShake(signUpForm);
            showToast('Registration Refused', 'Please complete the registration fields correctly.', 'error');
            return;
        }

        // Simulating sign up process
        const name = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        simulateLoading(signUpForm, () => {
            showToast(
                'Registration Complete', 
                `Greetings, ${name}! Your account for ${email} has been successfully registered.`, 
                'success'
            );
            signUpForm.reset();
            // Reset state and switch back to Sign In
            inputs.forEach(input => {
                const wrapper = input.closest('.input-wrapper');
                if (wrapper) wrapper.classList.remove('invalid');
            });
            
            // Switch back to Sign In form
            setTimeout(() => {
                if (window.innerWidth <= 768) {
                    signUpContainer.classList.remove('mobile-active');
                    signInContainer.classList.add('mobile-active');
                } else {
                    authCard.classList.remove('right-panel-active');
                }
            }, 600);
        });
    });

    // Error visual feedback: shake form
    const triggerShake = (form) => {
        form.classList.add('shake-animation');
        form.addEventListener('animationend', () => {
            form.classList.remove('shake-animation');
        }, { once: true });
    };

    // Simulate Server Loading states
    const simulateLoading = (form, callback) => {
        const submitBtn = form.querySelector('.submit-btn');
        const btnText = submitBtn.querySelector('.btn-text');
        const spinner = submitBtn.querySelector('.spinner');

        // Toggle state
        submitBtn.disabled = true;
        btnText.style.visibility = 'hidden';
        spinner.style.display = 'block';

        setTimeout(() => {
            // Restore state
            submitBtn.disabled = false;
            btnText.style.visibility = 'visible';
            spinner.style.display = 'none';
            callback();
        }, 1500);
    };

    /* ==========================================================================
       TOAST NOTIFICATION ENGINE
       ========================================================================== */
    const showToast = (title, message, type = 'success', duration = 4000) => {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        // Setup icons
        let iconMarkup = '';
        if (type === 'success') {
            iconMarkup = `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
        } else {
            iconMarkup = `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
        }

        toast.innerHTML = `
            <div class="toast-icon">
                ${iconMarkup}
            </div>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-msg">${message}</div>
            </div>
            <button class="toast-close" aria-label="Dismiss message">
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
            <div class="toast-progress"></div>
        `;

        toastContainer.appendChild(toast);

        // Toast Progress Bar Animation
        const progressBar = toast.querySelector('.toast-progress');
        progressBar.style.transition = `width ${duration}ms linear`;
        // Force reflow
        progressBar.offsetHeight; 
        progressBar.style.width = '0%';

        // Dismiss handlers
        const dismissToast = () => {
            toast.classList.add('removing');
            toast.addEventListener('transitionend', () => {
                toast.remove();
            });
        };

        const timerId = setTimeout(dismissToast, duration);

        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            clearTimeout(timerId);
            dismissToast();
        });
    };
});
