import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Activity, List, LogOut, Menu, X, Zap, ChevronDown, User } from 'lucide-react';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';

export const Navbar = () => {
    const location = useLocation();
    const user = auth.currentUser;
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const isActive = (path: string) => location.pathname === path;

    const handleLogout = () => {
        signOut(auth).catch(console.error);
        setProfileOpen(false);
    };

    if (!user) return null;

    const navLinks = [
        { path: '/', label: 'Simulator', icon: Activity },
        { path: '/analytics', label: 'Analytics', icon: Shield },
        { path: '/sessions', label: 'History', icon: List },
    ];

    return (
        <>
            <motion.nav
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    zIndex: 100,
                    padding: '0 24px',
                    transition: 'all 0.3s ease',
                    background: scrolled
                        ? 'linear-gradient(180deg, rgba(5, 5, 16, 0.98) 0%, rgba(5, 5, 16, 0.95) 100%)'
                        : 'transparent',
                    backdropFilter: scrolled ? 'blur(20px)' : 'none',
                    borderBottom: scrolled ? '1px solid rgba(0, 255, 179, 0.1)' : '1px solid transparent',
                    boxShadow: scrolled ? '0 10px 40px rgba(0, 0, 0, 0.5)' : 'none',
                }}
            >
                <div style={{
                    maxWidth: '1400px',
                    margin: '0 auto',
                    height: '72px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}>
                    {/* Logo */}
                    <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <motion.div
                            whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0, 255, 179, 0.5)' }}
                            style={{
                                padding: '12px',
                                borderRadius: '14px',
                                background: 'linear-gradient(135deg, rgba(0, 255, 179, 0.15) 0%, rgba(0, 255, 179, 0.08) 100%)',
                                border: '1px solid rgba(0, 255, 179, 0.3)',
                                boxShadow: '0 0 20px rgba(0, 255, 179, 0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <Zap size={22} color="#00FFB3" />
                        </motion.div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '2px' }}>
                            <span style={{
                                fontSize: '26px',
                                fontWeight: 900,
                                color: '#fff',
                                letterSpacing: '-1px',
                            }}>Q</span>
                            <span style={{
                                fontSize: '26px',
                                fontWeight: 900,
                                background: 'linear-gradient(135deg, #00FFB3 0%, #8B5CF6 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                letterSpacing: '-1px',
                            }}>Secure</span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '6px',
                        borderRadius: '16px',
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                    }}>
                        {navLinks.map((link) => {
                            const Icon = link.icon;
                            const active = isActive(link.path);
                            return (
                                <Link key={link.path} to={link.path} style={{ textDecoration: 'none' }}>
                                    <motion.div
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        style={{
                                            padding: '12px 20px',
                                            borderRadius: '12px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            fontSize: '14px',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                            background: active
                                                ? 'linear-gradient(135deg, rgba(0, 255, 179, 0.2) 0%, rgba(0, 255, 179, 0.1) 100%)'
                                                : 'transparent',
                                            border: active
                                                ? '1px solid rgba(0, 255, 179, 0.3)'
                                                : '1px solid transparent',
                                            color: active ? '#00FFB3' : 'rgba(255, 255, 255, 0.6)',
                                            boxShadow: active ? '0 0 20px rgba(0, 255, 179, 0.2)' : 'none',
                                        }}
                                    >
                                        <Icon size={18} />
                                        <span className="hidden-mobile" style={{ display: 'inline' }}>{link.label}</span>
                                    </motion.div>
                                </Link>
                            );
                        })}
                    </div>

                    {/* User Profile */}
                    <div style={{ position: 'relative' }}>
                        <motion.button
                            onClick={() => setProfileOpen(!profileOpen)}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '10px 16px',
                                borderRadius: '14px',
                                background: profileOpen
                                    ? 'rgba(139, 92, 246, 0.15)'
                                    : 'rgba(255, 255, 255, 0.05)',
                                border: profileOpen
                                    ? '1px solid rgba(139, 92, 246, 0.3)'
                                    : '1px solid rgba(255, 255, 255, 0.1)',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                            }}
                        >
                            <div style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '10px',
                                background: 'linear-gradient(135deg, #8B5CF6 0%, #00FFB3 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                fontSize: '16px',
                                color: '#000',
                            }}>
                                {user.email?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <div style={{ textAlign: 'left', display: 'none' }} className="profile-text">
                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', fontFamily: 'monospace' }}>Logged in as</div>
                                <div style={{ fontSize: '13px', color: '#fff', fontWeight: 600, maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {user.email}
                                </div>
                            </div>
                            <motion.div animate={{ rotate: profileOpen ? 180 : 0 }}>
                                <ChevronDown size={18} color="rgba(255,255,255,0.5)" />
                            </motion.div>
                        </motion.button>

                        {/* Dropdown */}
                        <AnimatePresence>
                            {profileOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    transition={{ duration: 0.2 }}
                                    style={{
                                        position: 'absolute',
                                        top: 'calc(100% + 12px)',
                                        right: 0,
                                        minWidth: '240px',
                                        padding: '8px',
                                        borderRadius: '16px',
                                        background: 'linear-gradient(180deg, rgba(15, 15, 25, 0.98) 0%, rgba(10, 10, 20, 0.98) 100%)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(139, 92, 246, 0.1)',
                                        backdropFilter: 'blur(20px)',
                                    }}
                                >
                                    {/* User Info */}
                                    <div style={{
                                        padding: '16px',
                                        borderRadius: '12px',
                                        background: 'rgba(255, 255, 255, 0.03)',
                                        marginBottom: '8px',
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{
                                                width: '44px',
                                                height: '44px',
                                                borderRadius: '12px',
                                                background: 'linear-gradient(135deg, #8B5CF6 0%, #00FFB3 100%)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontWeight: 700,
                                                fontSize: '18px',
                                                color: '#000',
                                            }}>
                                                {user.email?.charAt(0).toUpperCase() || 'U'}
                                            </div>
                                            <div style={{ flex: 1, overflow: 'hidden' }}>
                                                <div style={{ fontSize: '14px', fontWeight: 600, color: '#fff', marginBottom: '2px' }}>
                                                    {user.displayName || 'Quantum User'}
                                                </div>
                                                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {user.email}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Menu Items */}
                                    <Link to="/sessions" style={{ textDecoration: 'none' }} onClick={() => setProfileOpen(false)}>
                                        <motion.div
                                            whileHover={{ background: 'rgba(0, 255, 179, 0.1)' }}
                                            style={{
                                                padding: '12px 16px',
                                                borderRadius: '10px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '12px',
                                                color: 'rgba(255,255,255,0.7)',
                                                fontSize: '14px',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s ease',
                                            }}
                                        >
                                            <User size={18} />
                                            My Sessions
                                        </motion.div>
                                    </Link>

                                    <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '8px 0' }} />

                                    {/* Logout */}
                                    <motion.button
                                        onClick={handleLogout}
                                        whileHover={{ background: 'rgba(239, 68, 68, 0.15)' }}
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            borderRadius: '10px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            color: '#EF4444',
                                            fontSize: '14px',
                                            fontWeight: 500,
                                            cursor: 'pointer',
                                            border: 'none',
                                            background: 'transparent',
                                            transition: 'all 0.2s ease',
                                        }}
                                    >
                                        <LogOut size={18} />
                                        Sign Out
                                    </motion.button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Mobile Menu Button */}
                    <motion.button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="mobile-menu-btn"
                        style={{
                            display: 'none',
                            padding: '10px',
                            borderRadius: '10px',
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            color: '#fff',
                            cursor: 'pointer',
                        }}
                    >
                        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
                    </motion.button>
                </div>
            </motion.nav>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setMobileOpen(false)}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            background: 'rgba(0, 0, 0, 0.8)',
                            backdropFilter: 'blur(10px)',
                            zIndex: 99,
                        }}
                    />
                )}
            </AnimatePresence>

            {/* Mobile Menu Panel */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        style={{
                            position: 'fixed',
                            top: 0,
                            right: 0,
                            bottom: 0,
                            width: '300px',
                            background: 'linear-gradient(180deg, rgba(10, 10, 20, 0.98) 0%, rgba(5, 5, 15, 0.98) 100%)',
                            borderLeft: '1px solid rgba(0, 255, 179, 0.1)',
                            boxShadow: '-20px 0 60px rgba(0, 0, 0, 0.5)',
                            padding: '24px',
                            zIndex: 100,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '16px',
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
                            <motion.button
                                onClick={() => setMobileOpen(false)}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                style={{
                                    padding: '10px',
                                    borderRadius: '10px',
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    color: '#fff',
                                    cursor: 'pointer',
                                }}
                            >
                                <X size={24} />
                            </motion.button>
                        </div>

                        {navLinks.map((link) => {
                            const Icon = link.icon;
                            const active = isActive(link.path);
                            return (
                                <Link key={link.path} to={link.path} style={{ textDecoration: 'none' }} onClick={() => setMobileOpen(false)}>
                                    <motion.div
                                        whileHover={{ x: 8 }}
                                        style={{
                                            padding: '16px 20px',
                                            borderRadius: '14px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '14px',
                                            fontSize: '16px',
                                            fontWeight: 600,
                                            background: active
                                                ? 'linear-gradient(135deg, rgba(0, 255, 179, 0.2) 0%, rgba(0, 255, 179, 0.1) 100%)'
                                                : 'rgba(255, 255, 255, 0.03)',
                                            border: active
                                                ? '1px solid rgba(0, 255, 179, 0.3)'
                                                : '1px solid rgba(255, 255, 255, 0.05)',
                                            color: active ? '#00FFB3' : 'rgba(255, 255, 255, 0.7)',
                                        }}
                                    >
                                        <Icon size={20} />
                                        {link.label}
                                    </motion.div>
                                </Link>
                            );
                        })}

                        <div style={{ flex: 1 }} />

                        {/* User Info in Mobile */}
                        <div style={{
                            padding: '16px',
                            borderRadius: '14px',
                            background: 'rgba(255, 255, 255, 0.03)',
                            border: '1px solid rgba(255, 255, 255, 0.05)',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                                <div style={{
                                    width: '44px',
                                    height: '44px',
                                    borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #8B5CF6 0%, #00FFB3 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 700,
                                    fontSize: '18px',
                                    color: '#000',
                                }}>
                                    {user.email?.charAt(0).toUpperCase() || 'U'}
                                </div>
                                <div style={{ flex: 1, overflow: 'hidden' }}>
                                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#fff' }}>
                                        {user.displayName || 'Quantum User'}
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {user.email}
                                    </div>
                                </div>
                            </div>
                            <motion.button
                                onClick={handleLogout}
                                whileHover={{ background: 'rgba(239, 68, 68, 0.2)' }}
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    borderRadius: '10px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '10px',
                                    color: '#EF4444',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    border: '1px solid rgba(239, 68, 68, 0.3)',
                                    background: 'rgba(239, 68, 68, 0.1)',
                                }}
                            >
                                <LogOut size={18} />
                                Sign Out
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Responsive CSS */}
            <style>{`
                @media (min-width: 768px) {
                    .mobile-menu-btn { display: none !important; }
                    .profile-text { display: block !important; }
                }
                @media (max-width: 767px) {
                    .mobile-menu-btn { display: flex !important; }
                    .hidden-mobile { display: none !important; }
                }
            `}</style>
        </>
    );
};
