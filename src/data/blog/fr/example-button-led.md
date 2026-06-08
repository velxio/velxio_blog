---
author: Velxio
pubDatetime: 2026-05-09T22:57:33Z
title: "LED contrôlée par bouton : votre premier projet Arduino avec entrée"
translationKey: example-button-led
featured: false
draft: false
tags:
  - arduino
  - bouton
  - led
  - entree-numerique
  - pull-up
  - debutant
description: "Tutoriel pas à pas pour un circuit de LED contrôlée par bouton sur Velxio. Couvre le câblage, le code, les résistances pull-up et les conseils de débogage."
ogImage: "/blog/blog-shots/examples/button-led/circuit.webp"
---
## Introduction

Bienvenue dans votre premier projet Arduino avec entrée ! Dans ce tutoriel, vous allez construire un circuit où un bouton poussoir contrôle une LED. Lorsque vous appuyez sur le bouton, la LED s'allume ; relâchez-le, et la LED s'éteint. Ce projet simple vous initie à la lecture des entrées numériques, à l'utilisation des résistances pull-up internes et à l'écriture d'un code Arduino propre.

Nous utiliserons le simulateur en ligne Velxio, qui offre un environnement précis au niveau SPICE pour tester votre circuit sans aucun matériel. C'est parti !

## Présentation du circuit

![Schéma du circuit de la LED contrôlée par bouton sur le simulateur Velxio](/blog/blog-shots/examples/button-led/circuit.webp)

Le circuit se compose de trois éléments principaux :

- **Arduino Uno** – le cerveau de l'opération.
- **Bouton poussoir** – un interrupteur momentané qui connecte deux broches lorsqu'il est enfoncé.
- **LED rouge** – le dispositif de sortie.

### Détails du câblage

1. **Bouton vers Arduino** :
   - Une patte du bouton (broche `1.l`) se connecte à la broche numérique **2** de l'Arduino via un fil bleu (`#00aaff`).
   - L'autre patte (broche `2.l`) se connecte à **GND** via un fil noir.

2. **LED vers Arduino** :
   - L'anode (patte longue, broche `A`) se connecte à la broche numérique **13** de l'Arduino via un fil rouge (`#ff0000`).
   - La cathode (patte courte, broche `C`) se connecte à **GND** via un fil noir.

Remarquez que le bouton n'a **pas** de résistance pull-up externe. À la place, nous utiliserons la résistance pull-up interne de l'Arduino dans le code. Lorsque le bouton n'est pas enfoncé, la broche d'entrée est tirée HIGH ; lorsqu'il est enfoncé, elle lit LOW.

## Explication du code

