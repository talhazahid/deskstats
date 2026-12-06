# DeskStats — Français

[English](../README.md) · [简体中文](README.zh-CN.md) · [Русский](README.ru.md) · [Español](README.es.md) · **Français**

**DeskStats est un outil gratuit et open source de surveillance du système pour Windows et les Mac équipés d’Apple Silicon.** Il affiche les données de votre ordinateur dans des widgets de bureau, pour les consulter pendant le travail, les jeux ou les diffusions en direct.

![Widgets DeskStats](../docs/assets/banner.jpg)

## Fonctionnalités

- **CPU et GPU :** utilisation, fréquences et, selon le matériel, températures, ventilateurs et puissance consommée.
- **Mémoire vive :** mémoire utilisée et disponible, applications les plus gourmandes.
- **Réseau :** débits de téléchargement et d’envoi, trafic de la session.
- **Stockage :** capacité, espace libre et débits de lecture et d’écriture.
- **Autres widgets :** horloge, fuseaux horaires, météo, lecture multimédia et corbeille.

Disposez les widgets librement ou dans une barre latérale. Personnalisez leur taille, thème, transparence et disposition sur plusieurs écrans. Les données dépendent du matériel et de la plateforme ; le widget de puissance du matériel est disponible uniquement sous Windows. Tous les appareils ne fournissent pas toutes les mesures.

## Installation

Choisissez votre programme d’installation sur la **[page officielle](https://talhazahid.github.io/deskstats/)** ou consultez les [versions GitHub](https://github.com/talhazahid/deskstats/releases).

- **Windows :** Windows 10 (2004+) ou Windows 11, 64 bits. Lancez le fichier EXE et acceptez la demande UAC. Certaines mesures nécessitent les droits administrateur et le pilote PawnIO. Aucune installation séparée de .NET n’est nécessaire.
- **macOS :** macOS 11+ et Apple Silicon M1 ou ultérieur. Les Mac Intel ne sont pas encore pris en charge. Ouvrez le DMG et glissez DeskStats dans Applications. L’application n’est pas encore notariée par Apple ; consultez les [instructions de premier lancement](../README.md#macos-apple-silicon). Aucun sudo ni pilote supplémentaire n’est nécessaire.

## Premiers pas

1. Ouvrez le menu DeskStats dans la zone de notification Windows ou la barre des menus du Mac.
2. Choisissez **Add widget** pour ajouter un widget.
3. Modifiez le contenu, le thème et la transparence dans ses paramètres ; enregistrez la disposition via le menu des dispositions.
4. Sous Windows, **Hardware report…** génère un rapport pour diagnostiquer les problèmes de capteurs.

## Confidentialité et code source

Aucun compte n’est requis. Sous Windows, les comptages anonymes des installations et de l’activité sont activés par défaut et peuvent être désactivés dans les paramètres. Les données matérielles restent sur votre ordinateur. La météo et la recherche d’IP publique utilisent des services en ligne. Consultez la [politique de confidentialité](https://talhazahid.github.io/deskstats/privacy.html).

Le projet est sous licence [GPLv3](../LICENSE). Les instructions de compilation, différences entre plateformes et remerciements figurent dans le [README anglais](../README.md). Signalez les problèmes sur [GitHub Issues](https://github.com/talhazahid/deskstats/issues).

Cette page traduit la documentation ; elle ne garantit pas une interface entièrement disponible en français.
