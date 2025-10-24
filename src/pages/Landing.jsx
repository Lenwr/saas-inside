import React from "react";
import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-konoha-sand via-konoha-mist to-konoha-dusk text-konoha-wood font-body flex flex-col animate-fade-in">
      {/* Navbar */}
      <nav className="flex md:flex-row flex-col items-center justify-around px-8 py-6 max-w-7xl mx-auto w-full">
        <h1 className="text-konoha-leaf my-8 text-3xl font-title tracking-widest">Inside</h1>
        <div className="space-x-4">
          <Link
            to="/login"
            className="px-6 py-2 font-semibold rounded-md text-white bg-konoha-leaf hover:bg-konoha-bark transition"
          >
            Se connecter
          </Link>
          <Link
            to="/adminsignup"
            className="px-6 py-2 font-semibold rounded-md border-2 border-konoha-wood text-konoha-wood hover:bg-konoha-wood hover:text-white transition"
          >
            S’inscrire
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex flex-1 flex-col md:flex-row items-center max-w-7xl mx-auto px-8 py-20 space-y-12 md:space-y-0">
        <section className="md:w-1/2 space-y-6 animate-slide-in-bottom">
          <h2 className="text-5xl font-title leading-tight tracking-tight">
            Gérez votre entreprise comme un village bien organisé 🌿
          </h2>
          <p className="text-konoha-wood/80 text-lg">
            Inside est une plateforme tout-en-un pensée pour les équipes modernes. Gagnez en sérénité et en efficacité avec un système fluide, clair et inspiré des grandes sagesses de Konoha.
          </p>
          <div className="space-x-4">
            <Link
              to="/adminsignup"
              className="px-8 py-3 bg-konoha-leaf text-white font-semibold rounded-lg shadow hover:bg-konoha-bark transition"
            >
              Créer mon compte
            </Link>
          </div>
        </section>
        <section className="md:w-1/2">
          <img
            src="https://i.pinimg.com/736x/46/f0/ff/46f0ff3b9284a0871a3e2ab40d94f083.jpg"
            alt="Village de Konoha"
            className="rounded-xl shadow-xl mx-auto w-[70%]"
          />
        </section>
      </main>

      {/* Fonctionnalités */}
      <section className="bg-white py-16">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-10">
          {[
            {
              title: "Planification intuitive",
              text: "Gérez les emplois du temps, disponibilités et rendez-vous de vos collaborateurs avec fluidité.",
              icon: "📅"
            },
            {
              title: "Gestion des équipes",
              text: "Invitez, hiérarchisez et responsabilisez vos équipes. Un vrai système de village caché !",
              icon: "👥"
            },
            {
              title: "Suivi des tâches",
              text: "Créez des To-Do Lists partagées, suivez la progression en temps réel et ne perdez jamais le fil.",
              icon: "✅"
            }
          ].map((feat, index) => (
            <div
              key={index}
              className="bg-konoha-sand/20 p-6 rounded-xl shadow hover:shadow-md transition-transform duration-300 hover:scale-105"
            >
              <div className="text-4xl mb-4">{feat.icon}</div>
              <h3 className="font-semibold text-xl text-konoha-wood">{feat.title}</h3>
              <p className="text-konoha-wood/70 mt-2">{feat.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Témoignages */}
      <section className="bg-konoha-sand/30 py-16">
        <div className="max-w-5xl mx-auto px-6 space-y-8">
          <h3 className="text-3xl font-bold text-center text-konoha-wood">Ils parlent de nous</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="italic text-konoha-wood/80">
                “Inside m’a permis de structurer mon équipe comme jamais auparavant. C’est simple, rapide, et inspirant.”
              </p>
              <div className="mt-4 font-semibold">— Ayaka S., RH chez Leaf Corp</div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="italic text-konoha-wood/80">
                “J’ai remplacé 3 outils par Inside. Une vraie révolution dans notre productivité.”
              </p>
              <div className="mt-4 font-semibold">— Hugo K., CEO chez HiddenTech</div>
            </div>
          </div>
        </div>
      </section>

      {/* Capture d’écran (mockup UI) */}
      <section className="py-16">
        <div className="text-center mb-8">
          <h3 className="text-3xl font-bold text-konoha-wood">Un aperçu de l'interface</h3>
        </div>
        <div className="max-w-4xl mx-auto px-6">
          <img
            src="https://cdn.dribbble.com/userupload/14702488/file/original-cdfb79ea94d833581b664b359d43f7d0.png"
            alt="Capture Inside"
            className="rounded-2xl shadow-lg border border-konoha-wood/10"
          />
        </div>
      </section>

      {/* CTA Sticky */}
      <div className="fixed bottom-4 right-4">
        <Link
          to="/adminsignup"
          className="bg-konoha-leaf text-white px-6 py-3 rounded-full shadow-lg hover:bg-konoha-bark transition animate-bounce"
        >
          Commencer maintenant 🚀
        </Link>
      </div>

      {/* Footer */}
      <footer className="text-konoha-wood/60 text-center py-6 text-sm tracking-wider">
        &copy; {new Date().getFullYear()} Inside • Pensé pour les leaders de demain. Construit avec sagesse 🌿
      </footer>
    </div>
  );
}
