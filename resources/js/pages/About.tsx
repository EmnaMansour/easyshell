import React, { useEffect, useRef, useState } from 'react'
import { Link } from '@inertiajs/react'
import { AwardIcon, UsersIcon, TrendingUpIcon, ArrowRightIcon, SparklesIcon } from 'lucide-react'
import Navbar from '../components/PublicNavbar'

const About: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const heroRef = useRef<HTMLDivElement>(null)
  const storyRef = useRef<HTMLDivElement>(null)
  const valuesRef = useRef<HTMLDivElement>(null)
  const teamRef = useRef<HTMLDivElement>(null)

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

            <h1 className={`text-6xl md:text-8xl font-bold mb-8 leading-tight transition-all duration-1000 delay-200 ${isVisible ? 'animate-in' : 'opacity-0'}`}>
              <span className="text-shimmer">À Propos</span>
              <br />
              <span className="text-4xl md:text-6xl gradient-text">de Nous</span>
            </h1>

            <p className={`text-xl md:text-2xl mb-12 max-w-3xl mx-auto text-slate-300 leading-relaxed transition-all duration-1000 delay-400 ${isVisible ? 'animate-in' : 'opacity-0'}`}>
              Découvrez l'équipe passionnée qui révolutionne la gestion de serveurs
              avec des solutions innovantes et ultra-performantes.
            </p>
          </div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="relative py-32 bg-gradient-to-b from-slate-950 to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="animate-on-scroll">
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl opacity-20 blur-xl" />
                <img
                  src="https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80"
                  alt="Notre équipe"
                  className="relative rounded-2xl shadow-2xl hover-lift"
                />
              </div>
            </div>

            <div className="animate-on-scroll">
              <h2 className="text-5xl font-bold mb-8 gradient-text">
                Notre Histoire
              </h2>
              <div className="space-y-6">
                <p className="text-lg text-slate-300 leading-relaxed">
                  Fondée en 2025, EasyShell est née de la frustration d'une équipe
                  d'administrateurs système qui cherchaient un outil révolutionnaire
                  pour gérer efficacement leurs infrastructures distantes.
                </p>
                <p className="text-lg text-slate-300 leading-relaxed">
                  Après avoir testé de nombreuses solutions existantes et constaté
                  leurs limitations, nous avons décidé de créer notre propre plateforme
                  qui répondrait parfaitement aux besoins des équipes IT modernes.
                </p>
                <p className="text-lg text-slate-300 leading-relaxed">
                  Aujourd'hui, EasyShell est utilisé par des milliers d'entreprises
                  à travers le monde pour surveiller, gérer et optimiser leurs serveurs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="relative py-32 bg-gradient-to-b from-slate-900 to-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20 animate-on-scroll">
            <h2 className="text-5xl font-bold mb-6 gradient-text">
              Nos Valeurs
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Les principes qui guident notre mission révolutionnaire
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: AwardIcon,
                title: "Excellence",
                description: "Nous nous efforçons constamment d'améliorer notre plateforme pour offrir la meilleure expérience possible à nos utilisateurs.",
                color: "from-blue-500 to-cyan-500"
              },
              {
                icon: UsersIcon,
                title: "Collaboration",
                description: "Nous croyons au pouvoir du travail d'équipe et de la collaboration pour résoudre les défis complexes de l'IT.",
                color: "from-green-500 to-emerald-500"
              },
              {
                icon: TrendingUpIcon,
                title: "Innovation",
                description: "Nous explorons constamment de nouvelles technologies pour rester à la pointe de la gestion de serveurs.",
                color: "from-purple-500 to-pink-500"
              }
            ].map((value, index) => (
              <div
                key={index}
                className="animate-on-scroll card-hover"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="relative group glass-effect rounded-2xl p-8 h-full">
                  <div className={`absolute inset-0 bg-gradient-to-br ${value.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300`} />

                  <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${value.color} mb-6`}>
                    <value.icon className="w-8 h-8 text-white" />
                  </div>

                  <h3 className="text-2xl font-bold mb-4 text-white">
                    {value.title}
                  </h3>

                  <p className="text-slate-400 leading-relaxed">
                    {value.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      {/* <section className="relative py-32 bg-gradient-to-b from-slate-950 to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20 animate-on-scroll">
            <h2 className="text-5xl font-bold mb-6 gradient-text">
              Notre Équipe
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Les talents visionnaires qui façonnent l'avenir de EasyShell
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                name: 'Sophie Martin',
                role: 'CEO & Fondatrice',
                image: 'https://randomuser.me/api/portraits/women/32.jpg',
                color: 'from-blue-500 to-cyan-500'
              },
              {
                name: 'Thomas Dubois',
                role: 'CTO',
                image: 'https://randomuser.me/api/portraits/men/45.jpg',
                color: 'from-purple-500 to-pink-500'
              },
              {
                name: 'Julie Leclerc',
                role: 'Lead Developer',
                image: 'https://randomuser.me/api/portraits/women/68.jpg',
                color: 'from-green-500 to-emerald-500'
              },
              {
                name: 'Marc Petit',
                role: 'UX Designer',
                image: 'https://randomuser.me/api/portraits/men/22.jpg',
                color: 'from-orange-500 to-red-500'
              },
            ].map((member, index) => (
              <div
                key={index}
                className="animate-on-scroll card-hover"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="relative group glass-effect rounded-2xl p-6 text-center">
                  <div className={`absolute inset-0 bg-gradient-to-br ${member.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300`} />

                  <div className="relative mb-6">
                    <div className={`absolute -inset-2 bg-gradient-to-br ${member.color} rounded-full opacity-20 blur-lg`} />
                    <img
                      src={member.image}
                      alt={member.name}
                      className="relative w-32 h-32 mx-auto object-cover rounded-full border-4 border-white/10"
                    />
                  </div>

                  <h3 className="text-xl font-bold mb-2 text-white">
                    {member.name}
                  </h3>
                  <p className="text-purple-400 font-medium">
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* CTA Section */}
      <section className="relative py-32 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Ccircle%20fill%3D%22%23667eea%22%20opacity%3D%220.08%22%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%2230%22/%3E%3Cpath%20d%3D%22M30%2015a15%2015%200%201%201%200%2030%2015%2015%200%200%201%200-30z%22%20fill%3D%22%23764ba2%22%20opacity%3D%220.08%22/%3E%3C/g%3E%3C/svg%3E')]"></div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-on-scroll">
          <h2 className="text-5xl font-bold mb-8 text-shimmer">
            Rejoignez-nous dans cette aventure révolutionnaire
          </h2>

          <p className="text-xl text-slate-300 mb-12 leading-relaxed">
            Découvrez comment EasyShell peut transformer votre approche
            de la gestion de serveurs avec des solutions innovantes.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link
              href="/register"
              className="group px-10 py-5 bg-white text-slate-900 rounded-full font-bold text-lg hover-lift shadow-2xl"
            >
              <span className="flex items-center">
                Commencer maintenant
                <ArrowRightIcon className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            <Link
              href="/contact"
              className="px-8 py-4 glass-effect rounded-full font-semibold text-lg hover-lift"
            >
              Nous contacter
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

export default About
