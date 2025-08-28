import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle, EyeIcon, EyeOffIcon, UserPlusIcon, SparklesIcon, ShieldCheckIcon, CheckCircleIcon } from 'lucide-react';
import { FormEventHandler, useState, useEffect } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type RegisterForm = {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
};

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm<Required<RegisterForm>>({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [isVisible, setIsVisible] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener('mousemove', handleMouseMove);

        setTimeout(() => setIsVisible(true), 100);

        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    useEffect(() => {
        // Password strength calculation
        const password = data.password;
        let strength = 0;

        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;

        setPasswordStrength(strength);
    }, [data.password]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    const getStrengthColor = (strength: number) => {
        if (strength <= 2) return 'bg-red-500';
        if (strength <= 3) return 'bg-yellow-500';
        if (strength <= 4) return 'bg-blue-500';
        return 'bg-green-500';
    };

    const getStrengthText = (strength: number) => {
        if (strength <= 2) return 'Faible';
        if (strength <= 3) return 'Moyen';
        if (strength <= 4) return 'Fort';
        return 'Excellent';
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white overflow-hidden relative">
            <style>{`
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(60px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes slideInLeft {
                    from {
                        opacity: 0;
                        transform: translateX(-60px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }

                @keyframes slideInRight {
                    from {
                        opacity: 0;
                        transform: translateX(60px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }

                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-20px); }
                }

                @keyframes pulse-glow {
                    0%, 100% {
                        box-shadow: 0 0 20px rgba(147, 51, 234, 0.3);
                    }
                    50% {
                        box-shadow: 0 0 40px rgba(147, 51, 234, 0.6);
                    }
                }

                @keyframes gradient-x {
                    0%, 100% {
                        background-position: 0% 50%;
                    }
                    50% {
                        background-position: 100% 50%;
                    }
                }

                @keyframes shimmer {
                    0% { background-position: -200% 0; }
                    100% { background-position: 200% 0; }
                }

                @keyframes bounce {
                    0%, 20%, 53%, 80%, 100% {
                        transform: translateY(0);
                    }
                    40%, 43% {
                        transform: translateY(-10px);
                    }
                    70% {
                        transform: translateY(-5px);
                    }
                }

                .animate-in {
                    animation: fadeInUp 0.8s ease-out forwards;
                }

                .animate-slide-left {
                    animation: slideInLeft 0.8s ease-out forwards;
                }

                .animate-slide-right {
                    animation: slideInRight 0.8s ease-out forwards;
                }

                .animate-float {
                    animation: float 6s ease-in-out infinite;
                }

                .animate-pulse-glow {
                    animation: pulse-glow 3s ease-in-out infinite;
                }

                .animate-gradient-x {
                    animation: gradient-x 3s ease infinite;
                }

                .animate-bounce {
                    animation: bounce 2s infinite;
                }

                .glass-effect {
                    background: rgba(255, 255, 255, 0.05);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }

                .gradient-text {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }

                .text-shimmer {
                    background: linear-gradient(90deg, #fff 0%, #94a3b8 50%, #fff 100%);
                    background-size: 200% 100%;
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    animation: shimmer 2s linear infinite;
                }

                .hover-lift {
                    transition: all 0.3s ease;
                }

                .hover-lift:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 25px rgba(147, 51, 234, 0.3);
                }

                .cursor-glow {
                    position: fixed;
                    pointer-events: none;
                    width: 600px;
                    height: 600px;
                    border-radius: 50%;
                    background: radial-gradient(circle, rgba(147, 51, 234, 0.1) 0%, transparent 70%);
                    transform: translate(-50%, -50%);
                    z-index: 1;
                    transition: all 0.3s ease;
                }

                .hero-bg {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    background-size: 400% 400%;
                    animation: gradient-x 15s ease infinite;
                }

                .input-glow {
                    transition: all 0.3s ease;
                }

                .input-glow:focus {
                    box-shadow: 0 0 20px rgba(147, 51, 234, 0.4);
                    border-color: rgba(147, 51, 234, 0.6);
                }

                .form-container {
                    background: rgba(30, 41, 59, 0.3);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
                }

                .strength-bar {
                    transition: all 0.3s ease;
                }
            `}</style>

            <Head title="Inscription" />

            {/* Cursor glow effect */}
            <div
                className="cursor-glow"
                style={{
                    left: mousePosition.x,
                    top: mousePosition.y,
                }}
            />

            {/* Animated background */}
            <div className="absolute inset-0 hero-bg opacity-10" />

            {/* Floating particles */}
            <div className="absolute inset-0">
                {[...Array(20)].map((_, i) => (
                    <div
                        key={i}
                        className="absolute w-1 h-1 bg-purple-400 rounded-full animate-float"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 6}s`,
                            animationDuration: `${4 + Math.random() * 4}s`,
                        }}
                    />
                ))}
            </div>

            <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    <div className={`text-center mb-8 transition-all duration-1000 ${isVisible ? 'animate-slide-left' : 'opacity-0'}`}>

                        <h1 className="text-3xl font-bold text-shimmer mb-2">EasyShell</h1>
                        <p className="text-slate-400">Créer votre compte administrateur</p>
                    </div>

                    <div className={`form-container rounded-2xl p-8 transition-all duration-1000 delay-200 ${isVisible ? 'animate-in' : 'opacity-0'}`}>
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold mb-2 gradient-text">
                                Rejoignez EasyShell
                            </h2>
                            <p className="text-slate-400">
                                Créez votre compte pour gérer vos serveurs en toute simplicité
                            </p>
                        </div>

                        <form onSubmit={submit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-slate-300 font-medium">
                                    Nom complet
                                </Label>
                                <Input
                                    id="name"
                                    type="text"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    disabled={processing}
                                    placeholder="saisir votre nom complet"
                                    className="bg-slate-800/50 border-slate-600 text-white placeholder-slate-400 h-12 input-glow"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-slate-300 font-medium">
                                    Adresse email
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    tabIndex={2}
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    disabled={processing}
                                    placeholder="saisir votre adresse email"
                                    className="bg-slate-800/50 border-slate-600 text-white placeholder-slate-400 h-12 input-glow"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password" className="text-slate-300 font-medium">
                                    Mot de passe
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        tabIndex={3}
                                        autoComplete="new-password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        disabled={processing}
                                        placeholder="••••••••"
                                        className="bg-slate-800/50 border-slate-600 text-white placeholder-slate-400 h-12 pr-12 input-glow"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                                    >
                                        {showPassword ? (
                                            <EyeOffIcon className="w-5 h-5" />
                                        ) : (
                                            <EyeIcon className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>

                                {data.password && (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-slate-400">Force du mot de passe</span>
                                            <span className={`text-xs font-medium ${
                                                passwordStrength <= 2 ? 'text-red-400' :
                                                passwordStrength <= 3 ? 'text-yellow-400' :
                                                passwordStrength <= 4 ? 'text-blue-400' : 'text-green-400'
                                            }`}>
                                                {getStrengthText(passwordStrength)}
                                            </span>
                                        </div>
                                        <div className="w-full bg-slate-700 rounded-full h-2">
                                            <div
                                                className={`strength-bar h-2 rounded-full ${getStrengthColor(passwordStrength)}`}
                                                style={{ width: `${(passwordStrength / 5) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                )}

                                <InputError message={errors.password} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password_confirmation" className="text-slate-300 font-medium">
                                    Confirmer le mot de passe
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="password_confirmation"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        required
                                        tabIndex={4}
                                        autoComplete="new-password"
                                        value={data.password_confirmation}
                                        onChange={(e) => setData('password_confirmation', e.target.value)}
                                        disabled={processing}
                                        placeholder="••••••••"
                                        className="bg-slate-800/50 border-slate-600 text-white placeholder-slate-400 h-12 pr-12 input-glow"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOffIcon className="w-5 h-5" />
                                        ) : (
                                            <EyeIcon className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>

                                {data.password_confirmation && (
                                    <div className="flex items-center mt-2">
                                        {data.password === data.password_confirmation ? (
                                            <div className="flex items-center text-green-400 text-sm">
                                                <CheckCircleIcon className="w-4 h-4 mr-2" />
                                                Les mots de passe correspondent
                                            </div>
                                        ) : (
                                            <div className="flex items-center text-red-400 text-sm">
                                                <span className="w-4 h-4 mr-2">✗</span>
                                                Les mots de passe ne correspondent pas
                                            </div>
                                        )}
                                    </div>
                                )}

                                <InputError message={errors.password_confirmation} />
                            </div>
                            <Button
                                type="submit"
                                className="w-full h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-lg hover-lift animate-pulse-glow transition-all duration-300"
                                tabIndex={5}
                                disabled={processing}
                            >
                                {processing ? (
                                    <div className="flex items-center">
                                        <LoaderCircle className="w-5 h-5 animate-spin mr-2" />
                                        Création du compte...
                                    </div>
                                ) : (
                                    <div className="flex items-center">
                                        Créer mon compte
                                    </div>
                                )}
                            </Button>
                        </form>

                        <div className="mt-8 text-center">
                            <p className="text-slate-400 text-sm">
                                Déjà un compte ?{' '}
                                <TextLink
                                    href={route('login')}
                                    className="text-purple-400 hover:text-purple-300 font-medium transition-colors"
                                    tabIndex={6}
                                >
                                    Se connecter
                                </TextLink>
                            </p>
                        </div>
                    </div>
                    <div className={`mt-4 text-center transition-all duration-1000 delay-500 ${isVisible ? 'animate-in' : 'opacity-0'}`}>
                        <p className="text-slate-500 text-xs">
                            🔒 Vos données sont protégées par un chiffrement SSL 256-bit
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
