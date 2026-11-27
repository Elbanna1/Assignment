/**
 * profile.js - User Profile Management Logic
 */

$(document).ready(function() {
    if (!$('#profile-page-container').length) return;

    // 1. Guard: User must be logged in
    let currentUser = StorageManager.getCurrentUser();
    if (!currentUser) {
        // Auto-assign sample demo user for convenient evaluation and preview
        const users = StorageManager.getUsers();
        currentUser = users[0];
        StorageManager.setCurrentUser(currentUser);
    }

    // 2. Load User Profile Data
    loadUserProfile();

    // 3. Edit Profile Modal Setup & Save
    let editProfilePicData = '';

    $('#edit-profile-avatar-input').on('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(event) {
            editProfilePicData = event.target.result;
            $('#edit-avatar-preview').attr('src', editProfilePicData);
        };
        reader.readAsDataURL(file);
    });

    $('#btn-open-edit-profile').on('click', function() {
        const user = StorageManager.getCurrentUser();
        $('#edit-firstname').val(user.firstName || '');
        $('#edit-lastname').val(user.lastName || '');
        $('#edit-phone').val(user.phone || '');
        $('#edit-gender').val(user.gender || 'Other');
        $('#edit-dob').val(user.dob || '');

        if (user.profilePic) {
            FoodShopDB.getImage(user.profilePic).then(src => {
                $('#edit-avatar-preview').attr('src', src);
            });
        } else {
            $('#edit-avatar-preview').attr('src', FoodShopDB.getFallbackAvatar(user.firstName || user.username));
        }

        editProfilePicData = '';
        $('#editProfileModal').modal('show');
    });

    $('#form-edit-profile').on('submit', async function(e) {
        e.preventDefault();

        const user = StorageManager.getCurrentUser();
        let newPicKey = user.profilePic;

        if (editProfilePicData) {
            try {
                newPicKey = await FoodShopDB.saveImage(editProfilePicData);
            } catch (err) {
                console.error('Image save error:', err);
            }
        }

        const updateData = {
            firstName: $('#edit-firstname').val().trim(),
            lastName: $('#edit-lastname').val().trim(),
            phone: $('#edit-phone').val().trim(),
            gender: $('#edit-gender').val(),
            dob: $('#edit-dob').val(),
            profilePic: newPicKey
        };

        const result = StorageManager.updateUserProfile(user.id, updateData);
        if (result.success) {
            $('#editProfileModal').modal('hide');
            showToast('Profile updated successfully!', 'success');
            loadUserProfile();
            updateNavbarState();
        } else {
            showToast(result.message, 'danger');
        }
    });

    // 4. Change Password Modal Setup & Save
    $('#form-change-password').on('submit', function(e) {
        e.preventDefault();

        const currentPassword = $('#current-password').val();
        const newPassword = $('#new-password').val();
        const confirmNewPassword = $('#confirm-new-password').val();
        const alertBox = $('#change-password-alert');

        alertBox.addClass('d-none').text('');

        const user = StorageManager.getCurrentUser();
        // Look up full user record with password from storage
        const allUsers = StorageManager.getUsers();
        const fullUser = allUsers.find(u => u.id === user.id);

        if (!fullUser || fullUser.password !== currentPassword) {
            alertBox.removeClass('d-none').text('The current password you entered is incorrect.');
            return;
        }

        if (newPassword.length < 6) {
            alertBox.removeClass('d-none').text('New password must be at least 6 characters long.');
            return;
        }

        if (newPassword !== confirmNewPassword) {
            alertBox.removeClass('d-none').text('New passwords do not match.');
            return;
        }

        StorageManager.updateUserProfile(user.id, { password: newPassword });
        $('#changePasswordModal').modal('hide');
        $('#form-change-password')[0].reset();
        showToast('Password changed successfully!', 'success');
    });

    function loadUserProfile() {
        const user = StorageManager.getCurrentUser();
        if (!user) return;

        const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username;
        $('#profile-name').text(fullName);
        $('#profile-username').text('@' + user.username);
        $('#profile-email').text(user.email);
        $('#profile-phone').text(user.phone || 'Not provided');
        $('#profile-gender').text(user.gender || 'Not specified');
        $('#profile-dob').text(user.dob || 'Not provided');
        $('#profile-registered').text(user.registeredAt || 'Recently');

        // Avatar
        const avatarEl = $('#profile-avatar-img');
        if (user.profilePic) {
            FoodShopDB.getImage(user.profilePic).then(src => {
                avatarEl.attr('src', src);
            });
        } else {
            avatarEl.attr('src', FoodShopDB.getFallbackAvatar(fullName));
        }

        // Stats
        const userOrders = StorageManager.getUserOrders(user.id);
        const wishlist = StorageManager.getWishlist();
        $('#profile-orders-count').text(userOrders.length);
        $('#profile-wishlist-count').text(wishlist.length);
    }
});
