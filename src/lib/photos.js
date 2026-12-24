import plats from '../data/photos-plats.json';
import produits from '../data/photos-produits.json';

// Photos sous licence libre : fichier servi, titre d'origine, auteur, licence et page source.
export const PHOTOS_PLATS = plats;
export const PHOTOS_PRODUITS = produits;

export const LICENCES_AUTORISEES = /^(CC0( 1\.0)?|CC BY(-SA)? \d\.\d( [a-z]{2})?|Domaine public)$/;

export const adressePhoto = (p) => `${process.env.PUBLIC_URL ?? ''}/${p.fichier}`;
