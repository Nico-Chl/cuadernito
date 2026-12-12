# Crédits et licences des données

- **Traductions des verbes** (`src/conj/data/es-fr.json`) : extraites du dictionnaire
  [FreeDict](https://freedict.org/) espagnol→français (version 2026.12.07), lui-même généré par
  [WikDict](https://www.wikdict.com/) à partir de [Wiktionary](https://www.wiktionary.org/) via
  [DBnary](http://kaiko.getalp.org/about-dbnary/).
  Licence : [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Le fichier est une version
  **modifiée** : seuls les verbes connus du moteur de conjugaison sont conservés, avec au plus 4 traductions chacun.
  Ce fichier reste donc sous CC BY-SA 4.0. Il se régénère avec `scripts/build-translations.mjs`.
- **Traductions des verbes courants** (`src/conj/data/es-fr.curated.json`) : écrites pour ce projet ;
  elles remplacent celles de FreeDict pour les 110 verbes courants.
- **Conjugaison** : [conjugate-esp](https://github.com/jirimracek/conjugate-esp) (licence MIT),
  d'après les modèles de conjugaison de la RAE.