![Code source pour la LED contrôlée par bouton dans l'éditeur Monaco de Velxio](/blog/blog-shots/examples/button-led/code.webp)

Voici le sketch Arduino complet :

```cpp
// Button LED Control
// Press button to turn LED on

const int BUTTON_PIN = 2;
const int LED_PIN = 13;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  int buttonState = digitalRead(BUTTON_PIN);

  if (buttonState == LOW) {
    digitalWrite(LED_PIN, HIGH);
  } else {
    digitalWrite(LED_PIN, LOW);
  }
}
```

### Explication

- **Constantes** : `BUTTON_PIN` est défini sur 2, `LED_PIN` sur 13. L'utilisation de constantes rend le code plus facile à lire et à modifier.
- **`setup()`** :
  - `pinMode(BUTTON_PIN, INPUT_PULLUP)` configure la broche 2 en entrée avec la résistance pull-up interne activée. Cela signifie que la broche lit HIGH par défaut, et LOW lorsque le bouton est enfoncé (la connectant à GND).
  - `pinMode(LED_PIN, OUTPUT)` définit la broche 13 comme sortie pour piloter la LED.
- **`loop()`** :
  - `digitalRead(BUTTON_PIN)` lit l'état du bouton. S'il est LOW (bouton enfoncé), nous allumons la LED avec `digitalWrite(LED_PIN, HIGH)`. Sinon, nous l'éteignons.

## Concepts clés

### Entrée numérique et résistances pull-up

Lorsqu'une broche numérique est configurée en entrée, elle lit soit HIGH (5V) soit LOW (0V). Sans résistance pull-up ou pull-down, la broche peut flotter entre les états, provoquant des lectures erratiques. La résistance pull-up interne (généralement 20k-50k ohms) garantit un état HIGH stable lorsque le bouton est ouvert. Appuyer sur le bouton connecte la broche directement à GND, annulant le pull-up et donnant une lecture LOW.

### Anti-rebond

Les boutons mécaniques ont souvent des rebonds, provoquant des transitions rapides multiples. Dans cet exemple simple, nous ignorons l'anti-rebond car la LED répond rapidement et l'effet est minime. Pour des applications plus critiques, vous pouvez ajouter un petit délai ou utiliser une bibliothèque d'anti-rebond.

### Utilisation des constantes

Définir les numéros de broches comme constantes en haut du sketch facilite le changement de câblage sans avoir à chercher dans le code. Cela améliore également la lisibilité.

## Pièges courants et conseils de débogage

- **Câblage du bouton** : Assurez-vous qu'une patte va à la broche Arduino et l'autre à GND. Si vous connectez les deux pattes à la même rangée, le bouton ne fonctionnera pas.
- **Polarité de la LED** : L'anode (patte longue) doit être connectée à la broche numérique, et la cathode (patte courte) à GND. Les inverser n'endommagera pas la LED, mais elle ne s'allumera pas.
- **Pull-up non activé** : Si vous oubliez `INPUT_PULLUP` et utilisez simplement `INPUT`, la broche flottera et la LED pourra clignoter aléatoirement.
- **Mauvais numéros de broches** : Vérifiez que votre code correspond au câblage. Dans cet exemple, le bouton sur la broche 2, la LED sur la broche 13.

### Utilisation du simulateur Velxio

![Barre d'outils de l'éditeur Velxio avec les commandes de compilation et d'exécution](/blog/blog-shots/static/editor-toolbar.webp)

Cliquez sur le bouton **Exécuter** dans la barre d'outils pour compiler et démarrer la simulation. Vous pouvez ensuite cliquer sur le bouton poussoir sur le canevas pour voir la LED réagir.

![Barre d'outils du canevas Velxio au-dessus de la fenêtre de simulation](/blog/blog-shots/static/canvas-toolbar.webp)

Utilisez la barre d'outils du canevas pour mettre en pause, réinitialiser ou ajuster la vitesse de simulation.

![Sélecteur de composants Velxio parcourant les pièces par catégorie](/blog/blog-shots/static/component-picker.webp)

Pour ajouter d'autres composants, ouvrez le sélecteur de composants et parcourez les catégories comme "Entrée" ou "Sortie".

![Gestionnaire de bibliothèques Velxio listant les bibliothèques Arduino installées](/blog/blog-shots/static/library-manager.webp)

Si vous avez besoin de bibliothèques supplémentaires (par exemple, pour l'anti-rebond), utilisez le gestionnaire de bibliothèques.

## Extensions suggérées

Une fois que vous avez le circuit de base fonctionnel, essayez ces améliorations :

1. **Mode bascule** : Modifiez le code pour que chaque pression alterne l'état de la LED (allumée/éteinte) au lieu de la maintenir.
2. **LED multiples** : Ajoutez plus de LED et de boutons pour créer un panneau d'entrée simple.
3. **Anti-rebond** : Implémentez un anti-rebond logiciel avec un délai de 50 ms ou une minuterie.
4. **Moniteur série** : Affichez l'état du bouton sur le moniteur série pour le débogage.
5. **Luminosité PWM** : Remplacez l'écriture numérique par `analogWrite()` pour contrôler la luminosité de la LED en fonction de la durée d'appui sur le bouton.

## Appel à l'action

Prêt à construire votre propre LED contrôlée par bouton ? Ouvrez l'exemple en direct sur Velxio et commencez à expérimenter : [Exemple LED avec bouton](https://velxio.dev/examples/button-led). Aucun matériel nécessaire – juste votre navigateur. Bon bricolage !
