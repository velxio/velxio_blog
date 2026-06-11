---
author: Velxio
pubDatetime: 2026-05-09T22:58:54Z
title: "Serial Hello World — Votre premier projet de communication Arduino"
translationKey: example-serial-hello
featured: false
draft: false
tags:
  - arduino
  - serial
  - communication
  - debutant
  - hello-world
description: "Un tutoriel pour débutants sur la communication série Arduino avec le simulateur Velxio. Inclut le circuit, le code et des astuces de débogage."
ogImage: "/blog/blog-shots/examples/serial-hello/circuit.webp"
---
Bienvenue dans le monde de la communication série ! Dans ce tutoriel, nous allons construire un projet simple « Serial Hello World » en utilisant le simulateur en ligne Velxio. Vous apprendrez à envoyer des messages depuis un Arduino Uno vers le moniteur série de votre ordinateur. C'est la base d'innombrables projets — des relevés de capteurs au débogage de code complexe.

## Ce que vous allez construire

Nous allons créer un circuit avec seulement un Arduino Uno (aucun composant externe nécessaire) et écrire un sketch qui imprime un message de bienvenue et la durée de fonctionnement du système toutes les deux secondes. Vous verrez la sortie dans le moniteur série intégré à Velxio.

## Présentation du circuit

![Schéma du circuit serial-hello sur le canevas du simulateur Velxio](/blog/blog-shots/examples/serial-hello/circuit.webp)

Le circuit est minimal : seulement une carte Arduino Uno. Pas de fils, pas de LED, pas de résistances. L'Arduino communique avec votre ordinateur via son convertisseur USB-série intégré. Dans Velxio, cela est simulé automatiquement — vous n'avez rien à connecter.

Pour ajouter l'Arduino Uno à votre canevas :
1. Cliquez sur le bouton **+** dans la barre d'outils du canevas (ci-dessous) pour ouvrir le sélecteur de composants.
   ![Barre d'outils du canevas Velxio au-dessus de la zone de simulation](/blog/blog-shots/static/canvas-toolbar.webp)
2. Dans le sélecteur de composants, parcourez par catégorie ou recherchez « Arduino Uno ».
   ![Fenêtre modale du sélecteur de composants Velxio parcourant les pièces par catégorie](/blog/blog-shots/static/component-picker.webp)
3. Cliquez pour le placer sur le canevas.

Voilà ! Votre circuit est prêt.

## Présentation du code

![Code source du serial-hello dans l'éditeur Monaco de Velxio](/blog/blog-shots/examples/serial-hello/code.webp)

Voici le sketch complet :

```cpp
// Serial Communication Example
// Send messages to Serial Monitor

void setup() {
  Serial.begin(9600);
  Serial.println("Hello, Arduino!");
  Serial.println("System initialized");
}

void loop() {
  Serial.print("Uptime: ");
  Serial.print(millis() / 1000);
  Serial.println(" seconds");
  delay(2000);
}
```

Détaillons-le :

- **`Serial.begin(9600);`** – Initialise la communication série à un débit de 9600 bits par seconde. Cela doit correspondre au débit défini dans le moniteur série.
- **`Serial.println("Hello, Arduino!");`** – Imprime la chaîne suivie d'un caractère de nouvelle ligne (retour chariot + saut de ligne).
- **`Serial.print("Uptime: ");`** – Imprime du texte sans nouvelle ligne, de sorte que la sortie suivante apparaisse sur la même ligne.
- **`millis() / 1000`** – Renvoie le nombre de millisecondes écoulées depuis le démarrage du programme ; diviser par 1000 donne les secondes.
- **`delay(2000);`** – Met le programme en pause pendant 2000 millisecondes (2 secondes) avant de répéter la boucle.

## Exécution de la simulation

1. Cliquez sur le bouton **Run** dans la barre d'outils de l'éditeur.
   ![Barre d'outils de l'éditeur Velxio avec les contrôles de compilation et d'exécution](/blog/blog-shots/static/editor-toolbar.webp)
2. Ouvrez le moniteur série depuis la barre d'outils du canevas (généralement une icône de loupe ou une icône de terminal).
3. Vous devriez voir :
   ```
   Hello, Arduino!
   System initialized
   Uptime: 0 seconds
   Uptime: 2 seconds
   Uptime: 4 seconds
   ...
   ```

## Concepts clés

- **Communication série** : Une méthode pour envoyer des données un bit à la fois sur un seul fil. L'Arduino utilise l'UART (Universal Asynchronous Receiver/Transmitter) pour la communication série.
- **Débit en bauds** : La vitesse de la communication série, mesurée en bits par seconde. L'émetteur et le récepteur doivent être d'accord sur le même débit.
- **`Serial.print()` vs `Serial.println()`** : `print()` envoie du texte sans nouvelle ligne ; `println()` ajoute une nouvelle ligne après le texte.
- **`millis()`** : Une fonction qui renvoie le temps en millisecondes depuis le démarrage de l'Arduino. Elle est utile pour le chronométrage sans bloquer le programme.

## Pièges courants et astuces de débogage

- **Mauvais débit en bauds** : Si vous voyez des caractères illisibles, assurez-vous que le débit du moniteur série correspond à `Serial.begin()`. Dans Velxio, le moniteur le détecte généralement automatiquement, mais vérifiez-le.
- **`Serial.begin()` manquant** : Sans cela, rien ne sera imprimé. Incluez-le toujours dans `setup()`.
- **Blocage avec `delay()`** : `delay()` met tout en pause. Pour un code plus réactif, envisagez d'utiliser `millis()` pour un chronométrage non bloquant.
- **Le moniteur série ne s'ouvre pas** : Assurez-vous que la simulation est en cours d'exécution. Cliquez d'abord sur le bouton Run.

## Extensions suggérées

1. **Lire l'entrée utilisateur** : Utilisez `Serial.read()` ou `Serial.parseInt()` pour recevoir des commandes du moniteur série et contrôler une LED.
2. **Envoyer des données de capteur** : Connectez un potentiomètre ou un capteur de température et imprimez sa valeur.
3. **Messages multiples** : Imprimez des données formatées en utilisant `Serial.print()` avec plusieurs variables.
4. **Ajouter une bibliothèque** : Utilisez le gestionnaire de bibliothèques pour inclure une bibliothèque comme `SoftwareSerial` pour des ports série supplémentaires.
   ![Fenêtre modale du gestionnaire de bibliothèques Velxio listant les bibliothèques Arduino installées](/blog/blog-shots/static/library-manager.webp)

## Essayez par vous-même

Prêt à expérimenter ? Ouvrez l'exemple en direct dans Velxio et modifiez le code : changez le message de bienvenue, ajustez le délai ou ajoutez un compteur. La meilleure façon d'apprendre est de faire.

👉 **[Ouvrir Serial Hello World dans Velxio](https://velxio.dev/examples/serial-hello)**

Bon code !
