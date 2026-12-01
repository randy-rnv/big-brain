# Big Brain 🧠

Deux petits jeux d'arcade rétro néon qui piègent le cerveau, jouables directement dans le navigateur.
Créés pendant la game jam **Player One** du meetup AI First (30/11/2026, chez Lenstra).

Chaque nom de couleur est écrit dans une **autre** couleur que celle qu'il nomme : le mot BLEU en orange, JAUNE en rouge…
Il faut lire le mot, sans se laisser avoir par la couleur de l'encre (effet Stroop).

**Jouer en ligne :** [Big Brain](https://randy-rnv.github.io/big-brain/) · [Big Brain Catch](https://randy-rnv.github.io/big-brain/catch/)

---

## Les jeux

### Big Brain

Une grille 4×4 de noms de couleurs. Clique sur le mot demandé avant la fin du chrono.

- Une consigne par manche : « Clique sur le mot **JAUNE** ».
- Un piège à chaque manche : un autre mot écrit dans la couleur demandée.
- 3 vies : une erreur ou un temps écoulé coûte une vie.
- Combo ×2 après 5 bonnes réponses d'affilée.
- Tous les 10 points, une manche **INVERSION** : clique sur ce qui est *écrit en* la couleur demandée.
- Le chrono raccourcit et la grille se remplit au fil du score.

### Big Brain Catch

Les mots tombent : attrape le bon dans ton panier, abats les intrus.

| Commande | Action |
| --- | --- |
| `←` `→` | Déplacer le panier |
| `Espace` | Tirer vers le haut |
| `Échap` | Quitter la partie et revenir au menu |

| Événement | Résultat |
| --- | --- |
| Bon mot attrapé | +1 point (+2 en combo), nouvelle consigne |
| Intrus abattu | +1 point |
| Intrus attrapé | Une vie en moins |
| Bon mot abattu | Une vie en moins, aucun point |
| Bon mot raté (il sort par le bas) | Une vie en moins |

Les mots tombent de plus en plus vite et la musique accélère avec le score.

---

## Lancer le jeu en local

Aucune installation ni serveur : ouvrez `index.html` dans un navigateur récent (Chrome, Firefox, Safari, Edge).
Big Brain Catch s'ouvre depuis le lien de l'écran d'accueil, ou directement via `catch/index.html`.

Toutes les bibliothèques et la police sont incluses dans le dépôt : le jeu fonctionne sans connexion internet.

Big Brain Catch a besoin de **WebGL**, disponible dans tous les navigateurs récents.

---

## Structure du projet

```
├── index.html            Big Brain
├── css/                  Styles partagés par les deux jeux
│   ├── font.css          Police Press Start 2P (intégrée en base64)
│   ├── base.css          Couleurs, décor synthwave, boutons
│   ├── screens.css       Écrans d'accueil et de fin
│   ├── game.css          HUD, chrono, grille
│   └── effects.css       Tremblement, flash, particules
├── js/                   Big Brain + modules partagés
│   ├── config.js         Réglages de Big Brain
│   ├── utils.js          Outils et meilleur score       (partagé)
│   ├── sound.js          Bruitages Web Audio            (partagé)
│   ├── music.js          Musique de fond générée        (partagé)
│   ├── effects.js        Effets visuels DOM             (partagé)
│   ├── round.js          Génération d'une manche
│   ├── ui.js             Affichage
│   ├── game.js           Règles et boucle de jeu
│   └── main.js           Point d'entrée
├── catch/                Big Brain Catch
│   ├── index.html
│   ├── css/catch.css
│   └── js/
│       ├── config.js     Réglages (vitesses, tir, difficulté)
│       ├── input.js      Clavier
│       ├── world.js      Panier, mots, tirs, collisions
│       ├── renderer.js   Rendu PixiJS et filtres néon
│       ├── ui.js         Écrans et HUD
│       ├── game.js       Règles et boucle de jeu
│       └── main.js       Point d'entrée
├── vendor/pixi/          PixiJS et pixi-filters
└── fonts/                Police Press Start 2P et sa licence
```

La difficulté de chaque jeu se règle dans son `config.js`.

---

## Technique

- HTML, CSS et JavaScript, sans outil de compilation.
- Scripts classiques (pas de modules ES) pour que le jeu s'ouvre aussi en double-cliquant sur `index.html`.
- Sons et musique générés par le code avec la Web Audio API : aucun fichier audio.
- Big Brain Catch est rendu avec PixiJS (WebGL) et des filtres : bloom, écran CRT, glitch et onde de choc.
- Le meilleur score est enregistré dans le navigateur (`localStorage`).

---

## Crédits et licences

| Ressource | Auteur | Licence |
| --- | --- | --- |
| [PixiJS](https://github.com/pixijs/pixijs) 8.23 | PixiJS Team | MIT (`vendor/pixi/LICENSE-pixi.js`) |
| [pixi-filters](https://github.com/pixijs/filters) 6.1.5 | PixiJS Team | MIT (`vendor/pixi/LICENSE-pixi-filters`) |
| [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) | CodeMan38 | SIL Open Font License 1.1 (`fonts/LICENSE-press-start-2p.txt`) |

Créé avec l'aide d'une IA pendant la game jam Player One — AI First, édition 13.
