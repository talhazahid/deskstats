<div align="center">

<img src="../docs/assets/logo-256.png" alt="DeskStats" width="112" height="112">

# DeskStats

[English](../README.md) · [简体中文](README.zh-CN.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Français](README.fr.md)

[Windows (.exe)](https://deskstats.app/downloads/DeskStats-Setup-1.0.56.exe) · [macOS (.dmg)](https://deskstats.app/downloads/DeskStats-1.0.44-arm64.dmg) · [Website](https://deskstats.app/)

<img src="../docs/assets/banner.jpg" alt="DeskStats" width="100%">

</div>

**Widgets de surveillance système gratuits pour Windows et macOS (Apple Silicon).** CPU, GPU, mémoire, températures, réseau et stockage, sur le bureau ou dans une barre latérale.

## Qu’est-ce que DeskStats ?

DeskStats est un outil moderne de surveillance matérielle pour Windows et macOS. Il lit les données du CPU, du GPU, de la mémoire, des disques, du réseau et des capteurs de température et les affiche dans des widgets à l’aspect vitré. Placez-les librement sur n’importe quel écran ou ancrez-les dans une barre latérale au bord de l’écran ; un clic permet de changer de mode.

| | Windows | macOS |
|---|---|---|
| Systèmes | Windows 10 (2004+) et Windows 11, 64 bits | macOS 11 Big Sur ou ultérieur |
| Matériel | Intel, AMD, NVIDIA, Intel Arc, portables et PC de bureau | Apple Silicon M1, M2, M3, M4, M5, variantes Pro/Max/Ultra comprises |
| Accès | Zone de notification | Barre des menus |
| Capteurs | LibreHardwareMonitor + pilote PawnIO | macmon, sans sudo ni extension du noyau |
| Téléchargement | [Programme Windows](https://deskstats.app/downloads/DeskStats-Setup-1.0.56.exe) | [Image disque Mac](https://deskstats.app/downloads/DeskStats-1.0.44-arm64.dmg) |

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

| Météo | Horloge mondiale |
|:--:|:--:|
| <img width="320" alt="Météo" src="../docs/assets/widget-weather.png"> | <img width="280" alt="Horloge mondiale" src="../docs/assets/widget-world-clock.png"> |

---

[Installation](https://deskstats.app/#download) · [Signaler un problème](https://github.com/talhazahid/deskstats/issues) · [Confidentialité](https://deskstats.app/privacy.html)

[Sources et licences](../README.md#release-source-and-licenses)
