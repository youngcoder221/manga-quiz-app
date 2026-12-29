# 🎌 Manga Quiz App

![CI](https://github.com/youngcoder221/manga-quiz-app/actions/workflows/ci.yml/badge.svg)

Application universelle (**iOS, Android & Web**) de quiz et de culture Manga/Anime, développée avec **Expo (SDK 58)**, **TypeScript**, **NativeWind** et **Supabase**.

🌐 **Démo Web en direct :** [manga-quiz-app-five.vercel.app](https://manga-quiz-app-five.vercel.app)

---

## ✨ Fonctionnalités

* **Défi du Jour (façon Mangadle) :** 1 personnage mystère par jour déterminé de façon déterministe par la date, portrait flouté progressif, indices par paliers et autocomplétion (par nom ou anime).
* **Quiz Classique :** 10 questions générées dynamiquement depuis l’API GraphQL d’AniList (Studios, Années, Personnages, Affiches) avec chronomètre 15s, combos et retours haptiques.
* **Devinette Personnages :** Reconnaissance de portraits avec révélation de l’œuvre.
* **Duel 1v1 en temps réel :** Salles privées via code à 5 caractères propulsées par **Supabase Realtime** (Broadcast & Presence), scores en direct et système de **Revanche** (*Handshake*).
* **Culture & Wiki :** Catalogue des animes populaires avec recherche instantanée par titre ou genre.
* **Profil & Classement Mondial :** Progression XP/Niveaux, statistiques par thème, authentification Cloud Supabase et Top 50 mondial.

---

## 🛠️ Stack Technique & Architecture

* **Frontend Universel :** Expo SDK 58, Expo Router, React Native, TypeScript (`strict`), NativeWind (Tailwind CSS), Lucide Icons.
* **État & Données :** Zustand (persistance `AsyncStorage` + synchro Cloud), TanStack Query, Zod (validation runtime des schémas AniList).
* **Backend & Temps Réel :** Supabase (PostgreSQL, Row Level Security, Auth, Realtime WebSockets).
* **Qualité & CI/CD :** Tests unitaires Jest (`jest-expo`), Typecheck strict (`tsc --noEmit`), GitHub Actions CI, déploiement Web continu sur Vercel et build Android APK via EAS.

```text
src/
├── app/            # Routes Expo Router (Mobile + Web)
├── components/ui/  # Composants UI réutilisables (BentoCard...)
├── features/       # Architecture modulaire par domaine (anime, auth, duel, leaderboard, player, quiz)
└── lib/            # Clients partagés (Supabase SSR-safe, QueryClient, Haptics)
```

---

## 🚀 Lancer le projet en local

1. **Cloner et installer :**
   ```bash
   git clone https://github.com/youngcoder221/manga-quiz-app.git
   cd manga-quiz-app
   npm install
   ```

2. **Configurer l’environnement :**
   Copie `.env.example` vers `.env` et renseigne tes clés Supabase :
   ```bash
   cp .env.example .env
   ```

3. **Démarrer l'application :**
   ```bash
   npx expo start
   ```

4. **Vérifications qualité :**
   ```bash
   npm run typecheck
   npm test
   ```