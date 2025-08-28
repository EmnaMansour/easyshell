import React, { useEffect, useRef, useState } from 'react'
import { MapPin, Phone, Mail, CheckCircle, Clock, ArrowRight, Send, ArrowRightIcon, MapPinIcon, SendIcon } from 'lucide-react'
import Navbar from '../components/PublicNavbar'

const Contact: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [formSubmitted, setFormSubmitted] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })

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

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Simulate form submission
    setTimeout(() => {
      setFormSubmitted(true)
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
      })
    }, 500)
  }

  const handleNavigation = (section: string) => {
    // Simulate navigation - in a real app, this would use router
    console.log(`Navigating to: ${section}`)
  }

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

        .input-glow:focus {
          border-color: #8b5cf6;
          box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.3), 0 0 20px rgba(139, 92, 246, 0.2);
        }

        .nav-button {
          background: none;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          transition: color 0.3s ease;
        }

        .nav-button:hover {
          color: #a855f7;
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
              <span className="text-shimmer">Contactez</span>
              <br />
              <span className="text-4xl md:text-6xl gradient-text">Nous</span>
            </h1>

            <p className={`text-xl md:text-2xl mb-12 max-w-3xl mx-auto text-slate-300 leading-relaxed transition-all duration-1000 delay-400 ${isVisible ? 'animate-in' : 'opacity-0'}`}>
              Une question, une suggestion ou besoin d'aide ? Notre équipe passionnée
              est à votre disposition pour révolutionner votre expérience.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Info Section */}
      <section className="relative py-32 bg-gradient-to-b from-slate-950 to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20 animate-on-scroll">
            <h2 className="text-5xl font-bold mb-6 gradient-text">
              Nos Coordonnées
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Plusieurs moyens de nous joindre pour une expérience optimale
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: MapPin,
                title: "Adresse",
                content: ["Trocadéro immeuble kraiem", "Sousse, Tunisie"],
                color: "from-blue-500 to-cyan-500"
              },
              {
                icon: Phone,
                title: "Téléphone",
                content: ["+216 23 45 67 ", "Support 24/7"],
                color: "from-green-500 to-emerald-500"
              },
              {
                icon: Mail,
                title: "Email",
                content: ["contacteasyshell@gmail.com", "Réponse sous 2h"],
                color: "from-purple-500 to-pink-500"
              }
            ].map((contact, index) => (
              <div
                key={index}
                className="animate-on-scroll card-hover"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="relative group glass-effect rounded-2xl p-8 h-full">
                  <div className={`absolute inset-0 bg-gradient-to-br ${contact.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300`} />

                  <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${contact.color} mb-6`}>
                    <contact.icon className="w-8 h-8 text-white" />
                  </div>

                  <h3 className="text-2xl font-bold mb-4 text-white">
                    {contact.title}
                  </h3>

                  <div className="space-y-2">
                    {contact.content.map((line, i) => (
                      <p key={i} className={`${i === 0 ? 'text-white font-medium' : 'text-slate-400'}`}>
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Horaires */}
          <div className="mt-16 animate-on-scroll">
            <div className="glass-effect rounded-2xl p-8 max-w-4xl mx-auto">
              <div className="flex items-center mb-6">
                <div className="inline-flex p-3 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 mr-4">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white">Heures d'ouverture</h3>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { period: "Lundi - Vendredi", hours: "9h00 - 18h00" },
                  { period: "Samedi", hours: "10h00 - 15h00" },
                  { period: "Dimanche", hours: "Fermé" }
                ].map((schedule, index) => (
                  <div key={index} className="text-center p-4 rounded-xl bg-gradient-to-br from-slate-800/50 to-slate-700/50 hover-lift">
                    <p className="font-bold text-white mb-1">{schedule.period}</p>
                    <p className="text-slate-300">{schedule.hours}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="relative py-32 bg-gradient-to-b from-slate-900 to-slate-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-on-scroll">
            <div className="glass-effect rounded-2xl p-8 md:p-12">
              <div className="text-center mb-8">
                <h2 className="text-5xl font-bold mb-6 gradient-text">
                  Envoyez-nous un message
                </h2>
                <p className="text-xl text-slate-400">
                  Partagez vos idées révolutionnaires avec notre équipe
                </p>
              </div>

              {formSubmitted ? (
                <div className="text-center py-16 animate-in">
                  <div className="inline-flex p-6 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 mb-8">
                    <CheckCircle className="w-12 h-12 text-white" />
                  </div>
                  <h3 className="text-3xl font-bold mb-4 text-shimmer">
                    Message envoyé avec succès !
                  </h3>
                  <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
                    Merci de nous avoir contactés. Notre équipe vous répondra
                    dans les plus brefs délais pour révolutionner votre expérience.
                  </p>
                  <button
                    onClick={() => setFormSubmitted(false)}
                    className="px-8 py-4 bg-white text-slate-900 rounded-full font-bold text-lg hover-lift shadow-2xl"
                  >
                    Envoyer un autre message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block text-white font-medium mb-3 text-lg">
                        Nom complet
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full px-6 py-4 bg-slate-800/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none input-glow transition-all duration-300"
                        placeholder="Votre nom complet"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-white font-medium mb-3 text-lg">
                        Adresse email
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full px-6 py-4 bg-slate-800/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none input-glow transition-all duration-300"
                        placeholder="votre@email.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="subject" className="block text-white font-medium mb-3 text-lg">
                      Sujet de votre message
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      className="w-full px-6 py-4 bg-slate-800/50 border border-slate-600 rounded-xl text-white focus:outline-none input-glow transition-all duration-300"
                    >
                      <option value="">Sélectionnez un sujet</option>
                      <option value="support">Support technique</option>
                      <option value="sales">Renseignements commerciaux</option>
                      <option value="partnership">Partenariat</option>
                      <option value="demo">Demande de démonstration</option>
                      <option value="other">Autre</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-white font-medium mb-3 text-lg">
                      Votre message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows={6}
                      className="w-full px-6 py-4 bg-slate-800/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none input-glow transition-all duration-300 resize-none"
                      placeholder="Décrivez votre projet, vos besoins ou vos questions..."
                    />
                  </div>

                  <div className="text-center pt-4">
                    <button
                      type="submit"
                      className="group px-12 py-5 bg-gradient-to-br from-purple-600 to-pink-600 text-white rounded-full font-bold text-lg hover-lift shadow-2xl animate-pulse-glow"
                    >
                      <span className="flex items-center justify-center">
                        <SendIcon className="w-5 h-5 mr-2 group-hover:translate-x-1 transition-transform" />
                        Envoyer le message
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="relative py-32 bg-gradient-to-b from-slate-950 to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-on-scroll">
            <h2 className="text-5xl font-bold mb-6 gradient-text">
              Où nous trouver
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Venez découvrir notre univers révolutionnaire dans nos bureaux parisiens
            </p>
          </div>

          <div className="animate-on-scroll">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl hover-lift">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-pink-600/20 z-10 pointer-events-none" />
              <div className="h-96 bg-gradient-to-br from-slate-800 to-slate-700 flex items-center justify-center">
                <div className="text-center">
                  <div className="inline-flex p-6 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 mb-6">
                    <MapPinIcon className="w-12 h-12 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">Carte Interactive</h3>
                  <p className="text-slate-400">Trocadéro immeuble kraiem Sousse Tunisie</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section
      <section className="relative py-32 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Ccircle%20fill%3D%22%23667eea%22%20opacity%3D%220.08%22%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%2230%22/%3E%3Cpath%20d%3D%22M30%2015a15%2015%200%201%201%200%2030%2015%2015%200%200%201%200-30z%22%20fill%3D%22%23764ba2%22%20opacity%3D%220.08%22/%3E%3C/g%3E%3C/svg%3E')]"></div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-on-scroll">
          <h2 className="text-5xl font-bold mb-8 text-shimmer">
            Prêt à révolutionner votre gestion de serveurs ?
          </h2>

          <p className="text-xl text-slate-300 mb-12 leading-relaxed">
            Rejoignez des milliers d'entreprises qui font confiance à EasyShell
            pour transformer leur infrastructure IT.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <button
              onClick={() => handleNavigation('register')}
              className="group px-10 py-5 bg-white text-slate-900 rounded-full font-bold text-lg hover-lift shadow-2xl"
            >
              <span className="flex items-center">
                Commencer gratuitement
                <ArrowRightIcon className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>

          </div>
        </div>
      </section> */}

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
                <button
                  key={link.href}
                  onClick={() => handleNavigation(link.href)}
                  className="nav-button font-medium"
                >
                  {link.label}
                </button>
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

export default Contact
