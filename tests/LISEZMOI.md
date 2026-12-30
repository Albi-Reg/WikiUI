# Banc de test de WikiUI

Maquette locale de WikiMasters (aucun appel au vrai site) + Playwright (Chromium, écran d'iPhone 390 × 844).
Pour chaque écran : une capture PNG et les styles calculés de tous les éléments de la surcouche.

    node tests/banc.mjs tests/out/avant      # sur la version de référence
    node tests/banc.mjs tests/out/apres      # après modification
    python3 tests/compare.py tests/out/avant tests/out/apres

`compare.py` liste les pixels et propriétés différents par écran (images de différences dans `apres/diff/`) et finit par IDENTIQUE ou DIFFÉRENCES. `SCENE=fiche node tests/banc.mjs …` rejoue un seul écran. Les écrans sont décrits dans `banc.mjs` (SCENES), les données dans `maquette.mjs`.

Limites : Chromium seulement (pas Safari) ; le rebond, le clavier et la barre de Safari restent à vérifier sur iPhone. `tests/out/` n'est pas versionné.

Autres tests : `CARTES=2500 node tests/liste.mjs [script] [référence]` (liste virtuelle : positions, sélection, groupes, fluidité) et `node tests/finitions.mjs` (finitions : réglages, liens, priorité). Les deux finissent par TOUT EST BON.
`node tests/vendre.mjs` : fenêtre « Mettre aux enchères » du site (0.63), plusieurs tailles d'écran, gaucher, fenêtre non reconnue.
`node tests/menu.mjs` : menu du site en verre et en-tête de Paramètres (0.68).

`node tests/file.mjs` : file de prix (0.66), préréglage de l'écran carte, droitier et gaucher.
`node tests/vente.mjs` : cartes en vente, vendues, invendues, et file de prix.
- `node tests/paquet.mjs` : panneau de paquet (étiquettes auto, agencement, rien de couvert sur le site), remontage des styles, Inclure / Exclure, ventes préparées, limite d'enchères.
- `node tests/site.mjs`, `node tests/vues.mjs`, `node tests/pages.mjs [dossier]` : pages du site habillées ; vues dans la Collection ; Paramètres, sélection en une barre, Gagnées / Historique, pilule ◈ (0.51).

## Fausse page du site (0.55)
`site-faux.mjs` : ouverture d'une page, carte et en-tête HTML communs à `entete.mjs`, `fiche.mjs` et `pages.mjs`. Un changement vu sur le vrai site se corrige là. `site.mjs` et `vues.mjs` gardent les leurs (cartes plus détaillées, faux serveur).

- `node tests/vitesse.mjs [script] [référence]` (0.65) : temps du toucher à la page habillée (Collection, Marché, Paquets) et au rechargement, 6 500 cartes, processeur ralenti 4 fois. `PROFIL=1` = fonctions les plus lentes. À lancer avant et après tout changement de 13-site, 13-barre, 13-entete, 13-vues.
