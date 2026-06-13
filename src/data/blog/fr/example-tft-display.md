---
author: Velxio
pubDatetime: 2026-05-10T05:01:06Z
title: "Affichage TFT couleur avec ILI9341 et Arduino sur Velxio"
translationKey: example-tft-display
featured: false
draft: false
tags:
  - arduino
  - tft
  - ili9341
  - spi
  - affichage
  - animation
  - simulateur
description: "Guide pas à pas pour utiliser un affichage TFT ILI9341 avec Arduino Uno sur le simulateur Velxio. Comprend le câblage du circuit, l'explication du code et une animation de balle rebondissante."
ogImage: "/blog/blog-shots/examples/tft-display/circuit.webp"
---
## Introduction

Les affichages TFT couleur sont un excellent moyen d'ajouter un retour visuel riche à vos projets Arduino. Dans ce tutoriel, nous utiliserons l'affichage **ILI9341** de 240x320 pixels avec un Arduino Uno, le tout dans le simulateur en ligne Velxio. Vous apprendrez à câbler l'affichage via SPI, à installer les bibliothèques nécessaires et à écrire du code qui dessine des éléments d'interface statiques et anime une balle rebondissante. Aucun matériel requis — juste votre navigateur !

![Schéma du circuit de l'affichage TFT sur le canevas du simulateur Velxio](/blog/blog-shots/examples/tft-display/circuit.webp)

## Explication du circuit

Le circuit se compose d'un Arduino Uno et d'un affichage TFT ILI9341. L'affichage communique via SPI, nous utilisons donc les connexions suivantes :

- **SCK (Horloge série)** → Broche Arduino **13** (fil orange)
- **MOSI (Maître sortie, esclave entrée)** → Broche Arduino **11** (fil orange)
- **CS (Sélection de puce)** → Broche Arduino **10** (fil bleu)
- **D/C (Données/Commande)** → Broche Arduino **9** (fil vert)
- **RST (Réinitialisation)** → Broche Arduino **8** (fil rouge)
- **LED (Rétroéclairage)** → Broche Arduino **7** (fil blanc)

De plus, l'affichage a besoin d'alimentation (VCC et GND), qui sont connectées aux broches 5V et GND de l'Arduino (non représentées dans la liste des fils mais implicites). La broche de rétroéclairage est contrôlée par une sortie numérique pour allumer l'affichage.

![Fenêtre modale de sélection de composants Velxio parcourant les pièces par catégorie](/blog/blog-shots/static/component-picker.webp)

## Explication du code

Décortiquons le code étape par étape.

### Includes et définitions des broches

```cpp
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#include <SPI.h>

#define TFT_CS   10
#define TFT_DC    9
#define TFT_RST   8
#define TFT_LED   7
```

Nous incluons les bibliothèques Adafruit GFX et ILI9341, ainsi que la bibliothèque SPI. Les broches sont définies comme constantes correspondant à notre câblage.

### Initialisation de l'affichage

```cpp
Adafruit_ILI9341 tft(TFT_CS, TFT_DC, TFT_RST);

void setup() {
  pinMode(TFT_LED, OUTPUT);
  digitalWrite(TFT_LED, HIGH);

  tft.begin();
  drawStaticUI();
}
```

Nous créons un objet d'affichage avec les broches de contrôle. Dans `setup()`, nous allumons le rétroéclairage en mettant la broche 7 à HIGH, puis nous initialisons l'affichage et dessinons l'interface utilisateur statique.

### Dessin de l'interface statique

```cpp
void drawStaticUI() {
  tft.fillScreen(BG_COLOR);

  // Titre
  tft.setTextSize(3);
  tft.setTextColor(tft.color565(255, 220, 0));
  tft.setCursor(20, 10);
  tft.print("VELXIO TFT");

  // Sous-titre
  tft.setTextSize(2);
  tft.setTextColor(tft.color565(180, 180, 255));
  tft.setCursor(30, 50);
  tft.print("ILI9341 Demo");

  // Barres de palette de couleurs
  tft.fillRect(10, 82, 70, 18, tft.color565(220, 50, 50));
  tft.fillRect(85, 82, 70, 18, tft.color565(50, 200, 50));
  tft.fillRect(160, 82, 70, 18, tft.color565(50, 100, 240));

  // Bordure de la zone de jeu
  tft.drawRect(FX, FY, FW, FH, tft.color565(80, 80, 130));
}
```

Cette fonction remplit l'écran avec un fond bleu foncé, affiche un titre et un sous-titre dans différentes couleurs et tailles, dessine trois rectangles colorés comme palette, et délimite une zone de jeu où la balle rebondira.

### Animation de la balle rebondissante

```cpp
int ballX = 120, ballY = 200;
int ballDX = 3, ballDY = 2;
const int BALL_R = 10;

const int FX = 5, FY = 110, FW = 230, FH = 200;

void loop() {
  // Efface l'ancienne balle
  tft.fillCircle(ballX, ballY, BALL_R, BG_COLOR);

  // Met à jour la position
  ballX += ballDX;
  ballY += ballDY;

  // Rebond sur les bords du champ
  if (ballX < FX + BALL_R + 1 || ballX > FX + FW - BALL_R - 1) ballDX = -ballDX;
  if (ballY < FY + BALL_R + 1 || ballY > FY + FH - BALL_R - 1) ballDY = -ballDY;

  // Dessine la balle
  tft.fillCircle(ballX, ballY, BALL_R, tft.color565(255, 140, 0));

  delay(30);
}
```

Dans `loop()`, nous effaçons la balle en dessinant un cercle de la couleur de fond à sa position actuelle, mettons à jour ses coordonnées en ajoutant les composantes de vitesse, vérifions les collisions avec les limites de la zone de jeu (en inversant la direction si nécessaire), puis dessinons la balle en orange. Un délai de 30 ms crée une animation fluide.

![Code source de l'affichage TFT dans l'éditeur Monaco de Velxio](/blog/blog-shots/examples/tft-display/code.webp)

## Concepts clés

- **Communication SPI** : L'ILI9341 utilise SPI pour un transfert de données à haute vitesse. Les broches SCK, MOSI, CS et D/C sont essentielles.
- **Bibliothèque Adafruit GFX** : Fournit des primitives de dessin comme `fillScreen`, `fillRect`, `drawRect`, `fillCircle` et le rendu de texte.
- **Format de couleur** : La fonction `color565(r,g,b)` convertit le RVB 8 bits au format 16 bits 565 utilisé par l'affichage.
- **Double tampon (simulé)** : Nous effaçons et redessinons la balle à chaque image. Pour des animations plus complexes, envisagez d'utiliser un tampon d'image.

## Pièges courants et conseils de débogage

- **Mauvaises affectations de broches** : Vérifiez que vos #define correspondent au câblage réel. Une erreur peut entraîner l'absence d'affichage ou un affichage déformé.
- **Bibliothèques manquantes** : Le code nécessite à la fois la **bibliothèque Adafruit GFX** et **Adafruit ILI9341**. Dans Velxio, vous pouvez les ajouter via le gestionnaire de bibliothèques.

![Fenêtre modale du gestionnaire de bibliothèques montrant les bibliothèques utilisées par l'affichage TFT](/blog/blog-shots/examples/tft-display/libraries.webp)

- **Rétroéclairage éteint** : Si l'affichage semble sombre, assurez-vous que la broche LED est mise à HIGH. Dans Velxio, le rétroéclairage est simulé, mais le code le contrôle toujours.
- **Conflits SPI** : Si vous ajoutez d'autres périphériques SPI, assurez-vous qu'ils ont des broches CS uniques et ne sont pas sélectionnés simultanément.
- **Animation lente** : Le `delay(30)` est suffisant pour une balle simple. Pour des mises à jour plus rapides, réduisez le délai ou optimisez le dessin.

## Extensions suggérées

- **Ajouter une entrée tactile** : L'ILI9341 peut être associé à un contrôleur tactile (par exemple, XPT2046) pour créer des boutons interactifs.
- **Afficher des données de capteur** : Lisez un capteur de température et affichez la valeur à l'écran.
- **Développement de jeux** : Transformez la balle rebondissante en un jeu de Pong avec des raquettes contrôlées par des potentiomètres.
- **Images bitmap** : Utilisez `drawBitmap` pour afficher des graphiques ou des sprites personnalisés.

## Essayez par vous-même !

Prêt à voir cela en action ? Ouvrez l'exemple en direct sur Velxio et lancez la simulation. Vous pouvez modifier le code, changer les couleurs ou ajuster la vitesse de la balle. Pas de téléchargement, pas d'installation — cliquez et apprenez.

[**Lancer la démo de l'affichage TFT sur Velxio**](https://velxio.dev/examples/tft-display)

![Barre d'outils de l'éditeur Velxio avec les contrôles de compilation et d'exécution](/blog/blog-shots/static/editor-toolbar.webp)

Bon bricolage !
