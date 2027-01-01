# UT Sniper : autobuyer EA FC 27 Ultimate Team (script Tampermonkey)

[English](README.md) · **Français** · [Español](README.es.md)

Site : **https://cestunnom.github.io/ut-sniper/fr/**

UT Sniper est un **autobuyer et bot de snipe gratuit et open source pour le web app EA SPORTS FC 27 Ultimate Team** (FUT 27). Il fonctionne comme un script Tampermonkey dans ton navigateur et ajoute un panneau à côté du web app. Il snipe le marché des transferts, place des enchères, remet en vente les achats et complète les rubriques de la Galerie FUT. Il ne modifie jamais les écrans d'EA : il fonctionne donc avec **Paletools**.

L'interface existe en **français, anglais et espagnol**, en thème clair ou sombre.

![Panneau UT Sniper, thèmes sombre et clair](docs/screenshot.png)

> **Avertissement.** Automatiser le web app FC Ultimate Team va contre les conditions d'utilisation d'EA. Ton compte peut être privé de marché des transferts, suspendu temporairement ou banni définitivement. Tu utilises ce script à tes risques. Les auteurs ne sont pas responsables des sanctions ni des pertes de crédits. Ce projet n'est ni affilié à Electronic Arts ni approuvé par EA.

## Fonctions

- **Snipe** : plusieurs filtres en rotation (joueur, qualité, rareté, poste, ligue, nation, club), prix max fixe, % du prix FUTBIN, ou plancher automatique mesuré sur le marché.
- **Enchères** : enchères sur les annonces qui se terminent bientôt, surenchère automatique, une règle d'enchère max par filtre (montant fixe, % FUTBIN, ou revente nette moins une marge).
- **Vente** : mise en vente automatique après chaque achat (prix FUTBIN ou fut.gg, bénéfice minimum), relist des invendus, vidage des vendus.
- **Scan du marché** : achat-revente rapide sur toutes les cartes, avec un prix max calculé carte par carte. Vise d'abord les cartes en hausse (des vendeurs listent encore à l'ancien prix) et celles qui décrochent seules, vérifie les ventes FUTBIN pour n'acheter que des cartes qui se vendent vraiment, exige plus de marge quand une carte baisse, écarte les sorties récentes et baisse par étapes le prix des invendues. Un mode observation note ce qu'il aurait acheté sans rien dépenser.
- **Collection (Galerie FUT)** : complète une rubrique de la galerie club par club, jusqu'au palier choisi (B, A, S ou le plus haut atteignable), au moindre coût. Tient compte de tes cartes premier détenteur lues dans Paletools. Un mode « points rentables » couvre toutes les collections de clubs et les raretés (Icônes, TOTW, Héros, Holographiques, Hall of FUT, Barclaysmen, Winter Wildcards, Ultimate Scream) et n'achète les cartes manquantes que si elles peuvent être revendues avec bénéfice.
- **Outils** : Explorer (cherche des fourchettes de prix sans carte perdante), DCE à gemmes (défis à jauge de points), import d'une solution DCE FUTBIN.
- **Sécurité** : rythme de recherche proche d'un humain avec profils, pauses automatiques, pause de sécurité quand EA limite les requêtes, arrêt immédiat en cas de captcha.
- **Reprise** : rechargement de la page et relance du bot si le web app se bloque ; reconnexion automatique en option (voir Confidentialité).
- **Alertes** : sons, notifications du navigateur, messages Discord et Telegram.
- **Bilan** : profit réel et estimé, rentabilité des enchères, exports CSV, sauvegarde de la configuration.

## Installation

