import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { BiLogoGmail } from "react-icons/bi";
import { FaBook, FaWater, FaShieldAlt } from "react-icons/fa";
import TextField from '@mui/material/TextField';
import axios from 'axios';
import { authenticate, getUser } from '../Utils/helpers';
import Loader from '../Layout/Loader'
import MetaData from '../Layout/MetaData';
import { 
  firebaseLogin, 
  firebaseRegister, 
  signInWithGoogle
} from '../Firebase/auth';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// Validation schemas
const loginSchema = yup.object({
    email: yup
        .string()
        .required('Email is required')
        .email('Invalid email address'),
    password: yup
        .string()
        .required('Password is required')
        .min(1, 'Password is required')
}).required();

const registerSchema = yup.object({
    email: yup
        .string()
        .required('Email is required')
        .email('Invalid email address'),
    password: yup
        .string()
        .required('Password is required')
        .min(6, 'Password must be at least 6 characters')
}).required();

const Login = () => {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [formActive, setFormActive] = useState('login')
    const [isOpen, setIsOpen] = useState(true)

    let location = useLocation()
    const navigate = useNavigate()

    const redirect = location.search ? new URLSearchParams(location.search).get('redirect') : ''

    // React Hook Form setup with dynamic schema
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        clearErrors
    } = useForm({
        mode: 'onBlur',
        resolver: yupResolver(formActive === 'login' ? loginSchema : registerSchema),
        defaultValues: {
            email: '',
            password: ''
        }
    });

    const loginAttempt = async (email, password) => {
        try {
            setError('')
            console.log("=== LOGIN ATTEMPT ===");
            console.log("Email:", email);
            console.log("Password length:", password.length);

            const user = await firebaseLogin(email, password)
            console.log("Firebase login successful!");
            console.log("User UID:", user.uid);
            console.log("User Email:", user.email);

            const token = await user.getIdToken();
            console.log("Token obtained, length:", token.length);

            console.log("Sending token to backend...");
            const res = await axios.post(import.meta.env.VITE_API + "/auth", { token });
            console.log("Backend response:", res.data);

            if (res.data.success) {
                console.log("Login successful!");
                authenticate(res.data, () => navigate("/"))
                return true;
            } else {
                setError(res.data.message || "Login failed")
                return false;
            }
        } catch (e) {
            console.error("=== LOGIN ERROR ===");
            console.error("Error code:", e.code);
            console.error("Error message:", e.message);
            console.error("Full error:", e);

            let errorMessage = "Login failed. Please check your credentials.";

            // Handle specific Firebase errors
            if (e.code === 'auth/invalid-credential') {
                errorMessage = "Invalid email or password. Please check your credentials or register first.";
            } else if (e.code === 'auth/user-not-found') {
                errorMessage = "No account found with this email. Please register first.";
            } else if (e.code === 'auth/wrong-password') {
                errorMessage = "Incorrect password. Please try again.";
            } else if (e.code === 'auth/invalid-email') {
                errorMessage = "Invalid email format.";
            } else if (e.code === 'auth/too-many-requests') {
                errorMessage = "Too many failed attempts. Please try again later.";
            } else if (e.response?.data?.message) {
                errorMessage = e.response.data.message;
            }

            setError(errorMessage);
            toast.error(errorMessage, {
                position: 'bottom-right'
            });
            return false;
        }
    }

    const registerAttempt = async (email, password) => {
        try {
            setError('')
            console.log("=== REGISTER ATTEMPT ===");
            console.log("Email:", email);
            console.log("Password length:", password.length);

            // Register with Firebase
            const user = await firebaseRegister(email, password)
            console.log("Firebase registration successful!");
            console.log("User UID:", user.uid);

            const token = await user.getIdToken();
            
            console.log("Sending registration data to backend...");
            const res = await axios.post(import.meta.env.VITE_API + "/register", { 
                token,
                password  
            });

            console.log("Backend response:", res.data);

            if (res.data.success) {
                toast.success("Registration successful! Please login.", {
                    position: 'bottom-right'
                })
                setFormActive('login')
                resetForm()
                return true;
            } else {
                setError(res.data.message || "Registration failed")
                return false;
            }
        } catch (e) {
            console.error("=== REGISTRATION ERROR ===");
            console.error("Error code:", e.code);
            console.error("Error message:", e.message);
            console.error("Full error:", e);
            
            let errorMessage = "Registration failed. Please try again."
            
            // Handle specific Firebase errors
            if (e.code === 'auth/email-already-in-use') {
                errorMessage = "This email is already registered. Please login instead.";
            } else if (e.code === 'auth/weak-password') {
                errorMessage = "Password should be at least 6 characters.";
            } else if (e.code === 'auth/invalid-email') {
                errorMessage = "Invalid email format.";
            } else if (e.response?.data?.message) {
                errorMessage = e.response.data.message;
            }
            
            setError(errorMessage)
            toast.error(errorMessage, {
                position: 'bottom-right'
            })
            return false;
        }
    }

    const onSubmit = async (data) => {
        setLoading(true)
        
        if (formActive === 'login') {
            const success = await loginAttempt(data.email, data.password)
            if (success) {
                setTimeout(() => {
                    navigate('/');
                    window.location.reload();
                }, 1000)
            }
        } else {
            await registerAttempt(data.email, data.password)
        }
        
        setLoading(false)
    }

    const loginWithGoogle = async () => {
        try {
            setLoading(true)
            setError('')
            const user = await signInWithGoogle()  
            const token = await user.getIdToken();

            const res = await axios.post(import.meta.env.VITE_API + "/auth/google", { token });

            if (res.data.success) {
                authenticate(res.data, () => {
                    setTimeout(() => {
                        navigate('/');
                        window.location.reload();
                    }, 1000);
                })
            }
        } catch (e) {
            console.error("Google login error:", e)
            const errorMessage = e.response?.data?.message || "Google login failed. Please try again."
            setError(errorMessage)
            toast.error(errorMessage, {
                position: 'bottom-right'
            });
            setLoading(false)
        }
    }

    const resetForm = () => {
        reset()
        setError('')
        clearErrors()
    }

    const handleClose = () => {
        setIsOpen(false)
        navigate('/')
    }

    // Switch between login and register forms
    const handleFormSwitch = (formType) => {
        setFormActive(formType)
        resetForm()
    }

    useEffect(() => {
        if (getUser() && redirect === 'shipping') {
            navigate(`/${redirect}`)
        }
    }, [])

    if (!isOpen) return null;

    return (
        <>
            {loading ? <Loader /> : (
                <>
                    <MetaData title={formActive === 'login' ? 'Login' : 'Register'} />
                    <div className="modal-background" onClick={handleClose}>
                        <div className="login-modal__container" onClick={(e) => e.stopPropagation()}>
                            {/* Left Side - Branding */}
                            <div className="modal-left-panel">
                                <div className="liquid-blob blob-left-1"></div>
                                <div className="liquid-blob blob-left-2"></div>
                                
                                <div className="branding-content">
                                    <div className="logo-wrapper">
                                        <img src="/images/xmkt.png" alt="XMKT Reads" />
                                    </div>
                                    
                                    <h2 className="welcome-title">Welcome to XMKT Reads</h2>
                                    <p className="welcome-text">Dive into a world of curated books and literary treasures</p>
                                    
                                    <div className="features-list">
                                        <div className="feature-item">
                                            <div className="feature-icon">
                                                <FaBook />
                                            </div>
                                            <div className="feature-info">
                                                <h4>Vast Collection</h4>
                                                <p>Thousands of books at your fingertips</p>
                                            </div>
                                        </div>
                                        
                                        <div className="feature-item">
                                            <div className="feature-icon">
                                                <FaShieldAlt />
                                            </div>
                                            <div className="feature-info">
                                                <h4>Secure Shopping</h4>
                                                <p>Safe and encrypted transactions</p>
                                            </div>
                                        </div>
                                        
                                        <div className="feature-item">
                                            <div className="feature-icon">
                                                <FaWater />
                                            </div>
                                            <div className="feature-info">
                                                <h4>Fresh Arrivals</h4>
                                                <p>New releases every week</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Side - Form */}
                            <div className="modal-right-panel">
                                <button className="close-button" onClick={handleClose}>×</button>
                                
                                {error && (
                                    <div className="error-alert">
                                        {error}
                                    </div>
                                )}

                                <div className="form-header">
                                    <h3 className="form-title">
                                        {formActive === 'login' ? 'Sign In to Your Account' : 'Create New Account'}
                                    </h3>
                                    <p className="form-subtitle">
                                        {formActive === 'login' 
                                            ? 'Welcome back! Please enter your details.' 
                                            : 'Start your reading journey today.'}
                                    </p>
                                </div>

                                <div className="form-selection">
                                    <button
                                        className={`tab-button ${formActive === 'login' ? 'active' : ''}`}
                                        onClick={() => handleFormSwitch('login')}
                                        disabled={loading}
                                    >
                                        Sign In
                                    </button>

                                    <button
                                        className={`tab-button ${formActive === 'register' ? 'active' : ''}`}
                                        onClick={() => handleFormSwitch('register')}
                                        disabled={loading}
                                    >
                                        Sign Up
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit(onSubmit)} className="login-form" noValidate>
                                    <div className="input-group">
                                        <TextField
                                            label="Email Address"
                                            variant="outlined"
                                            id="email"
                                            type="email"
                                            disabled={loading}
                                            fullWidth
                                            error={!!errors.email}
                                            helperText={errors.email?.message}
                                            {...register('email')}
                                            sx={{
                                                "& .MuiOutlinedInput-root": {
                                                    "& fieldset": {
                                                        borderColor: "#0096C7"
                                                    },
                                                    "&:hover fieldset": {
                                                        borderColor: "#00B4D8"
                                                    },
                                                    "&.Mui-focused fieldset": {
                                                        borderColor: "#0077B6"
                                                    }
                                                },
                                                "& .MuiInputLabel-root": {
                                                    color: "#90E0EF"
                                                },
                                                "& .MuiInputLabel-root.Mui-focused": {
                                                    color: "#0077B6"
                                                },
                                                "& .MuiInputBase-input": {
                                                    color: "#CAF0F8"
                                                },
                                                "& .MuiFormHelperText-root": {
                                                    color: "#0077B6"
                                                }
                                            }}
                                        />
                                    </div>

                                    <div className="input-group">
                                        <TextField
                                            label="Password"
                                            variant="outlined"
                                            id="password"
                                            type="password"
                                            disabled={loading}
                                            fullWidth
                                            error={!!errors.password}
                                            helperText={errors.password?.message}
                                            {...register('password')}
                                            sx={{
                                                "& .MuiOutlinedInput-root": {
                                                    "& fieldset": {
                                                        borderColor: "#0096C7"
                                                    },
                                                    "&:hover fieldset": {
                                                        borderColor: "#00B4D8"
                                                    },
                                                    "&.Mui-focused fieldset": {
                                                        borderColor: "#0077B6"
                                                    }
                                                },
                                                "& .MuiInputLabel-root": {
                                                    color: "#90E0EF"
                                                },
                                                "& .MuiInputLabel-root.Mui-focused": {
                                                    color: "#0077B6"
                                                },
                                                "& .MuiInputBase-input": {
                                                    color: "#CAF0F8"
                                                },
                                                "& .MuiFormHelperText-root": {
                                                    color: "#0077B6"
                                                }
                                            }}
                                        />
                                    </div>
                                    
                                    {formActive === 'login' && (
                                        <div className="form-utils">
                                            <div className="remember-me">
                                                <input type="checkbox" id="remember" className='remember-checkbox' />
                                                <label htmlFor="remember">Remember Me</label>
                                            </div>
                                            <Link to="/password/forgot" className="forgot-link">
                                                Forgot Password?
                                            </Link>
                                        </div>
                                    )}
                                    
                                    <button type="submit" className='submit-button' disabled={loading}>
                                        {loading 
                                            ? (formActive === 'login' ? 'Signing in...' : 'Creating account...') 
                                            : (formActive === 'login' ? 'Sign In' : 'Create Account')}
                                    </button>
                                </form>

                                <div className="divider">
                                    <span>Or continue with</span>
                                </div>

                                <button
                                    className='google-button'
                                    onClick={loginWithGoogle}
                                    disabled={loading}
                                    type="button"
                                >
                                    <BiLogoGmail className='btn-icon' />
                                    <span>Continue with Google</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <style>{`
                        :root {
                            --primary-blue: #0077B6;
                            --secondary-blue: #023E8A;
                            --accent-blue: #00B4D8;
                            --light-cyan: #48CAE4;
                            --pale-cyan: #90E0EF;
                            --text-light: #CAF0F8;
                        }

                        .modal-background {
                            position: fixed;
                            top: 0;
                            left: 0;
                            right: 0;
                            bottom: 0;
                            background: linear-gradient(135deg, rgba(3, 4, 94, 0.95) 0%, rgba(2, 62, 138, 0.95) 100%);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            z-index: 9999;
                            padding: 20px;
                            backdrop-filter: blur(10px);
                        }

                        .login-modal__container {
                            background: linear-gradient(135deg, #023E8A 0%, #03045E 100%);
                            border-radius: 24px;
                            width: 100%;
                            max-width: 1200px;
                            min-height: 600px;
                            box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6);
                            display: grid;
                            grid-template-columns: 45% 55%;
                            overflow: hidden;
                            animation: modalSlide 0.5s ease-out;
                            border: 1px solid rgba(0, 150, 199, 0.3);
                            position: relative;
                        }

                        @keyframes modalSlide {
                            from {
                                opacity: 0;
                                transform: scale(0.9);
                            }
                            to {
                                opacity: 1;
                                transform: scale(1);
                            }
                        }

                        /* Left Panel - Branding */
                        .modal-left-panel {
                            background: linear-gradient(135deg, #0077B6 0%, #0096C7 100%);
                            padding: 3rem;
                            display: flex;
                            flex-direction: column;
                            justify-content: center;
                            position: relative;
                            overflow: hidden;
                        }

                        .liquid-blob {
                            position: absolute;
                            border-radius: 40% 60% 70% 30% / 40% 50% 60% 50%;
                            opacity: 0.2;
                            filter: blur(40px);
                            animation: morphBlob 15s ease-in-out infinite;
                        }

                        .blob-left-1 {
                            width: 300px;
                            height: 300px;
                            background: rgba(72, 202, 228, 0.4);
                            top: -50px;
                            right: -50px;
                        }

                        .blob-left-2 {
                            width: 250px;
                            height: 250px;
                            background: rgba(0, 180, 216, 0.3);
                            bottom: -50px;
                            left: -50px;
                            animation-delay: -7s;
                        }

                        @keyframes morphBlob {
                            0%, 100% {
                                border-radius: 40% 60% 70% 30% / 40% 50% 60% 50%;
                                transform: rotate(0deg);
                            }
                            50% {
                                border-radius: 70% 30% 50% 50% / 30% 70% 70% 30%;
                                transform: rotate(180deg);
                            }
                        }

                        .branding-content {
                            position: relative;
                            z-index: 10;
                        }

                        .logo-wrapper {
                            margin-bottom: 2rem;
                        }

                        .logo-wrapper img {
                            max-width: 180px;
                            height: auto;
                            drop-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
                        }

                        .welcome-title {
                            font-size: 2.5rem;
                            font-weight: 900;
                            color: white;
                            margin-bottom: 1rem;
                            line-height: 1.2;
                        }

                        .welcome-text {
                            font-size: 1.1rem;
                            color: rgba(255, 255, 255, 0.9);
                            margin-bottom: 3rem;
                            line-height: 1.6;
                        }

                        .features-list {
                            display: flex;
                            flex-direction: column;
                            gap: 1.5rem;
                        }

                        .feature-item {
                            display: flex;
                            gap: 1rem;
                            align-items: flex-start;
                            background: rgba(255, 255, 255, 0.1);
                            backdrop-filter: blur(10px);
                            padding: 1.25rem;
                            border-radius: 12px;
                            border: 1px solid rgba(255, 255, 255, 0.2);
                            transition: all 0.3s ease;
                        }

                        .feature-item:hover {
                            background: rgba(255, 255, 255, 0.15);
                            transform: translateX(8px);
                        }

                        .feature-icon {
                            width: 48px;
                            height: 48px;
                            background: rgba(255, 255, 255, 0.2);
                            border-radius: 10px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            flex-shrink: 0;
                        }

                        .feature-icon svg {
                            font-size: 1.5rem;
                            color: white;
                        }

                        .feature-info h4 {
                            color: white;
                            font-size: 1.1rem;
                            font-weight: 700;
                            margin: 0 0 0.3rem 0;
                        }

                        .feature-info p {
                            color: rgba(255, 255, 255, 0.8);
                            font-size: 0.9rem;
                            margin: 0;
                        }

                        /* Right Panel - Form */
                        .modal-right-panel {
                            padding: 3rem;
                            display: flex;
                            flex-direction: column;
                            justify-content: center;
                            position: relative;
                            background: linear-gradient(135deg, #03045E 0%, #023E8A 100%);
                        }

                        .close-button {
                            position: absolute;
                            top: 1.5rem;
                            right: 1.5rem;
                            width: 40px;
                            height: 40px;
                            border: none;
                            background: rgba(0, 150, 199, 0.2);
                            color: var(--text-light);
                            font-size: 2rem;
                            border-radius: 50%;
                            cursor: pointer;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            transition: all 0.3s ease;
                            line-height: 1;
                        }

                        .close-button:hover {
                            background: rgba(0, 180, 216, 0.3);
                            transform: rotate(90deg);
                        }

                        .error-alert {
                            background: rgba(0, 119, 182, 0.15);
                            border: 1px solid rgba(0, 119, 182, 0.3);
                            color: #0077B6;
                            padding: 1rem;
                            border-radius: 10px;
                            margin-bottom: 1.5rem;
                            text-align: center;
                            font-size: 0.9rem;
                            animation: shake 0.5s ease;
                        }

                        @keyframes shake {
                            0%, 100% { transform: translateX(0); }
                            25% { transform: translateX(-10px); }
                            75% { transform: translateX(10px); }
                        }

                        .form-header {
                            margin-bottom: 2rem;
                        }

                        .form-title {
                            font-size: 1.8rem;
                            font-weight: 800;
                            color: var(--text-light);
                            margin: 0 0 0.5rem 0;
                        }

                        .form-subtitle {
                            color: var(--pale-cyan);
                            font-size: 0.95rem;
                            margin: 0;
                        }

                        .form-selection {
                            display: flex;
                            gap: 0.5rem;
                            margin-bottom: 2rem;
                            background: rgba(0, 119, 182, 0.2);
                            padding: 0.4rem;
                            border-radius: 12px;
                        }

                        .tab-button {
                            flex: 1;
                            padding: 0.8rem 1.5rem;
                            border: none;
                            background: transparent;
                            color: var(--pale-cyan);
                            font-weight: 600;
                            font-size: 0.95rem;
                            border-radius: 8px;
                            cursor: pointer;
                            transition: all 0.3s ease;
                        }

                        .tab-button:hover {
                            color: var(--text-light);
                        }

                        .tab-button.active {
                            background: linear-gradient(135deg, var(--primary-blue) 0%, var(--accent-blue) 100%);
                            color: white;
                            box-shadow: 0 4px 15px rgba(0, 119, 182, 0.3);
                        }

                        .tab-button:disabled {
                            opacity: 0.6;
                            cursor: not-allowed;
                        }

                        .login-form {
                            display: flex;
                            flex-direction: column;
                            gap: 1.5rem;
                            margin-bottom: 1.5rem;
                        }

                        .input-group {
                            width: 100%;
                        }

                        .form-utils {
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                        }

                        .remember-me {
                            display: flex;
                            align-items: center;
                            gap: 0.5rem;
                        }

                        .remember-checkbox {
                            width: 18px;
                            height: 18px;
                            cursor: pointer;
                            accent-color: var(--accent-blue);
                        }

                        .remember-me label {
                            color: var(--pale-cyan);
                            font-size: 0.9rem;
                            cursor: pointer;
                        }

                        .forgot-link {
                            color: var(--accent-blue);
                            font-size: 0.9rem;
                            text-decoration: none;
                            font-weight: 600;
                            transition: color 0.3s ease;
                        }

                        .forgot-link:hover {
                            color: var(--light-cyan);
                        }

                        .submit-button {
                            width: 100%;
                            padding: 1rem;
                            background: linear-gradient(135deg, var(--primary-blue) 0%, var(--accent-blue) 100%);
                            color: white;
                            border: none;
                            border-radius: 12px;
                            font-weight: 700;
                            font-size: 1rem;
                            cursor: pointer;
                            transition: all 0.3s ease;
                            box-shadow: 0 8px 20px rgba(0, 119, 182, 0.3);
                            text-transform: uppercase;
                            letter-spacing: 1px;
                        }

                        .submit-button:hover {
                            transform: translateY(-2px);
                            box-shadow: 0 12px 30px rgba(0, 180, 216, 0.4);
                        }

                        .submit-button:disabled {
                            opacity: 0.6;
                            cursor: not-allowed;
                            transform: none;
                        }

                        .divider {
                            text-align: center;
                            margin: 1.5rem 0;
                            position: relative;
                        }

                        .divider span {
                            background: linear-gradient(135deg, #03045E 0%, #023E8A 100%);
                            color: var(--pale-cyan);
                            padding: 0 1rem;
                            font-size: 0.85rem;
                            position: relative;
                            z-index: 1;
                        }

                        .divider::before {
                            content: '';
                            position: absolute;
                            top: 50%;
                            left: 0;
                            right: 0;
                            height: 1px;
                            background: rgba(0, 150, 199, 0.3);
                        }

                        .google-button {
                            width: 100%;
                            padding: 1rem;
                            background: rgba(0, 119, 182, 0.2);
                            border: 2px solid rgba(0, 150, 199, 0.3);
                            color: var(--text-light);
                            border-radius: 12px;
                            font-weight: 600;
                            font-size: 0.95rem;
                            cursor: pointer;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            gap: 0.75rem;
                            transition: all 0.3s ease;
                        }

                        .google-button:hover {
                            background: rgba(0, 150, 199, 0.3);
                            border-color: var(--accent-blue);
                            transform: translateY(-2px);
                        }

                        .google-button:disabled {
                            opacity: 0.6;
                            cursor: not-allowed;
                            transform: none;
                        }

                        .btn-icon {
                            font-size: 1.5rem;
                        }

                        /* Responsive Design */
                        @media (max-width: 1024px) {
                            .login-modal__container {
                                grid-template-columns: 1fr;
                                max-width: 500px;
                                min-height: auto;
                            }

                            .modal-left-panel {
                                display: none;
                            }

                            .modal-right-panel {
                                padding: 2.5rem 2rem;
                            }
                        }

                        @media (max-width: 768px) {
                            .modal-background {
                                padding: 10px;
                            }

                            .login-modal__container {
                                max-width: 100%;
                                border-radius: 16px;
                            }

                            .modal-right-panel {
                                padding: 2rem 1.5rem;
                            }

                            .form-title {
                                font-size: 1.5rem;
                            }

                            .welcome-title {
                                font-size: 2rem;
                            }
                        }

                        @media (max-width: 480px) {
                            .modal-right-panel {
                                padding: 1.5rem 1rem;
                            }

                            .form-title {
                                font-size: 1.3rem;
                            }

                            .close-button {
                                width: 35px;
                                height: 35px;
                                font-size: 1.5rem;
                            }

                            .submit-button,
                            .google-button {
                                padding: 0.875rem;
                                font-size: 0.9rem;
                            }
                        }

                        /* Landscape orientation for tablets */
                        @media (max-height: 600px) and (orientation: landscape) {
                            .modal-background {
                                align-items: flex-start;
                                overflow-y: auto;
                                padding: 20px;
                            }

                            .login-modal__container {
                                margin: 20px auto;
                                min-height: auto;
                            }

                            .modal-left-panel {
                                padding: 2rem;
                            }

                            .modal-right-panel {
                                padding: 2rem;
                            }

                            .welcome-title {
                                font-size: 2rem;
                            }

                            .features-list {
                                gap: 1rem;
                            }

                            .feature-item {
                                padding: 1rem;
                            }
                        }
                    `}</style>
                </>
            )}
        </>
    )
}

export default Login