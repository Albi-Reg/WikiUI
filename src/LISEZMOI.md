# Sources de WikiUI

`wikiui.user.js` (à la racine) est **reconstruit** à partir de ce dossier par `node build.mjs`. On modifie ici, jamais le fichier reconstruit. Il reste dans le dépôt, car c'est lui que l'app Userscripts télécharge (adresse raw à ne jamais changer).

Les morceaux sont recollés tels quels, dans l'ordre de leur numéro, dans une seule fonction englobante, ouverte dans `00-entete.js` et fermée dans `15-montage.js`. Ce ne sont pas des modules : toutes les variables restent partagées comme avant. `styles.css` est placé dans la constante `CSS`, juste avant le montage ; il ne doit contenir ni accent grave ni `${`.

| Fichier | Contenu |
|---|---|
| 00-entete.js | en-tête userscript (@version), ouverture de la fonction |
| 01-socle.js | SOCLE : logique d'interface réutilisable (miroir, agencements, édition sur place, messages, mise à jour sur place), sans rien de propre aux cartes |
| 01-titres.js | police des titres (Space Grotesk, licence OFL), embarquée dans le script |
| 01-stockage.js | load / store, objets DB, UI… |
| 02-design.js | design des cartes, designCSS, sizeCSS |
| 02-meandres.js | dessin des méandres (cadres, fond Rareté, shiny), calculé une fois |
| 03-reseau.js | capture passive (window.fetch), REST, étiquettes, verrous |
| 04-journal.js | journal réseau du mode développeur |
| 05-paquets.js | panneau de paquet : agencement UI.pkl, édition sur place, placement, étiquettes auto posées en passant |
| 06-marche.js | notifications, ventes, origine des cartes |
| 06-vente.js | cartes en vente ou parties : réserve, tri après synchro, fenêtre « En vente », ventes préparées (« À lancer ») |
| 07-synchro.js | synchronisation, prix ₩ |
| 08-donnees.js | vues, filtres, tris, thèmes, doublons |
| 09-rendu.js | card(), render(), panneau ☰, Toute la vue, fenêtres |
| 10-editeur-cartes.js | écran « Cartes » (bouton à côté de ◈) |
| 10-fiche.js | barres d'une carte (fiche du site, enchère) et écran de la file de prix : agencement UI.fl, blocs, édition sur place |
| 11-reglages.js | rubriques des réglages |
| 12-themes.js | Réglages > Thèmes |
| 13-profil.js | chiffres du joueur, synchro et rubriques, pour le Profil du site et Paramètres |
| 13-amis.js | thèmes d'après les étiquettes d'un ami (retenues au passage dans un échange), panneau par-dessus l'échange (0.78) |
| 13-site.js | habillage des pages de WikiMasters : Collection, Échanges, Marché, fenêtres d'échange |
| 13-vendre.js | fenêtre « Mettre aux enchères » du site à notre style (0.63) |
| 13-vues.js | vues de WikiUI servies dans la Collection du site (0.50) |
| 13-barre.js | la Navbar des pages du site : pages, recherche, sélection, filtres (0.49, réunie en 0.57) |
| 13-menu.js | barre de menu du site en verre dépoli, la page passe dessous (0.68) |
| 13-entete.js | en-tête collé en haut du Marché, de la Collection Globale et des Échanges, choix des cartes, action de page flottante (0.52) |
| 08-sensible.js | « Contenu sensible » du site suivi par nos cartes (0.53) |
| 13-profil-site.js | page Profil du site : blocs de stats, lien vers nos réglages, vitrines (0.53) |
| 13-parametres.js | rubriques de WikiUI dans la page Paramètres du site (0.51) |
| 10-commerce.js | commerce déplié : graphique des prix, dernières ventes (0.55) |
| 13-enchere.js | page d'une enchère du site, sur la structure de la fiche (0.54) |
| 13-fiche-nav.js | la Navbar d'une carte (‹ place › ✕), fiche du site et de l'enchère, flèches sans geste simulé (0.54) |
| 14-interactions.js | act / act0 (toutes les actions) |
| 15-montage.js | mount(), écouteurs, chargement, fermeture de la fonction |
| styles.css | tous les styles (#wcx …) |

Avant un push : `node build.mjs`, `node --check wikiui.user.js`, puis le banc de test (`tests/LISEZMOI.md`).
