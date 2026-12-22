---
author: Velxio
pubDatetime: 2026-08-26T14:44:38Z
title: "Connectez Claude Code ou Codex à votre projet Velxio"
translationKey: connect-ai-agent
featured: true
draft: false
tags:
  - annonce
  - ia
  - agent
  - claude-code
  - codex
  - mcp
  - pro
description: "Velxio Pro permet désormais de connecter votre propre agent IA — Claude Code ou OpenAI Codex — à un projet enregistré via MCP. Votre agent construit le circuit et écrit le firmware depuis votre terminal, et le résultat apparaît en direct sur le canevas Velxio."
ogImage: "/blog/blog-shots/features/connect-ai-agent/modal.webp"
---

Velxio dispose déjà d'un agent IA intégré à l'application depuis un certain temps : demandez-lui un circuit et il place les composants, les câble, écrit le sketch et l'exécute. Aujourd'hui, nous inversons la tendance. Avec **Connect AI agent**, votre _propre_ agent — le **Claude Code** ou **OpenAI Codex** que vous utilisez déjà dans votre terminal — peut accéder à un projet Velxio enregistré et le construire pour vous, en direct sur le canevas.

Cela fonctionne via [MCP](https://modelcontextprotocol.io), le Model Context Protocol : Velxio expose ses outils de circuit et de code comme un serveur MCP, et vous pointez votre agent vers celui-ci avec un jeton limité à un seul projet.

![La fenêtre Connect AI agent dans Velxio : onglets Claude Code et Codex, la commande de configuration en une ligne, et la connexion active avec un bouton Révoquer](/blog/blog-shots/features/connect-ai-agent/modal.webp)

## Pourquoi connecter votre propre agent ?

L'agent intégré est idéal lorsque vous êtes déjà dans Velxio. Mais beaucoup de personnes vivent dans leur terminal, au milieu d'un projet plus vaste — un dépôt de firmware, une mise en service matérielle, un devoir de classe — et souhaitent que le circuit et le sketch se créent là, dans la même session que le reste de leur travail. Désormais, l'agent avec lequel vous discutez déjà peut gérer la partie matérielle dans Velxio, avec la carte, le câblage et le simulateur pris en charge pour vous.

## Comment cela fonctionne, en trois étapes

1. **Enregistrez un projet** dans Velxio (l'agent se connecte à un projet enregistré).
2. Ouvrez **Fichier → Connect AI agent (Claude/Codex)**, choisissez votre CLI, puis cliquez sur **Générer un jeton de connexion**.
3. Exécutez la ligne qu'il vous fournit :

   ```bash
   claude mcp add --transport http velxio https://velxio.dev/api/pro/mcp \
     --header "Authorization: Bearer vlxmcp_your_token_here"
   ```

   (Les utilisateurs de Codex reçoivent plutôt un extrait `~/.codex/config.toml`.)

Ensuite, demandez simplement, depuis votre terminal :

> _"À l'aide des outils velxio, câblez un HC-SR04 sur la carte et écrivez le firmware qui imprime la distance sur le port série."_

Votre agent reçoit l'ensemble complet des outils de Velxio — ajouter et câbler des composants, ajouter des cartes, placer des pièces sur une breadboard, écrire et modifier le sketch, valider le circuit — ainsi que les **compétences** par composant utilisées par l'agent intégré, afin qu'il connaisse les noms de broches exacts pour un SSD1306 ou un DHT22 au lieu de deviner. Chaque modification apparaît sur votre canevas Velxio ouvert en quelques secondes. Une fois terminé, appuyez sur **Exécuter**.

## Conçu pour être sûr à coller dans un CLI

Un jeton que vous confiez à un outil tiers doit être une chose étroite, et c'est le cas :

- **Limité à un seul projet** — il ne peut jamais toucher à vos autres projets ni à votre compte.
- **Stocké sous forme de hash et affiché une seule fois** — Velxio ne conserve qu'un hash de celui-ci.
- **Révocable instantanément** — la fenêtre liste chaque connexion active avec un bouton **Révoquer** et une action **Tout révoquer**.
- **Limité dans le temps** — chaque jeton expire après 90 jours.

Si un jeton se retrouve un jour là où il ne devrait pas, un clic suffit pour le neutraliser.

## Disponibilité

Connect AI agent fait partie de **Velxio Pro** (19 $/mois). L'[assistant](https://velxio.dev/docs/ai/overview/) intégré à l'application n'a pas besoin de Pro : dans la formule gratuite, il répond à vos questions et propose les étapes (Demander et Plan), et à partir de Maker il monte aussi le circuit et vous apprend (Auto et Tutor).

- Guide complet : [Connectez Claude Code ou Codex](https://velxio.dev/docs/ai/connect-external-agent/)
- [Voir les formules](https://velxio.dev/pricing)

Ouvrez un projet, pointez votre agent dessus, et laissez-le construire.
