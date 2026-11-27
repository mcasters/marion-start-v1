export const THEME = {
  BASE_THEME_NAME: "Thème de base",
};

export const THEME_LABEL = {
  general: "Général",
  home: "Page home",
  work: "Pages des œuvres",
  other: "Autres pages",
};

export const THEME_PAGE_LABEL = {
  menu1: "Menu 1",
  menu2: "Menu 2",
  main: "Corps de page",
  footer: "Pied de page",
};

export const THEME_GEN_TARGET_LABEL = {
  lineColor: "Ligne au top",
  titleColor: "Titre du site",
  lightbox: "Fond de la lightbox",
  lightboxText: "Texte de la lightbox",
};

export const THEME_TARGET_LABEL = {
  background: "Fond",
  text: "Texte",
  link: "Lien",
  linkHover: "Lien pointé*",
};

export const KEY_META = {
  OWNER: "owner",
  SITE_EMAIL: "siteEmail",
  FOOTER: "footerContent",
  INSTAGRAM: "instagram",
  PAINTING_LAYOUT: "paintingLayout",
  SCULPTURE_LAYOUT: "sculptureLayout",
  DRAWING_LAYOUT: "drawingLayout",
  HOME_LAYOUT: "homeLayout",

  SITE_TITLE: "seoSiteTitle",
  URL: "url",
  KEYWORDS: "keywords",

  TITLE_HOME: "documentTitleHome",
  DESCRIPTION_HOME: "descriptionHome",

  TITLE_PAINTING_HOME: "documentTitlePaintingHome",
  DESCRIPTION_PAINTING_HOME: "descriptionPaintingHome",
  TITLE_PAINTING: "documentTitlePainting",
  DESCRIPTION_PAINTING: "descriptionPainting",

  TITLE_SCULPTURE_HOME: "documentTitleSculptureHome",
  DESCRIPTION_SCULPTURE_HOME: "descriptionSculptureHome",
  TITLE_SCULPTURE: "documentTitleSculpture",
  DESCRIPTION_SCULPTURE: "descriptionSculpture",

  TITLE_DRAWING_HOME: "documentTitleDrawingHome",
  DESCRIPTION_DRAWING_HOME: "descriptionDrawingHome",
  TITLE_DRAWING: "documentTitleDrawing",
  DESCRIPTION_DRAWING: "descriptionDrawing",

  TITLE_POST: "documentTitlePost",
  DESCRIPTION_POST: "descriptionPost",

  TITLE_PRESENTATION: "documentTitlePresentation",
  DESCRIPTION_PRESENTATION: "descriptionPresentation",

  TITLE_CONTACT: "documentTitleContact",
  DESCRIPTION_CONTACT: "descriptionContact",
} as const;

export const SEO = {
  [KEY_META.SITE_TITLE]: "Titre du site",
  [KEY_META.URL]: "Url du site",
  [KEY_META.KEYWORDS]: "Mots clés",

  [KEY_META.TITLE_HOME]: "Titre de la page home",
  [KEY_META.DESCRIPTION_HOME]: "Description de la page home",

  [KEY_META.TITLE_PAINTING_HOME]: "Titre de la page d'accueil des peintures",
  [KEY_META.DESCRIPTION_PAINTING_HOME]:
    "Description de la page d'accueil des peintures",
  [KEY_META.TITLE_PAINTING]: "Titre de la page peintures",
  [KEY_META.DESCRIPTION_PAINTING]: "Description de la page peintures",

  [KEY_META.TITLE_SCULPTURE_HOME]: "Titre de la page d'accueil des sculptures",
  [KEY_META.DESCRIPTION_SCULPTURE_HOME]:
    "Description de la page d'accueil des sculptures",
  [KEY_META.TITLE_SCULPTURE]: "Titre de la page sculptures",
  [KEY_META.DESCRIPTION_SCULPTURE]: "Description de la page sculptures",

  [KEY_META.TITLE_DRAWING_HOME]: "Titre de la page d'accueil des dessins",
  [KEY_META.DESCRIPTION_DRAWING_HOME]:
    "Description de la page d'accueil des dessins",
  [KEY_META.TITLE_DRAWING]: "Titre de la page dessins",
  [KEY_META.DESCRIPTION_DRAWING]: "Description de la page dessins",

  [KEY_META.TITLE_POST]: "Titre de la page posts",
  [KEY_META.DESCRIPTION_POST]: "Description de la page posts",

  [KEY_META.TITLE_PRESENTATION]: "Titre de la page présentation",
  [KEY_META.DESCRIPTION_PRESENTATION]: "Description de la page présentation",

  [KEY_META.TITLE_CONTACT]: "Titre de la page contact",
  [KEY_META.DESCRIPTION_CONTACT]: "Description de la page contact",
} as const;

export const MESSAGE = {
  category:
    "Une catégorie ne peut être supprimée que lorsqu'il n'y a pas ou plus d'item qui y est classé.",
  categoryImage:
    "Parmi les renseignements facultatif d'une catégorie, en plus d'un descriptif, la photo d'une" +
    " œuvre peut être assignée à cette catégorie, cela permet à l'utilisateur d'avoir une idée du genre d'œuvre qui s'y trouve (cette photo s'affiche dans la pastille sur laquelle on clique pour voir les œuvres de la catégorie). Cependant, cette photo ne peut être ajoutée qu'une fois que des œuvres y sont classées, puisque le choix de la photo s'effectue parmi ces œuvres. Donc après avoir créé la catégorie, et après y avoir classé des œuvres, tu pourras alors choisir une photo en allant dans la mise à jour de la catégorie.",
  error_sizeUpload:
    "La taille totale du transfert excède la limite de sécurité (30 MB).\nAjouter moins de fichier à" +
    " la fois.",
  error_imageSize:
    "Dimension de l'image trop petite. Largeur minimum : 2000 pixels",
  error_imageType:
    "Type de fichier incorrect.\nFichier accepté : jpeg, jpg, png",
  layout_mono_title: "Une seule image dans la largeur :",
  layout_mono:
    "Les œuvres sont individualisées et se suivent les unes en dessous des autres, l'image est plus grande, et la description est à côté.",
  layout_twoImages_title: "Deux images dans la largeur :",
  layout_twoImages:
    "Les œuvres sont individualisées et se suivent les unes en dessous des autres, mais par deux dans la largeur, leur description est en dessous.",
  layout_sculpture_title: "Images de la sculpture groupées :",
  layout_sculpture:
    "Chaque sculpture est individualisée, avec sa description en dessous de ses images qui sont groupées ensemble. À tester mais il est plus joli que, pour une même sculpture, ses images soient dans le même format portrait ou paysage.",
  layout_gallery_title: "Galerie : toutes les images s'imbriquent :",
  layout_gallery:
    "Vision d'ensemble, toutes les œuvres sont ensembles, et leur description n'apparait que lorsqu'on ouvre la \"lightbox\" (lorsqu'on clic sur l'image et qu'elle s'affiche en grand sur fond noir).",
};
