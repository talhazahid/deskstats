<div align="center">

<img src="../docs/assets/logo-256.png" alt="DeskStats" width="112" height="112">

# DeskStats

[English](../README.md) · [简体中文](README.zh-CN.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Français](README.fr.md)

[Windows (.exe)](https://talhazahid.github.io/deskstats/downloads/DeskStats-Setup-1.0.36.exe) · [macOS (.dmg)](https://github.com/talhazahid/deskstats/releases/download/macos-v1.0.14/DeskStats-1.0.14-arm64.dmg) · [Website](https://talhazahid.github.io/deskstats/)

<img src="../docs/assets/banner.jpg" alt="DeskStats" width="100%">

</div>

**Widgets de surveillance système gratuits et open source pour Windows et macOS (Apple Silicon).** CPU, GPU, mémoire, températures, réseau et stockage, sur le bureau ou dans une barre latérale.

## Qu’est-ce que DeskStats ?

DeskStats est un outil moderne de surveillance matérielle pour Windows et macOS. Il lit les données du CPU, du GPU, de la mémoire, des disques, du réseau et des capteurs de température et les affiche dans des widgets à l’aspect vitré. Placez-les librement sur n’importe quel écran ou ancrez-les dans une barre latérale au bord de l’écran ; un clic permet de changer de mode.

| | Windows | macOS |
|---|---|---|
| Systèmes | Windows 10 (2004+) et Windows 11, 64 bits | macOS 11 Big Sur ou ultérieur |
| Matériel | Intel, AMD, NVIDIA, Intel Arc, portables et PC de bureau | Apple Silicon M1, M2, M3, M4, M5, variantes Pro/Max/Ultra comprises |
| Accès | Zone de notification | Barre des menus |
| Capteurs | LibreHardwareMonitor + pilote PawnIO | macmon, sans sudo ni extension du noyau |
| Téléchargement | [Programme Windows](https://talhazahid.github.io/deskstats/downloads/DeskStats-Setup-1.0.36.exe) | [Image disque Mac](https://github.com/talhazahid/deskstats/releases/download/macos-v1.0.14/DeskStats-1.0.14-arm64.dmg) |
| Sources | [src/](../src/), .NET 8 et WPF | [macos/](../macos/), Electron |

Les Mac Intel ne sont pas encore pris en charge.

Il s’agit d’une version modernisée de [Sidebar Diagnostics](https://github.com/ArcadeRenegade/SidebarDiagnostics), reconstruite pour Windows actuel : .NET 8, plateforme de widgets plutôt qu’une seule barre latérale, widgets adaptatifs et redimensionnables, thèmes individuels et prise en charge d’Intel, AMD, NVIDIA, Intel Arc, des portables, systèmes multisockets et particularités ARM.

> Le projet n’est affilié ni au projet Sidebar Diagnostics d’origine ni à son auteur. Voir les crédits et la licence ci-dessous.

## Captures d’écran

<table>
<tr>
<td width="50%"><img src="../docs/assets/shot-widgets-sm.jpg" alt="Widgets flottants : CPU, GPU, mémoire et capteurs partout sur le bureau." width="100%"><br><sub>Widgets flottants : CPU, GPU, mémoire et capteurs partout sur le bureau.</sub></td>
<td width="50%"><img src="../docs/assets/shot-sidebar-sm.jpg" alt="Barre latérale : ancrage au bord de n’importe quel écran." width="100%"><br><sub>Barre latérale : ancrage au bord de n’importe quel écran.</sub></td>
</tr>
<tr>
<td width="50%"><img src="../docs/assets/shot-cpu-sm.jpg" alt="CPU : charge par thread, température, puissance, tension et ventilateur." width="100%"><br><sub>CPU : charge par thread, température, puissance, tension et ventilateur.</sub></td>
<td width="50%"><img src="../docs/assets/shot-sensors-sm.jpg" alt="Capteurs : températures et vitesses lues directement sur le matériel." width="100%"><br><sub>Capteurs : températures et vitesses lues directement sur le matériel.</sub></td>
</tr>
<tr>
<td width="50%"><img src="../docs/assets/shot-columns-sm.jpg" alt="Adaptatif : élargissez pour répartir les cartes sur deux ou trois colonnes." width="100%"><br><sub>Adaptatif : élargissez pour répartir les cartes sur deux ou trois colonnes.</sub></td>
<td width="50%"><img src="../docs/assets/shot-customize-sm.jpg" alt="Personnalisation du thème, de l’opacité et du niveau par widget." width="100%"><br><sub>Personnalisation du thème, de l’opacité et du niveau par widget.</sub></td>
</tr>
<tr>
<td width="50%"><img src="../docs/assets/mac-sidebar.jpg" alt="MacBook Air M3 : tension CPU, absence de ventilateur, tension GPU et fréquence mémoire." width="100%"><br><sub>MacBook Air M3 : tension CPU, absence de ventilateur, tension GPU et fréquence mémoire.</sub></td>
<td width="50%"><img src="../docs/assets/mac-sensors.jpg" alt="Températures CPU et GPU sur un Mac à refroidissement passif." width="100%"><br><sub>Températures CPU et GPU sur un Mac à refroidissement passif.</sub></td>
</tr>
</table>

Les images Windows sont des rendus de conception des véritables widgets. Les couleurs et mesures de votre ordinateur seront différentes.

## Widgets

Chaque widget peut flotter ou être ancré dans la barre latérale, avec ses propres paramètres, thème et taille. Les mesures disponibles dépendent du matériel et de la plateforme.

| Widget | Contenu | Windows | macOS |
|---|---|:---:|:---:|
| CPU | Charge totale et historique, anneaux par cœur/thread (jusqu’à 256 threads), fréquence, température, puissance du package, tension du cœur et ventilateur CPU | ✅ | ✅ |
| GPU | Charge, VRAM, températures du cœur et du point chaud, fréquences du cœur et de la mémoire, ventilateur et tension ; sélection du GPU sur les portables hybrides | ✅ | ✅ |
| Mémoire (RAM) | Mémoire utilisée, disponible, engagée et installée, swap et applications les plus gourmandes (jusqu’à 30) | ✅ | ✅ |
| Capteurs | Anneaux de températures CPU/GPU et du ventilateur, tous les capteurs de température et ventilateurs exposés ; « No fan » sur les Mac sans ventilateur | ✅ | ✅ |
| Réseau | Débits montant/descendant et historique, choix de l’adaptateur, IP locale et publique, totaux de session | ✅ | ✅ |
| Disques | Capacité par disque, espace libre, débits de lecture/écriture et historique | ✅ | ✅ |
| Puissance matérielle | Mesures CPU, GPU et alimentations compatibles | ✅ | — |
| Horloge | Grande horloge, date et calendrier mensuel | ✅ | ✅ |
| Horloge mondiale | Heure actuelle dans plusieurs fuseaux choisis | ✅ | ✅ |
| Météo | Conditions, ressenti, humidité, vent, UV, probabilité de pluie, US AQI, prévisions horaires et quotidiennes, recherche de ville | ✅ | ✅ |
| Lecture en cours | Titre, artiste, pochette, progression, commandes lecture/pause/suivant | ✅ | ✅ |
| Corbeille | Nombre et taille des éléments, vidage en un clic | ✅ | ✅ |

### Particularités macOS

- Les tensions des cœurs et du GPU proviennent des tables DVFS du processeur à la fréquence actuelle. Apple Silicon ne dispose pas de capteur public de tension.
- La fréquence mémoire affiche le débit nominal de la mémoire unifiée (par exemple M3 : LPDDR5-6400), accompagné de la puissance mémoire en direct.
- Le rapport matériel contient les fréquences et tensions des groupes P et E.

## Fonctionnalités

### Apparence et interaction

- Widgets adaptatifs : faites glisser les bords pour passer de 1 à 2 ou 3 colonnes ; hauteurs équilibrées, titres fixes et contenu centré.
- Thèmes clair et sombre par widget, contraste du texte ajusté automatiquement au fond d’écran.
- Opacité du fond uniquement de 0 à 100 %, cadre facultatif, barre latérale transparente et titre facultatif.
- Mode flottant ou latéral ; toujours au premier plan, normal ou fixé au bureau ; clics traversants avec récupération, alignement sur grille, duplications illimitées.
- Écrans identifiés par leur position et modèle plutôt que par des numéros ambigus.
- Dispositions Minimal, Gaming, Work, Streaming et dispositions personnelles.

### Fiabilité et confidentialité

- Widgets, positions et paramètres sont conservés dans `%LocalAppData%\DeskStats` (Windows) ou `~/Library/Application Support/DeskStats` (macOS), puis restaurés après mise à jour ou réinstallation. Une sauvegarde précède le premier lancement d’une nouvelle version.
- Solutions de repli lorsqu’un capteur manque ; **Hardware report…** dans la zone de notification aide à diagnostiquer les configurations inhabituelles.
- Faible usage CPU au repos, présence dans la zone de notification ou barre des menus, lancement à la connexion facultatif.
- Aucun compte ni publicité. Windows active par défaut des comptages anonymes d’installations et d’activité, désactivables dans App settings. Les données matérielles restent sur l’ordinateur. Voir la [politique de confidentialité](https://talhazahid.github.io/deskstats/privacy.html).

## Installation

### Windows

1. Téléchargez [DeskStats-Setup-1.0.36.exe](https://talhazahid.github.io/deskstats/downloads/DeskStats-Setup-1.0.36.exe).
2. Exécutez-le et acceptez la demande UAC.
3. Lancez DeskStats ; clic droit sur l’icône de notification → **Add widget**.

Installation silencieuse pour services informatiques et gestionnaires de paquets :

`DeskStats-Setup-x.y.z.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART`

Certains capteurs de bas niveau, dont la température CPU, nécessitent des droits élevés. Si nécessaire, l’installation ajoute le pilote gratuit et signé [PawnIO](https://pawnio.eu/) pour lire les capteurs CPU.

Prérequis : Windows 10 (2004+) ou Windows 11, 64 bits. L’application inclut son environnement d’exécution ; aucune installation séparée de .NET.

### macOS (Apple Silicon)

1. Téléchargez [DeskStats-1.0.14-arm64.dmg](https://github.com/talhazahid/deskstats/releases/download/macos-v1.0.14/DeskStats-1.0.14-arm64.dmg) ([version Mac](https://github.com/talhazahid/deskstats/releases/tag/macos-v1.0.14)).
2. Ouvrez l’image et glissez DeskStats dans Applications.
3. Au premier lancement : clic droit → **Open** → **Open**, ou System Settings → Privacy & Security → **Open Anyway**. L’application gratuite n’est pas notariée par Apple.
4. Icône DeskStats dans la barre des menus → **Add widget**.

Lancez depuis Applications. Un lancement depuis Téléchargements ou Documents déclenche une demande d’accès au dossier avant le démarrage.

Prérequis : Mac Apple Silicon M1 ou ultérieur, macOS 11 Big Sur ou ultérieur. Aucun sudo ni pilote supplémentaire.

## Utilisation

| Objectif | Action |
|---|---|
| Ajouter un widget | Zone de notification / barre des menus → **Add widget** |
| Changer de mode | Zone de notification → **Switch to Widgets / Sidebar** |
| Redimensionner | Clic droit → **Resize width**, glisser le bord gauche ou droit |
| Thème, opacité, niveau | Clic droit → **Theme**, **Background opacity**, **Layer** |
| Paramètres du widget | Clic droit → **Settings…** ; la fenêtre reste ouverte pour plusieurs changements |
| Enregistrer/charger une disposition | Zone de notification → **Layouts** |
| Retrouver un widget perdu | Zone de notification → **Reset widget positions** |
| Signaler un problème matériel | Zone de notification → **Hardware report…**, joindre le fichier au ticket |

## Compiler les sources

Sous Windows : Windows 10/11 et [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0).

```powershell
git clone https://github.com/talhazahid/deskstats.git
cd deskstats
dotnet build SysDash.sln -c Release
dotnet run --project src/SysDash.App
```

Créer l’installateur nécessite [Inno Setup 6](https://jrsoftware.org/isdl.php) :

```powershell
powershell -ExecutionPolicy Bypass -File scripts\build-release.ps1 -InstallSdk
```

Le script publie un exécutable autonome à fichier unique, télécharge PawnIO et génère `artifacts\DeskStats-Setup-<version>.exe`.

### Application macOS

Prérequis : Mac Apple Silicon et Node.js 18+. Xcode n’est pas nécessaire.

```sh
cd macos
npm install
npm start
npm run pack
```

`npm start` lance les sources ; `npm run pack` produit `dist/DeskStats-darwin-arm64/DeskStats.app` et un ZIP.

### Structure du dépôt

| Chemin | Rôle |
|---|---|
| [src/SysDash.Core](../src/SysDash.Core/) | Modèles, bases MVVM, unités, historique, journaux, protection des données |
| [src/SysDash.SDK](../src/SysDash.SDK/) | Contrats de widgets, services fenêtres/hôte, session |
| [src/SysDash.Monitoring](../src/SysDash.Monitoring/) | Encapsulation LibreHardwareMonitor, replis et rapport matériel |
| [src/SysDash.Theming](../src/SysDash.Theming/) | Thèmes, contraste adaptatif et panneaux responsifs |
| [src/SysDash.Layouts](../src/SysDash.Layouts/) | Persistance des dispositions et préréglages |
| [src/SysDash.Widgets](../src/SysDash.Widgets/) | Implémentations des widgets |
| [src/SysDash.App](../src/SysDash.App/) | Composition, barre latérale/fenêtres, notification et paramètres |
| [macos/](../macos/) | Electron Apple Silicon : processus principal, widgets et assistants capteurs |
| [installer/](../installer/) | Inno Setup incluant PawnIO |
| [scripts/](../scripts/) | build-release.ps1 |
| [docs/](../docs/) | Site GitHub Pages et notes de conformité |

Le préfixe interne `SysDash` est le nom de code initial ; le produit s’appelle **DeskStats**.

## Antivirus

DeskStats lit les capteurs via LibreHardwareMonitor et PawnIO. L’interaction avec un pilote peut déclencher une détection, mais cela ne prouve pas à lui seul un faux positif. En cas d’alerte, conservez le fichier en quarantaine, transmettez le fichier et les détails à l’éditeur de l’antivirus pour analyse et signalez le problème sur [GitHub Issues](https://github.com/talhazahid/deskstats/issues).

## Crédits et origine

- **[Sidebar Diagnostics](https://github.com/ArcadeRenegade/SidebarDiagnostics)** par **ArcadeRenegade** (GPLv3) : moniteur latéral d’origine. DeskStats modernise l’idée et adapte la sélection des capteurs, les conversions, les écrans/DPI et l’échantillonnage disques/réseau. Fichiers concernés : [NOTICE](../NOTICE) et [COMPLIANCE](../docs/COMPLIANCE.md).
- **[LibreHardwareMonitor](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor)** (MPL-2.0) : accès aux capteurs.
- **[PawnIO](https://pawnio.eu/)** : pilote de noyau signé pour lire les capteurs CPU.
- **[Open-Meteo](https://open-meteo.com/)** : météo et qualité de l’air, CC BY 4.0, gratuit pour un usage non commercial.
- **[ipify](https://www.ipify.org/)** : recherche facultative de l’IP publique.
- **[macmon](https://github.com/vladkens/macmon)** (MIT) : capteurs Apple Silicon sans sudo.
- **[nowplaying-cli](https://github.com/kirtan-shah/nowplaying-cli)** : lecture multimédia macOS.
- **Hardcodet.NotifyIcon.Wpf**, **Microsoft.Extensions.DependencyInjection** : notification et injection de dépendances.

## Licence

DeskStats est sous **[GNU GPL v3.0](../LICENSE)** : **ce n’est pas une licence MIT**. L’adaptation du code GPLv3 de Sidebar Diagnostics impose de conserver GPLv3 pour l’ensemble du projet.

- ✅ Utilisation gratuite personnelle ou professionnelle.
- ✅ Lecture, étude et modification des sources.
- ✅ Redistribution de l’original ou de modifications en conservant GPLv3, en fournissant les sources aux destinataires, en préservant les avis de droits d’auteur et crédits (dont Sidebar Diagnostics) et en indiquant les changements.
- ❌ Pas de fermeture des sources, de changement vers une licence permissive comme MIT, ni de suppression des crédits.

**Nom et visuels :** le nom DeskStats, le logo et l’icône ne font pas partie de la concession GPL. Choisissez votre propre nom et vos visuels pour un fork ou un autre produit.

Avis de tiers : [NOTICE](../NOTICE). Ce résumé explicatif ne constitue pas un conseil juridique ; le texte [LICENSE](../LICENSE) fait foi.

## Contribuer

Issues et pull requests sont bienvenus. Votre contribution est publiée sous GPLv3. Si vous copiez du code tiers, conservez son en-tête et ajoutez la source à [NOTICE](../NOTICE). Pour un problème matériel, joignez le fichier obtenu via **Hardware report…**.

## Assistance

- Bugs et idées : [GitHub Issues](https://github.com/talhazahid/deskstats/issues)
- X / Twitter : [@talhazahid56](https://x.com/talhazahid56)
- Discord : **talha56**
- Site et confidentialité : [DeskStats](https://talhazahid.github.io/deskstats/)

Cette traduction concerne la documentation ; elle ne garantit pas une interface entièrement en français.

© 2026 DeskStats · Pour les personnes qui aiment savoir ce que fait leur ordinateur.
