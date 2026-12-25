// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';

// React Router 7 uses TextEncoder, which the jsdom bundled with
// Create React App's Jest 27 does not provide.
Object.assign(global, { TextEncoder, TextDecoder });

// Les tests sont écrits en français : jsdom annonce un navigateur anglais, on lui donne le réglage d'un
// navigateur français. Rien n'est écrit dans le stockage local.
if (typeof window !== 'undefined') {
  Object.defineProperty(window.navigator, 'languages', { value: ['fr-FR', 'fr'], configurable: true });
}
