import React, { useEffect, useRef, useState } from 'react'
import { Link } from '@inertiajs/react'
import { ServerIcon, ShieldIcon, ClockIcon, UserIcon, ArrowRightIcon, SparklesIcon } from 'lucide-react'
import Navbar from '../components/PublicNavbar'

const Home: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)
  const featuresRef = useRef<HTMLDivElement>(null)
  const ctaRef = useRef<HTMLDivElement>(null)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    // Mouse movement effect
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)

    // Intersection Observer for animations
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in')
          }
        })
      },
      { threshold: 0.1 }
    )

    const elements = document.querySelectorAll('.animate-on-scroll')
    elements.forEach((el) => observer.observe(el))

    // Initial hero animation
    setTimeout(() => setIsVisible(true), 100)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      observer.disconnect()
    }
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden">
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

        .animate-on-scroll {
          opacity: 0;
          transform: translateY(60px);
          transition: all 0.8s ease-out;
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

        .glow-effect {
          box-shadow: 0 0 30px rgba(147, 51, 234, 0.5);
        }

        .hover-lift {
          transition: all 0.3s ease;
        }

        .hover-lift:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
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

        .card-hover {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .card-hover:hover {
          transform: translateY(-12px) scale(1.02);
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.4);
        }

        .text-shimmer {
          background: linear-gradient(90deg, #fff 0%, #94a3b8 50%, #fff 100%);
          background-size: 200% 100%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer 2s linear infinite;
        }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>

      {/* Cursor glow effect */}
      <div
        className="cursor-glow"
        style={{
          left: mousePosition.x,
          top: mousePosition.y,
        }}
      />

      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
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

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className={`transition-all duration-1000 ${isVisible ? 'animate-slide-left' : 'opacity-0'}`}>

            </div>

            <h1 className={`text-6xl md:text-8xl font-bold mb-8 leading-tight transition-all duration-1000 delay-200 ${isVisible ? 'animate-in' : 'opacity-0'}`}>
              <span className="text-shimmer">EasyShell</span>
              <br />
              <span className="text-4xl md:text-6xl gradient-text">Réinventé</span>
            </h1>

            <p className={`text-xl md:text-2xl mb-12 max-w-3xl mx-auto text-slate-300 leading-relaxed transition-all duration-1000 delay-400 ${isVisible ? 'animate-in' : 'opacity-0'}`}>
              Gérez vos serveurs avec une interface moderne, intuitive et ultra-performante.
              L'avenir de l'administration système commence ici.
            </p>

            <div className={`flex flex-col sm:flex-row items-center justify-center gap-6 transition-all duration-1000 delay-600 ${isVisible ? 'animate-in' : 'opacity-0'}`}>
              <Link
                href="/register"
                className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full font-semibold text-lg hover-lift animate-pulse-glow overflow-hidden"
              >
                <span className="relative z-10 flex items-center">
                  Commencer gratuitement
                  <ArrowRightIcon className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>

              <Link
                href="/login"
                className="px-8 py-4 glass-effect rounded-full font-semibold text-lg hover-lift"
              >
                Se connecter
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-32 bg-gradient-to-b from-slate-950 to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20 animate-on-scroll">
            <h2 className="text-5xl font-bold mb-6 gradient-text">
              Fonctionnalités Premium
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Des outils révolutionnaires pour une gestion serveur de nouvelle génération
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: ServerIcon,
                title: "Gestion Centralisée",
                description: "Interface unifiée pour tous vos serveurs avec tableau de bord intelligent",
                color: "from-blue-500 to-cyan-500"
              },
              {
                icon: ShieldIcon,
                title: "Sécurité Avancée",
                description: "Chiffrement de bout en bout et authentification multi-facteurs",
                color: "from-green-500 to-emerald-500"
              },
              {
                icon: ClockIcon,
                title: "Temps Réel",
                description: "Monitoring instantané avec alertes intelligentes et prédictives",
                color: "from-purple-500 to-pink-500"
              },
              {
                icon: UserIcon,
                title: "Collaboration",
                description: "Gestion d'équipe avec rôles granulaires et permissions avancées",
                color: "from-orange-500 to-red-500"
              }
            ].map((feature, index) => (
              <div
                key={index}
                className="animate-on-scroll card-hover"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="relative group glass-effect rounded-2xl p-8 h-full">
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300`} />

                  <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${feature.color} mb-6`}>
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>

                  <h3 className="text-2xl font-bold mb-4 text-white">
                    {feature.title}
                  </h3>

                  <p className="text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
<section className="relative py-32 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
  <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Ccircle%20fill%3D%22%23667eea%22%20opacity%3D%220.08%22%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%2230%22/%3E%3Cpath%20d%3D%22M30%2015a15%2015%200%201%201%200%2030%2015%2015%200%200%201%200-30z%22%20fill%3D%22%23764ba2%22%20opacity%3D%220.08%22/%3E%3C/g%3E%3C/svg%3E')]"></div>
  <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-on-scroll">
    <h2 className="text-5xl font-bold mb-8 text-shimmer">
      Prêt à révolutionner votre infrastructure ?
    </h2>

          <p className="text-xl text-slate-300 mb-12 leading-relaxed">
            Rejoignez plus de 10,000 administrateurs système qui ont déjà adopté
            l'avenir de la gestion serveur avec EasyShell.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link
              href="/register"
              className="group px-10 py-5 bg-white text-slate-900 rounded-full font-bold text-lg hover-lift shadow-2xl"
            >
              <span className="flex items-center">
                Démarrer maintenant
                <ArrowRightIcon className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-8 md:mb-0">
              <h3 className="text-3xl font-bold gradient-text">EasyShell</h3>
              <p className="text-slate-400 mt-2">
                L'avenir de la gestion serveur
              </p>
            </div>

            <div className="flex space-x-8">
              {[
                { href: "/", label: "Accueil" },
                { href: "/about", label: "À propos" },
                { href: "/contact", label: "Contact" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-slate-400 hover:text-purple-400 transition-colors font-medium"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-800 text-center text-slate-500">
            <p>© {new Date().getFullYear()} EasyShell. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Home
