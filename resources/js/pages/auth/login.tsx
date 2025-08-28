import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle, EyeIcon, EyeOffIcon, ShieldCheckIcon, SparklesIcon, HomeIcon } from 'lucide-react';
import { FormEventHandler, useState, useEffect } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type LoginForm = {
    email: string;
    password: string;
    remember: boolean;
};

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm<Required<LoginForm>>({
        email: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener('mousemove', handleMouseMove);

        setTimeout(() => setIsVisible(true), 100);

        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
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
            `}</style>

            <Head title="Connexion" />

            <div
                className="cursor-glow"
                style={{
                    left: mousePosition.x,
                    top: mousePosition.y,
                }}
            />

            <div className="absolute inset-0 hero-bg opacity-10" />

            <div className="absolute inset-0">
                {[...Array(15)].map((_, i) => (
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
                        <div className="absolute top-4 right-4 z-50">
                        </div>
                        <p className="text-slate-400">Connexion sécurisée</p>
                    </div>

                    <div className={`form-container rounded-2xl p-8 transition-all duration-1000 delay-200 ${isVisible ? 'animate-in' : 'opacity-0'}`}>
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold mb-2 gradient-text">
                                Bon retour !
                            </h2>
                            <p className="text-slate-400">
                                Connectez-vous à votre espace
                            </p>
                        </div>

                        {status && (
                            <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400 text-sm text-center">
                                {status}
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-slate-300 font-medium">
                                    Adresse email
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="Saisissez votre adresse email"
                                    className="bg-slate-800/50 border-slate-600 text-white placeholder-slate-400 h-12 input-glow"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password" className="text-slate-300 font-medium">
                                        Mot de passe
                                    </Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={route('password.request')}
                                            className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                                            tabIndex={5}
                                        >
                                            Mot de passe oublié ?
                                        </TextLink>
                                    )}
                                </div>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        tabIndex={2}
                                        autoComplete="current-password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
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
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center space-x-3">
                                <Checkbox
                                    id="remember"
                                    checked={data.remember}
                                    onCheckedChange={(checked) => setData('remember', checked as boolean)}
                                    tabIndex={3}
                                    className="border-slate-600 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                                />
                                <Label htmlFor="remember" className="text-slate-300 text-sm">
                                    Se souvenir de moi
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-lg hover-lift animate-pulse-glow transition-all duration-300"
                                tabIndex={4}
                                disabled={processing}
                            >
                                {processing ? (
                                    <div className="flex items-center">
                                        <LoaderCircle className="w-5 h-5 animate-spin mr-2" />
                                        Connexion...
                                    </div>
                                ) : (
                                    <div className="flex items-center">
                                        Se connecter
                                    </div>
                                )}
                            </Button>
                        </form>

                        <div className="mt-8 text-center space-y-4">
                            <p className="text-slate-400 text-sm">
                                Pas encore de compte ?{' '}
                                <TextLink
                                    href={route('register')}
                                    className="text-purple-400 hover:text-purple-300 font-medium transition-colors"
                                    tabIndex={6}
                                >
                                    Créer un compte administrateur
                                </TextLink>
                            </p>

                            <div className="flex items-center justify-center space-x-4">
                                <TextLink
                                    href={route('home')}
                                    className="inline-flex items-center text-slate-400 hover:text-white font-medium transition-colors group"
                                    tabIndex={7}
                                >
                                    <HomeIcon className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                                    Retour à l'accueil
                                </TextLink>
                            </div>
                        </div>
                    </div>

                    <div className={`mt-6 text-center transition-all duration-1000 delay-400 ${isVisible ? 'animate-in' : 'opacity-0'}`}>
                        <p className="text-slate-500 text-xs">
                            🔒 Connexion sécurisée avec chiffrement de bout en bout
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
