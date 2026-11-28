# UniCare — Signaler. Suivre. Résoudre.

Prototype de démonstration (HTML / CSS / JavaScript, sans serveur ni installation).

## Lancer la démo
- **Le plus simple** : double-cliquez sur `index.html`.
- **Recommandé** (pour la démo devant la classe) : dans ce dossier, lancez `python -m http.server 5520`, puis ouvrez http://localhost:5520
- **En ligne** (lien public + QR code fonctionnel sur téléphone) : glissez le dossier sur https://app.netlify.com/drop

## Pages
| Page | Rôle |
|---|---|
| `index.html` | Accueil du portail étudiant |
| `connexion.html` | Choix de l'espace étudiant ou admin (code démo : **admin2026**) |
| `assistant.html` | Chatbot en plein écran (également disponible en bulle sur toutes les pages) |
| `signaler.html` | Formulaire de signalement (score de priorité, photo, chronomètre < 60 s) |
| `suivi.html` | Suivi d'un ticket, historique, annulation, évaluation de 0 à 10 |
| `faq.html` | Base de connaissances vérifiée (41 questions, 7 rubriques) |
| `affiche.html` | Affiche QR « Un problème dans cette salle ? » à imprimer |
| `admin.html` | Gestion des tickets : liste, Kanban glisser-déposer, affectation, règles automatiques, export CSV, **scénario panne Wi-Fi** |
| `dashboard.html` | KPI et graphiques (délais, catégories, bâtiments, satisfaction, chatbot) |
| `tests.html` | Mesure de la précision du chatbot (objectif SMART ≥ 90 %) |
| `projet.html` | Dossier de gestion de projet : SMART en direct, WBS, Gantt, risques |

## Le chatbot
- **Fonctionne à 100 % hors ligne** : moteur de compréhension local (normalisation, synonymes, correction des fautes, similarité TF-IDF, seuil de confiance).
- **Précision : 98,6 % (71/72)** sur le jeu de test de `tests.html` (questions formulées autrement que dans la base, fautes de frappe, questions hors sujet).
- Ne répond jamais au hasard : hors périmètre → « je préfère ne pas inventer » + **transmission à un conseiller** (crée un ticket).
- Crée des tickets depuis la conversation (« le wifi ne marche pas en B12 ») et donne le statut d'un ticket (« TCK-0012 »).
- **Mode IA optionnel** (icône ⚙ dans le chat) : Groq (gratuit), Google Gemini (gratuit), OpenRouter (modèles :free) ou xAI Grok. Le LLM est ancré sur la base vérifiée et n'est appelé que si la base locale n'est pas sûre. Si l'API est indisponible, la base locale prend le relais.
  - Clé gratuite Groq : https://console.groq.com/keys — la clé reste dans le navigateur.

## Modifier le contenu
- Questions/réponses : `js/data.js` (tableau `KB`).
- Questions de test : `js/tests-data.js` (ou directement depuis `tests.html`).
- Les données de démo (46 tickets) sont dans le navigateur ; bouton « Réinitialiser » dans `admin.html`.
