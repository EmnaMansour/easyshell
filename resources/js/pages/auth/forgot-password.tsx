import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle, MailIcon, ArrowLeftIcon, KeyIcon, SparklesIcon } from 'lucide-react';
import { FormEventHandler, useState, useEffect } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type ForgotPasswordForm = {
    email: string;
};

interface ForgotPasswordProps {
    status?: string;
}

export default function ForgotPassword({ status }: ForgotPasswordProps) {
    const { data, setData, post, processing, errors } = useForm<Required<ForgotPasswordForm>>({
        email: '',
    });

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
        post(route('password.email'));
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

                @keyframes bounce-gentle {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-10px); }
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

                .animate-bounce-gentle {
                    animation: bounce-gentle 2s ease-in-out infinite;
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

                .success-container {
                    background: rgba(34, 197, 94, 0.1);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(34, 197, 94, 0.2);
                    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
                }
            `}</style>

            <Head title="Mot de passe oublié" />

            {/* Cursor glow effect */}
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
                        <p className="text-slate-400">Réinitialisation du mot de passe</p>
                    </div>

                    {status ? (
                        <div className={`success-container rounded-2xl p-8 mb-6 text-center transition-all duration-1000 delay-200 ${isVisible ? 'animate-in' : 'opacity-0'}`}>
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/20 rounded-full mb-4 animate-bounce-gentle">
                                <MailIcon className="w-8 h-8 text-green-400" />
                            </div>
                            <h2 className="text-2xl font-bold mb-4 text-green-400">
                                Email envoyé !
                            </h2>
                            <p className="text-green-300 mb-6">
                                {status}
                            </p>
                            <TextLink
                                href={route('login')}
                                className="inline-flex items-center text-purple-400 hover:text-purple-300 font-medium transition-colors"
                            >
                                <ArrowLeftIcon className="w-4 h-4 mr-2" />
                                Retour à la connexion
                            </TextLink>
                        </div>
                    ) : (
                        <div className={`form-container rounded-2xl p-8 transition-all duration-1000 delay-200 ${isVisible ? 'animate-in' : 'opacity-0'}`}>
                            <div className="text-center mb-8">
                                <h2 className="text-2xl font-bold mb-4 gradient-text">
                                    Mot de passe oublié ?
                                </h2>
                                <p className="text-slate-400 leading-relaxed">
                                    Pas de souci ! Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
                                </p>
                            </div>

                            <form onSubmit={submit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-slate-300 font-medium">
                                        Adresse email
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="email"
                                            type="email"
                                            required
                                            autoFocus
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="Saisir votre adresse email"
                                            className="bg-slate-800/50 border-slate-600 text-white placeholder-slate-400 h-12 pl-12 input-glow"
                                        />
                                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
                                            <MailIcon className="w-5 h-5" />
                                        </div>
                                    </div>
                                    <InputError message={errors.email} />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-lg hover-lift animate-pulse-glow transition-all duration-300"
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <div className="flex items-center">
                                            <LoaderCircle className="w-5 h-5 animate-spin mr-2" />
                                            Envoi en cours...
                                        </div>
                                    ) : (
                                        <div className="flex items-center">
                                            Envoyer le lien de réinitialisation
                                        </div>
                                    )}
                                </Button>
                            </form>

                            <div className="mt-8 text-center">
                                <TextLink
                                    href={route('login')}
                                    className="inline-flex items-center text-purple-400 hover:text-purple-300 font-medium transition-colors"
                                >
                                    <ArrowLeftIcon className="w-4 h-4 mr-2" />
                                    Retour à la connexion
                                </TextLink>
                            </div>
                        </div>
                    )}

                    <div className={`mt-6 text-center transition-all duration-1000 delay-400 ${isVisible ? 'animate-in' : 'opacity-0'}`}>
                        <p className="text-slate-500 text-xs">
                            🔒 Processus sécurisé de réinitialisation
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
