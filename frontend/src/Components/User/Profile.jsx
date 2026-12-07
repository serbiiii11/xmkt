import React, { Fragment, useState, useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import Loader from '../Layout/Loader'
import MetaData from '../Layout/MetaData'
import { FaRegUser } from "react-icons/fa";
import { MdOutlineShoppingBag, MdSettings, MdArrowBack } from "react-icons/md";
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getToken } from '../Utils/helpers';
import '../../Styles/user-profile.css'

const Profile = () => {
    const [loading, setLoading] = useState(true)
    const [user, setUser] = useState('')
    const [avatarUrl, setAvatarUrl] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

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
                setAvatarUrl(`https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&size=512&background=1e40af&color=fff`)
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
                    <div className="user-profile-container">
                        {user.role === 'admin' && (
                            <button 
                                className="user-profile-back-btn"
                                onClick={() => navigate('/dashboard')}
                                title="Back to Dashboard"
                            >
                                <MdArrowBack size={18} />
                                Back to Dashboard
                            </button>
                        )}

                        {/* Hero Card */}
                        <div className="user-profile-hero">
                            <div className="user-profile-background"></div>
                            <div className="user-profile-header">
                                <div className="user-profile-avatar-wrapper">
                                    <div className="user-profile-avatar" onClick={handleImageClick}>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleAvatarUpload}
                                            accept="image/*"
                                            style={{ display: 'none' }}
                                        />
                                        <img
                                            src={avatarUrl}
                                            alt="User Avatar"
                                        />
                                        <div className="user-profile-avatar-overlay">
                                            <span>📷</span>
                                        </div>
                                    </div>
                                    <div className="user-profile-status"></div>
                                </div>
                                <div className="user-profile-info">
                                    <h1 className="user-profile-name">
                                        {user.first_name && user.last_name
                                            ? `${user.first_name} ${user.last_name}`
                                            : user.email?.split('@')[0] || 'User'}
                                    </h1>
                                    <p className="user-profile-email">{user.email}</p>
                                    <div className="user-profile-badges">
                                        <span className="user-profile-badge user-badge">👤 User</span>
                                        <span className={`user-profile-badge status-badge ${user.status?.toLowerCase()}`}>
                                            {user.status === 'active' ? '🟢' : '🔴'} {user.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="user-profile-tabs">
                            <button
                                className={`user-profile-tab ${activeTab === 'overview' ? 'active' : ''}`}
                                onClick={() => setActiveTab('overview')}
                            >
                                <span>👤</span> Profile Overview
                            </button>
                            <button
                                className={`user-profile-tab ${activeTab === 'settings' ? 'active' : ''}`}
                                onClick={() => setActiveTab('settings')}
                            >
                                <span>⚙️</span> Settings
                            </button>
                        </div>

                        {/* Content */}
                        <div className="user-profile-content">
                            {activeTab === 'overview' ? (
                                <AccountOverview user={user} getProfile={getProfile} />
                            ) : (
                                <Settings user={user} getProfile={getProfile} />
                            )}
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
        <div className="user-profile-tab-content">
            {!isEditing ? (
                <div className="user-profile-info-card">
                    <div className="user-profile-info-row">
                        <span className="user-profile-info-label">First Name</span>
                        <span className="user-profile-info-value">{user.first_name || 'Not set'}</span>
                    </div>
                    <div className="user-profile-info-row">
                        <span className="user-profile-info-label">Last Name</span>
                        <span className="user-profile-info-value">{user.last_name || 'Not set'}</span>
                    </div>
                    <div className="user-profile-info-row">
                        <span className="user-profile-info-label">Email Address</span>
                        <span className="user-profile-info-value">{user.email}</span>
                    </div>
                    <div className="user-profile-info-row">
                        <span className="user-profile-info-label">Birthday</span>
                        <span className="user-profile-info-value">{user.birthday || 'Not set'}</span>
                    </div>
                    <div className="user-profile-info-row">
                        <span className="user-profile-info-label">Gender</span>
                        <span className="user-profile-info-value">{user.gender || 'Not set'}</span>
                    </div>
                    <div className="user-profile-info-row">
                        <span className="user-profile-info-label">Account Status</span>
                        <span className="user-profile-status-badge">{user.status}</span>
                    </div>
                    <div className="user-profile-info-row">
                        <span className="user-profile-info-label">Joined On</span>
                        <span className="user-profile-info-value">{formatDate(user.createdAt)}</span>
                    </div>
                    <div className="user-profile-action-buttons">
                        <button className="user-profile-edit-btn" onClick={() => setIsEditing(true)}>
                            ✏️ Edit Profile
                        </button>
                    </div>
                </div>
            ) : (
                <form className="user-profile-edit-form" onSubmit={handleSubmit(onSubmit)}>
                    <div className="user-profile-form-group">
                        <label className="user-profile-form-label">First Name</label>
                        <input
                            type="text"
                            className="user-profile-form-input"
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
                            <span className="user-profile-error">{errors.first_name.message}</span>
                        )}
                    </div>

                    <div className="user-profile-form-group">
                        <label className="user-profile-form-label">Last Name</label>
                        <input
                            type="text"
                            className="user-profile-form-input"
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
                            <span className="user-profile-error">{errors.last_name.message}</span>
                        )}
                    </div>

                    <div className="user-profile-form-group">
                        <label className="user-profile-form-label">Email Address *</label>
                        <input
                            type="email"
                            className="user-profile-form-input"
                            disabled
                            {...register('email')}
                        />
                        <small className="user-profile-form-hint">
                            Email cannot be changed
                        </small>
                    </div>

                    <div className="user-profile-form-group">
                        <label className="user-profile-form-label">Birthday</label>
                        <input
                            type="date"
                            className="user-profile-form-input"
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
                            <span className="user-profile-error">{errors.birthday.message}</span>
                        )}
                    </div>

                    <div className="user-profile-form-group">
                        <label className="user-profile-form-label">Gender</label>
                        <select
                            className="user-profile-form-input"
                            {...register('gender')}
                        >
                            <option value="">Select gender</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                            <option value="prefer-not-to-say">Prefer not to say</option>
                        </select>
                    </div>

                    <div className="user-profile-form-buttons">
                        <button type="submit" className="user-profile-save-btn">
                            💾 Save Changes
                        </button>
                        <button type="button" className="user-profile-cancel-btn" onClick={handleCancel}>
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
    const [showDeactivateForm, setShowDeactivateForm] = useState(false);
    const { register, handleSubmit, formState: { errors }, reset, watch } = useForm({
        defaultValues: {
            oldPassword: '',
            password: '',
            confirmPassword: ''
        }
    });

    const { register: registerDeactivate, handleSubmit: handleSubmitDeactivate, formState: { errors: deactivateErrors }, reset: resetDeactivate } = useForm({
        defaultValues: {
            currentPassword: ''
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

    const onDeactivateSubmit = async (formData) => {
        const config = {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        }

        try {
            const { data } = await axios.put(
                `${import.meta.env.VITE_API}/me/deactivate`,
                { currentPassword: formData.currentPassword },
                config
            );

            toast.success(data.message || 'Account deactivated successfully', {
                position: 'bottom-center'
            });
            
            resetDeactivate();
            setShowDeactivateForm(false);
            
            // Logout: Clear token and redirect to login page after deactivation
            setTimeout(() => {
                localStorage.removeItem('token');
                window.location.href = '/login';
            }, 2000);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error deactivating account', {
                position: 'bottom-center'
            });
        }
    };

    return (
        <div className="user-profile-tab-content">
            {!showPasswordForm && !showDeactivateForm ? (
                <div className="user-profile-settings-card">
                    <button
                        className="user-profile-settings-btn"
                        onClick={() => setShowPasswordForm(true)}
                    >
                        <MdSettings size={20} />
                        <span>{needsPasswordSetup ? 'Set Password' : 'Change Password'}</span>
                    </button>
                    
                    <button
                        className="user-profile-settings-btn danger"
                        onClick={() => setShowDeactivateForm(true)}
                        style={{ 
                            marginTop: '15px',
                            backgroundColor: 'transparent',
                            border: '2px solid #1e72dfff',
                            borderLeft: '4px solid #1e72dfff',
                            color: '#fca5a5'
                        }}
                    >
                        <MdSettings size={20} style={{ color: '#1e72dfff' }} />
                        <span>Deactivate Account</span>
                    </button>
                </div>
            ) : showPasswordForm ? (
                <form className="user-profile-edit-form" onSubmit={handleSubmit(onSubmit)}>
                    {!needsPasswordSetup && (
                        <div className="user-profile-form-group">
                            <label className="user-profile-form-label">Current Password *</label>
                            <input
                                type="password"
                                className="user-profile-form-input"
                                placeholder="Enter your current password"
                                {...register('oldPassword', {
                                    required: 'Current password is required'
                                })}
                            />
                            {errors.oldPassword && (
                                <span className="user-profile-error" style={{ color: '#fca5a5', fontSize: '13px', marginTop: '5px', display: 'block' }}>{errors.oldPassword.message}</span>
                            )}
                        </div>
                    )}

                    <div className="user-profile-form-group">
                        <label className="user-profile-form-label">New Password *</label>
                        <input
                            type="password"
                            className="user-profile-form-input"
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
                            <span className="user-profile-error" style={{ color: '#fca5a5', fontSize: '13px', marginTop: '5px', display: 'block' }}>{errors.password.message}</span>
                        )}
                    </div>

                    <div className="user-profile-form-group">
                        <label className="user-profile-form-label">Confirm New Password *</label>
                        <input
                            type="password"
                            className="user-profile-form-input"
                            placeholder="Confirm your new password"
                            {...register('confirmPassword', {
                                required: 'Please confirm your password',
                                validate: (value) => value === password || 'Passwords do not match'
                            })}
                        />
                        {errors.confirmPassword && (
                            <span className="user-profile-error" style={{ color: '#fca5a5', fontSize: '13px', marginTop: '5px', display: 'block' }}>{errors.confirmPassword.message}</span>
                        )}
                    </div>

                    <div className="user-profile-form-buttons">
                        <button type="submit" className="user-profile-save-btn">
                            {needsPasswordSetup ? 'Set Password' : 'Update Password'}
                        </button>
                        <button
                            type="button"
                            className="user-profile-cancel-btn"
                            onClick={() => {
                                setShowPasswordForm(false);
                                reset();
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            ) : (
                <form className="user-profile-edit-form" onSubmit={handleSubmitDeactivate(onDeactivateSubmit)}>
                    <div style={{ 
                        backgroundColor: 'rgba(239, 68, 68, 0.1)', 
                        border: '1px solid #1e72dfff',
                        borderRadius: '8px',
                        padding: '15px',
                        marginBottom: '20px'
                    }}>
                        <h4 style={{ color: '#fca5a5', marginBottom: '10px', fontSize: '16px' }}>
                            ⚠️ Warning: Account Deactivation
                        </h4>
                        <p style={{ color: '#fca5a5', fontSize: '14px', margin: 0 }}>
                            Deactivating your account will permanently disable your access. To reactivate, you must contact the administrator.
                        </p>
                    </div>

                    <div className="user-profile-form-group">
                        <label className="user-profile-form-label">Enter Current Password to Confirm *</label>
                        <input
                            type="password"
                            className="user-profile-form-input"
                            placeholder="Enter your current password"
                            {...registerDeactivate('currentPassword', {
                                required: 'Password is required to deactivate your account'
                            })}
                        />
                        {deactivateErrors.currentPassword && (
                            <span className="user-profile-error" style={{ color: '#fca5a5', fontSize: '13px', marginTop: '5px', display: 'block' }}>{deactivateErrors.currentPassword.message}</span>
                        )}
                    </div>

                    <div className="user-profile-form-buttons">
                        <button 
                            type="submit" 
                            className="user-profile-save-btn"
                            style={{ backgroundColor: '#1e72dfff', border: 'none' }}
                        >
                            Deactivate Account
                        </button>
                        <button
                            type="button"
                            className="user-profile-cancel-btn"
                            onClick={() => {
                                setShowDeactivateForm(false);
                                resetDeactivate();
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}
        </div>
    )
}

export default Profile