1. Installe l'extension **Tampermonkey** pour [Firefox](https://addons.mozilla.org/firefox/addon/tampermonkey/) ou [Chrome](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo).
2. Sous Chrome, active *Autoriser les scripts utilisateur* pour Tampermonkey (Extensions → Tampermonkey → Détails).
3. Clique sur **[Installer UT Sniper](https://raw.githubusercontent.com/CEstUnNom/ut-sniper/main/ut-sniper.user.js)**, puis sur *Installer* dans l'onglet Tampermonkey.
4. Ouvre le [web app FC 27](https://www.ea.com/fr-fr/ea-sports-fc/ultimate-team/web-app/) et connecte-toi. Un badge **UT** apparaît en bas à droite : clique dessus pour ouvrir le panneau.

Tampermonkey vérifie les mises à jour automatiquement.

## Prise en main

1. **Snipe → Filtres** : crée un filtre (joueur ou critères) et indique un prix d'achat max, ou clique sur *Importer* après avoir réglé une recherche dans le marché des transferts d'EA.
2. **Snipe → Achat & enchères** : règle ta réserve de crédits, active les enchères si tu le souhaites.
3. **Vente** : choisis quoi faire après un achat (mise en vente au prix FUTBIN par défaut).
4. **Réglages → Rythme & reprise** : garde le profil *Prudent* ou *Normal*.
5. Clique sur **Démarrer**. Tout ce que fait le bot s'affiche dans le journal en bas du panneau.

La langue suit celle du navigateur. Change-la avec le bouton globe dans la barre de gauche. Le bouton au-dessus passe du thème automatique au clair, puis au sombre.

## Questions fréquentes

**Comment installer un autobuyer pour FC 27 ?**
Installe l'extension Tampermonkey, ouvre le lien d'installation de UT Sniper et clique sur Installer. Le panneau apparaît sur le web app EA FC 27 sous forme d'un badge UT en bas à droite.

**Un autobuyer peut-il faire bannir mon compte FC 27 ?**
Oui. Toute automatisation du web app enfreint les conditions d'EA et peut entraîner une restriction du marché, une suspension ou un bannissement définitif. UT Sniper garde un rythme proche d'un humain et s'arrête sur les captchas, mais aucun réglage ne supprime le risque.

**UT Sniper fonctionne-t-il avec Paletools ?**
Oui. UT Sniper ne modifie jamais les écrans ni les fonctions d'EA : il tourne à côté de Paletools. Il peut aussi lire tes cartes premier détenteur dans Paletools pour la Galerie FUT.

**UT Sniper est-il gratuit ?**
Oui, gratuit et open source sous licence MIT. Tout le code est sur GitHub.

**Quels navigateurs et quelles langues ?**
Firefox et Chrome avec Tampermonkey. L'interface existe en français, anglais et espagnol, en thème clair ou sombre.

**Mes identifiants EA sont-ils en sécurité ?**
La reconnexion automatique est désactivée par défaut. Si tu l'actives, ton e-mail et ton mot de passe restent dans le stockage Tampermonkey de ton ordinateur et ne sont envoyés qu'au formulaire de connexion d'EA. Ils ne sont pas chiffrés : toute personne ayant accès à ta session peut les lire.

## Confidentialité

- Réglages, filtres et statistiques restent dans ton navigateur (stockage Tampermonkey).
- Les prix sont lus sur **fut.gg** et **FUTBIN**. Discord et Telegram ne sont contactés que si tu configures les alertes.
- **Reconnexion automatique** (désactivée par défaut) : ton e-mail et ton mot de passe EA restent sur ton ordinateur, dans le stockage Tampermonkey de ce script. Ils ne sont envoyés qu'au formulaire de connexion d'EA (signin.ea.com), jamais dans l'export de configuration ni dans les alertes. Ils ne sont pas chiffrés : toute personne ayant accès à ta session peut les lire.

## Mettre à jour les données de la galerie

Les paliers et jetons de la Galerie FUT de chaque club sont écrits en haut de `ut-sniper.user.js`, dans le bloc `UTS_DATA` (source : fut.gg). Ils sont à mettre à jour quand EA ajoute des clubs, des rubriques ou une nouvelle saison. Les contributions sont bienvenues.

## Compatibilité

- Firefox et Chrome avec Tampermonkey. Les autres gestionnaires (Violentmonkey) devraient fonctionner mais ne sont pas testés.
- Fonctionne avec Paletools : UT Sniper ne modifie jamais les écrans ni les fonctions d'EA.

## Auteurs

- **CEstUnNom** et **Claude** (l'assistant IA d'Anthropic).
- Inspiré de [MagicBuyer-UT](https://github.com/AMINE1921/MagicBuyer-UT).
- Prix : [fut.gg](https://www.fut.gg) et [FUTBIN](https://www.futbin.com).

## Licence

[MIT](LICENSE)
