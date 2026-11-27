/**
 * auth.js - Front-End Simulated Authentication & Form Validation
 */

$(document).ready(function() {
    // -------------------------------------------------------------
    // 1. Password Visibility Toggle
    // -------------------------------------------------------------
    $('.btn-toggle-password').on('click', function() {
        const input = $(this).closest('.input-group').find('input');
        const icon = $(this).find('i');
        if (input.attr('type') === 'password') {
            input.attr('type', 'text');
            icon.removeClass('bi-eye').addClass('bi-eye-slash');
        } else {
            input.attr('type', 'password');
            icon.removeClass('bi-eye-slash').addClass('bi-eye');
        }
    });

    // -------------------------------------------------------------
    // 2. Login Page Logic
    // -------------------------------------------------------------
    if ($('#login-form').length) {
        // Quick Fill Demo User Helper
        $('#btn-fill-demo-user').on('click', function(e) {
            e.preventDefault();
            $('#login-identifier').val('user');
            $('#login-password').val('user123');
            showToast('Demo credentials entered: user / user123', 'info');
        });

        $('#login-form').on('submit', function(e) {
            e.preventDefault();

            const identifier = $('#login-identifier').val().trim();
            const password = $('#login-password').val();
            const alertBox = $('#login-alert');

            alertBox.addClass('d-none').text('');

            if (!identifier || !password) {
                alertBox.removeClass('d-none').text('Please enter both username/email and password.');
                return;
            }

            // Admin can also sign in from the normal login form -> opens the dashboard on index.html
            if (identifier === 'admin' && password === 'admin123') {
                StorageManager.setAdminSession('admin');
                showToast('Welcome, Administrator!', 'success');
                setTimeout(() => { window.location.href = 'index.html#admin'; }, 800);
                return;
            }

            const user = StorageManager.findUserByUsernameOrEmail(identifier);
            if (!user || user.password !== password) {
                alertBox.removeClass('d-none').text('Invalid username/email or password. Please try again.');
                return;
            }

            // Success: establish session
            StorageManager.setCurrentUser(user);
            showToast(`Welcome back, ${user.firstName || user.username}!`, 'success');

            // Redirect to redirect parameter or home page
            const urlParams = new URLSearchParams(window.location.search);
            const redirectUrl = urlParams.get('redirect') || 'index.html';

            setTimeout(() => {
                window.location.href = redirectUrl;
            }, 800);
        });
    }

    // -------------------------------------------------------------
    // 3. Register Page Logic
    // -------------------------------------------------------------
    if ($('#register-form').length) {
        let uploadedProfilePic = '';

        // Profile Picture File Reader with Live Preview
        $('#reg-avatar').on('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;

            if (!file.type.startsWith('image/')) {
                showToast('Please select a valid image file (PNG, JPG, JPEG, WEBP).', 'danger');
                $(this).val('');
                return;
            }

            const reader = new FileReader();
            reader.onload = function(event) {
                uploadedProfilePic = event.target.result;
                $('#reg-avatar-preview').attr('src', uploadedProfilePic).removeClass('d-none');
            };
            reader.readAsDataURL(file);
        });

        $('#register-form').on('submit', async function(e) {
            e.preventDefault();

            const firstName = $('#reg-firstname').val().trim();
            const lastName = $('#reg-lastname').val().trim();
            const username = $('#reg-username').val().trim();
            const email = $('#reg-email').val().trim();
            const password = $('#reg-password').val();
            const confirmPassword = $('#reg-confirm-password').val();
            const phone = $('#reg-phone').val().trim();
            const gender = $('#reg-gender').val();
            const dob = $('#reg-dob').val();
            const alertBox = $('#register-alert');

            alertBox.addClass('d-none').text('');

            // Validation checks
            if (!firstName || !lastName || !username || !email || !password || !confirmPassword) {
                alertBox.removeClass('d-none').text('Please fill in all required fields marked with *.');
                return;
            }

            if (username.length < 3) {
                alertBox.removeClass('d-none').text('Username must be at least 3 characters long.');
                return;
            }

            if (password.length < 6) {
                alertBox.removeClass('d-none').text('Password must be at least 6 characters long.');
                return;
            }

            if (password !== confirmPassword) {
                alertBox.removeClass('d-none').text('Passwords do not match. Please verify your password.');
                return;
            }

            // Save image to IndexedDB to avoid LocalStorage quota limits
            let profilePicKey = '';
            if (uploadedProfilePic) {
                try {
                    profilePicKey = await FoodShopDB.saveImage(uploadedProfilePic);
                } catch (err) {
                    profilePicKey = '';
                }
            }

            const result = StorageManager.registerUser({
                firstName,
                lastName,
                username,
                email,
                password,
                phone,
                gender,
                dob,
                profilePic: profilePicKey
            });

            if (!result.success) {
                alertBox.removeClass('d-none').text(result.message);
                return;
            }

            // Automatically log in newly registered user
            StorageManager.setCurrentUser(result.user);
            showToast('Account created successfully! Redirecting...', 'success');

            const urlParams = new URLSearchParams(window.location.search);
            const redirectUrl = urlParams.get('redirect') || 'profile.html';

            setTimeout(() => {
                window.location.href = redirectUrl;
            }, 1000);
        });
    }

    // -------------------------------------------------------------
    // 4. Forgot Password Simulation Logic
    // -------------------------------------------------------------
    if ($('#forgot-password-form').length) {
        $('#forgot-password-form').on('submit', function(e) {
            e.preventDefault();
            const email = $('#reset-email').val().trim();

            if (!email) {
                showToast('Please enter your email or username.', 'warning');
                return;
            }

            $('#reset-form-container').addClass('d-none');
            $('#reset-success-container').removeClass('d-none');
            $('#sent-to-email').text(email);
        });
    }
});
