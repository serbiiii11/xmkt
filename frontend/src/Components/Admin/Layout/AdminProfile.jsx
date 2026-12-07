import React, { Fragment, useState, useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import Loader from '../../Layout/Loader'
import MetaData from '../../Layout/MetaData'
import { FaRegUser } from "react-icons/fa";
import { MdOutlineShoppingBag, MdSettings } from "react-icons/md";
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getToken } from '../../Utils/helpers';
import '../../../Styles/profile.css'

const Profile = () => {
    const [loading, setLoading] = useState(true)
    const [user, setUser] = useState('')
    const [avatarUrl, setAvatarUrl] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const fileInputRef = useRef(null);

    const handleAvatarUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file', {
                position: 'bottom-center'
            });
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size should be less than 5MB', {
                position: 'bottom-center'
            });
            return;
        }

        const formData = new FormData();
        formData.append('avatar', file);

        const config = {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${getToken()}`
            }
        }

        try {
            const { data } = await axios.put(`${import.meta.env.VITE_API}/me/update`, formData, config);
            
            if (data.success) {
                toast.success('Avatar updated successfully', {
                    position: 'bottom-center'
                });
                if (data.user.avatar && data.user.avatar.length > 0) {
                    setAvatarUrl(data.user.avatar[0].url);
                }
                getProfile();
            } else {
                toast.error(data.message || 'Failed to upload avatar', {
                    position: 'bottom-center'
                });
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Failed to upload avatar';
            toast.error(errorMessage, {
                position: 'bottom-center'
            });
        }
    };

    const handleImageClick = () => {
        fileInputRef.current.click();
    };

    const getProfile = async () => {
        const config = {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        }
        try {
            const { data } = await axios.get(`${import.meta.env.VITE_API}/me`, config)
            setUser(data.user)

            if (data.user.avatar && Array.isArray(data.user.avatar) && data.user.avatar.length > 0) {
                setAvatarUrl(data.user.avatar[0].url)
            } else {
                const displayName = data.user.first_name
                    ? `${data.user.first_name} ${data.user.last_name}`.trim()
                    : data.user.email.split('@')[0];
                setAvatarUrl(`https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&size=512&background=E10600&color=fff`)
            }
            setLoading(false)
        } catch (error) {
            toast.error("Failed to load profile", {
                position: 'bottom-center'
            })
            setLoading(false)
        }
    }

    useEffect(() => {
        getProfile()
    }, [])

    return (
        <>
            {loading ? <Loader /> : (
                <>
                    <MetaData title={'Your Profile'} />
                    <div className="admin-layout">
                        <button 
                            className="sidebar-toggle-btn"
                            onClick={() => {}}
                        >
                            <i className="fa fa-bars"></i>
                        </button>

                        <div className="admin-content">
                            <div className="admin-profile-main-wrapper">
                                {/* Header with Avatar */}
                                <div className="admin-profile-header">
                                    <div className="profile-avatar-section">
                                        <div className="profile-avatar-container" onClick={handleImageClick}>
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                onChange={handleAvatarUpload}
                                                accept="image/*"
                                                style={{ display: 'none' }}
                                            />
                                            <img
                                                className='profile-avatar-image'
                                                src={avatarUrl}
                                                alt="User Avatar"
                                            />
                                            <div className="profile-avatar-overlay">
                                                <span className="profile-avatar-icon">📷</span>
                                            </div>
                                        </div>
                                        <div className="profile-welcome-text">
                                            <p className="profile-welcome-label">Welcome back,</p>
                                            <h2 className="profile-user-name">
                                                {user.first_name && user.last_name
                                                    ? `${user.first_name} ${user.last_name}`
                                                    : user.email?.split('@')[0] || 'User'}
                                            </h2>
                                        </div>
                                    </div>
                                </div>

                                {/* Tab Navigation */}
                                <div className="admin-profile-tabs">
                                    <button
                                        className={`profile-tab-button ${activeTab === 'overview' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('overview')}
                                    >
                                        👤 Profile Overview
                                    </button>
                                    <button
                                        className={`profile-tab-button ${activeTab === 'settings' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('settings')}
                                    >
                                        ⚙️ Settings
                                    </button>
                                </div>

                                {/* Tab Content */}
                                <div className="admin-profile-content">
                                    {activeTab === 'overview' ? (
                                        <AccountOverview user={user} getProfile={getProfile} />
                                    ) : (
                                        <Settings user={user} getProfile={getProfile} />
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </>
    )
}

const AccountOverview = ({ user, getProfile }) => {
    const [isEditing, setIsEditing] = useState(false);
    const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm({
        defaultValues: {
            first_name: '',
            last_name: '',
            email: '',
            birthday: '',
            gender: ''
        }
    });

    useEffect(() => {
        if (user) {
            setValue('first_name', user.first_name || '');
            setValue('last_name', user.last_name || '');
            setValue('email', user.email || '');
            setValue('birthday', user.birthday || '');
            setValue('gender', user.gender || '');
        }
    }, [user, setValue]);

    const onSubmit = async (formData) => {
        const config = {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        }
        try {
            const { data } = await axios.put(`${import.meta.env.VITE_API}/me/update`, formData, config);
            toast.success('Profile updated successfully', {
                position: 'bottom-center'
            });
            setIsEditing(false);
            getProfile();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error updating profile', {
                position: 'bottom-center'
            });
        }
    };

    const handleCancel = () => {
        reset({
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            email: user.email || '',
            birthday: user.birthday || '',
            gender: user.gender || ''
        });
        setIsEditing(false);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Not set';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    return (
        <div className="admin-profile-tab-content">
            {!isEditing ? (
                <div className="profile-info-card">
                    <div className="profile-info-row">
                        <span className="profile-info-label">First Name</span>
                        <span className="profile-info-value">{user.first_name || 'Not set'}</span>
                    </div>
                    <div className="profile-info-row">
                        <span className="profile-info-label">Last Name</span>
                        <span className="profile-info-value">{user.last_name || 'Not set'}</span>
                    </div>
                    <div className="profile-info-row">
                        <span className="profile-info-label">Email Address</span>
                        <span className="profile-info-value">{user.email}</span>
                    </div>
                    <div className="profile-info-row">
                        <span className="profile-info-label">Birthday</span>
                        <span className="profile-info-value">{user.birthday || 'Not set'}</span>
                    </div>
                    <div className="profile-info-row">
                        <span className="profile-info-label">Gender</span>
                        <span className="profile-info-value">{user.gender || 'Not set'}</span>
                    </div>
                    <div className="profile-info-row">
                        <span className="profile-info-label">Account Status</span>
                        <span className="profile-info-value profile-status-badge">{user.status}</span>
                    </div>
                    <div className="profile-info-row">
                        <span className="profile-info-label">Joined On</span>
                        <span className="profile-info-value">{formatDate(user.createdAt)}</span>
                    </div>
                    <div className="profile-action-buttons">
                        <button className="profile-edit-button" onClick={() => setIsEditing(true)}>
                            ✏️ Edit Profile
                        </button>
                    </div>
                </div>
            ) : (
                <form className="profile-edit-form" onSubmit={handleSubmit(onSubmit)}>
                    <div className="profile-form-group">
                        <label className="profile-form-label">First Name</label>
                        <input
                            type="text"
                            className="profile-form-input"
                            placeholder="Enter your first name"
                            {...register('first_name', {
                                minLength: {
                                    value: 2,
                                    message: 'First name must be at least 2 characters'
                                },
                                maxLength: {
                                    value: 50,
                                    message: 'First name must not exceed 50 characters'
                                },
                                pattern: {
                                    value: /^[a-zA-Z\s'-]+$/,
                                    message: 'First name can only contain letters, spaces, hyphens and apostrophes'
                                }
                            })}
                        />
                        {errors.first_name && (
                            <span className="profile-error-message">{errors.first_name.message}</span>
                        )}
                    </div>

                    <div className="profile-form-group">
                        <label className="profile-form-label">Last Name</label>
                        <input
                            type="text"
                            className="profile-form-input"
                            placeholder="Enter your last name"
                            {...register('last_name', {
                                minLength: {
                                    value: 2,
                                    message: 'Last name must be at least 2 characters'
                                },
                                maxLength: {
                                    value: 50,
                                    message: 'Last name must not exceed 50 characters'
                                },
                                pattern: {
                                    value: /^[a-zA-Z\s'-]+$/,
                                    message: 'Last name can only contain letters, spaces, hyphens and apostrophes'
                                }
                            })}
                        />
                        {errors.last_name && (
                            <span className="profile-error-message">{errors.last_name.message}</span>
                        )}
                    </div>

                    <div className="profile-form-group">
                        <label className="profile-form-label">Email Address *</label>
                        <input
                            type="email"
                            className="profile-form-input"
                            disabled
                            style={{ opacity: 0.6, cursor: 'not-allowed' }}
                            {...register('email')}
                        />
                        <small className="profile-form-hint">
                            Email cannot be changed
                        </small>
                    </div>

                    <div className="profile-form-group">
                        <label className="profile-form-label">Birthday</label>
                        <input
                            type="date"
                            className="profile-form-input"
                            {...register('birthday', {
                                validate: {
                                    notFuture: (value) => {
                                        if (!value) return true;
                                        return new Date(value) <= new Date() || 'Birthday cannot be in the future';
                                    },
                                    validAge: (value) => {
                                        if (!value) return true;
                                        const birthDate = new Date(value);
                                        const today = new Date();
                                        const age = today.getFullYear() - birthDate.getFullYear();
                                        return age >= 13 || 'You must be at least 13 years old';
                                    }
                                }
                            })}
                        />
                        {errors.birthday && (
                            <span className="profile-error-message">{errors.birthday.message}</span>
                        )}
                    </div>

                    <div className="profile-form-group">
                        <label className="profile-form-label">Gender</label>
                        <select
                            className="profile-form-input"
                            {...register('gender')}
                        >
                            <option value="">Select gender</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                            <option value="prefer-not-to-say">Prefer not to say</option>
                        </select>
                    </div>

                    <div className="profile-form-buttons">
                        <button type="submit" className="profile-save-button">
                            💾 Save Changes
                        </button>
                        <button type="button" className="profile-cancel-button" onClick={handleCancel}>
                            ❌ Cancel
                        </button>
                    </div>
                </form>
            )}
        </div>
    )
}

const Settings = ({ user, getProfile }) => {
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const { register, handleSubmit, formState: { errors }, reset, watch } = useForm({
        defaultValues: {
            oldPassword: '',
            password: '',
            confirmPassword: ''
        }
    });

    const needsPasswordSetup = !user.password && user.authProvider === 'google';
    const password = watch('password');

    const onSubmit = async (formData) => {
        const config = {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        }

        try {
            let endpoint;
            let payload;

            if (needsPasswordSetup) {
                const { getAuth } = await import('firebase/auth');
                const auth = getAuth();
                const currentUser = auth.currentUser;
                
                if (!currentUser) {
                    toast.error('Please login again to set password', {
                        position: 'bottom-center'
                    });
                    return;
                }
                
                const firebaseToken = await currentUser.getIdToken();
                
                endpoint = `${import.meta.env.VITE_API}/password/set`;
                payload = { 
                    password: formData.password,
                    token: firebaseToken
                };
            } else {
                endpoint = `${import.meta.env.VITE_API}/password/update`;
                payload = {
                    oldPassword: formData.oldPassword,
                    password: formData.password
                };
            }

            const { data } = await axios.put(endpoint, payload, config);

            toast.success(data.message || 'Password updated successfully', {
                position: 'bottom-center'
            });
            
            reset();
            setShowPasswordForm(false);
            getProfile();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error updating password', {
                position: 'bottom-center'
            });
        }
    };

    return (
        <div className="admin-profile-tab-content">
            {!showPasswordForm ? (
                <div className="profile-settings-card">
                    <button
                        className="profile-settings-action-button"
                        onClick={() => setShowPasswordForm(true)}
                    >
                        <span>🔐 {needsPasswordSetup ? 'Set Password' : 'Change Password'}</span>
                    </button>
                </div>
            ) : (
                <form className="profile-edit-form" onSubmit={handleSubmit(onSubmit)}>
                    {!needsPasswordSetup && (
                        <div className="profile-form-group">
                            <label className="profile-form-label">Current Password *</label>
                            <input
                                type="password"
                                className="profile-form-input"
                                placeholder="Enter your current password"
                                {...register('oldPassword', {
                                    required: 'Current password is required'
                                })}
                            />
                            {errors.oldPassword && (
                                <span className="profile-error-message">{errors.oldPassword.message}</span>
                            )}
                        </div>
                    )}

                    <div className="profile-form-group">
                        <label className="profile-form-label">New Password *</label>
                        <input
                            type="password"
                            className="profile-form-input"
                            placeholder="Enter new password (min 6 characters)"
                            {...register('password', {
                                required: 'New password is required',
                                minLength: {
                                    value: 6,
                                    message: 'Password must be at least 6 characters'
                                },
                                maxLength: {
                                    value: 128,
                                    message: 'Password must not exceed 128 characters'
                                },
                                pattern: {
                                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                                    message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
                                }
                            })}
                        />
                        {errors.password && (
                            <span className="profile-error-message">{errors.password.message}</span>
                        )}
                    </div>

                    <div className="profile-form-group">
                        <label className="profile-form-label">Confirm New Password *</label>
                        <input
                            type="password"
                            className="profile-form-input"
                            placeholder="Confirm your new password"
                            {...register('confirmPassword', {
                                required: 'Please confirm your password',
                                validate: (value) => value === password || 'Passwords do not match'
                            })}
                        />
                        {errors.confirmPassword && (
                            <span className="profile-error-message">{errors.confirmPassword.message}</span>
                        )}
                    </div>

                    <div className="profile-form-buttons">
                        <button type="submit" className="profile-save-button">
                            💾 {needsPasswordSetup ? 'Set Password' : 'Update Password'}
                        </button>
                        <button
                            type="button"
                            className="profile-cancel-button"
                            onClick={() => {
                                setShowPasswordForm(false);
                                reset();
                            }}
                        >
                            ❌ Cancel
                        </button>
                    </div>
                </form>
            )}
        </div>
    )
}

export default Profile