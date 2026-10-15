// Point d'entrée BIBLIOTHÈQUE du paquet `vaemail`.
//
// Le client HTTP existait déjà, mais il n'était accessible que par le serveur
// MCP et la CLI : un développeur qui voulait appeler VaEmail depuis son code
// devait écrire ses requêtes à la main. Ce fichier ne réimplémente rien, il
// expose l'existant sous des noms anglais, comme le reste de ce qui est public.
//
// Aucune dépendance, `fetch` est natif depuis Node 18.

import { ClientVaEmail, ErreurVaEmail, BASE_PAR_DEFAUT } from './client.js';

export const DEFAULT_BASE_URL = BASE_PAR_DEFAUT;

/** Erreur d'API. `forAgent()` rend le motif, l'action corrective et s'il faut réessayer. */
export class VaEmailError extends ErreurVaEmail {
  forAgent() {
    return this.pourAgent();
  }
}

export class VaEmail {
  /** @param {{apiKey?: string, baseUrl?: string, fetch?: typeof globalThis.fetch}} options */
  constructor({ apiKey, baseUrl = DEFAULT_BASE_URL, fetch: fetchImpl } = {}) {
    this.client = new ClientVaEmail({ cle: apiKey, base: baseUrl, fetchImpl });
  }

  capabilities() {
    return this.client.capacites();
  }

  health() {
    return this.client.sante();
  }

  /** Envoie un message. `idempotencyKey` rend l'appel rejouable sans doublon pendant 24 h. */
  send(message, idempotencyKey) {
    return this.client.envoyer(message, idempotencyKey);
  }

  /** Essai à blanc : mêmes contrôles que l'envoi, rien ne part. */
  validate(message) {
    return this.client.verifierAvantEnvoi(message);
  }

  getMessage(id) {
    return this.client.message(id);
  }

  listMessages(filters) {
    return this.client.messages(filters);
  }

  listDomains() {
    return this.client.domaines();
  }

  /** @param {{selector?: string, dkimTokens?: string[]}} [options] */
  addDomain(domain, options = {}, idempotencyKey) {
    return this.client.declarerDomaine(
      domain,
      { selecteur: options.selector, jetons: options.dkimTokens },
      idempotencyKey,
    );
  }

  verifyDomain(domain, selector) {
    return this.client.verifierDomaine(domain, selector);
  }

  dnsRecords(domain) {
    return this.client.enregistrementsDns(domain);
  }

  diagnoseDeliverability(domain) {
    return this.client.diagnostic(domain);
  }

  listSuppressions(filters) {
    return this.client.suppressions(filters);
  }

  /** Retire une adresse de la liste de suppression. */
  removeSuppression(email) {
    return this.client.retirerSuppression(email);
  }

  usage() {
    return this.client.consommation();
  }

  /** Compte, clé utilisée (jamais son secret) et mode de la clé : `live` ou `sandbox`. */
  me() {
    return this.client.moi();
  }

  /** @param {{limit?: number, offset?: number, sort?: 'asc'|'desc', externalReference?: string}} [filters] */
  listContacts(filters = {}) {
    const { externalReference, ...reste } = filters;
    return this.client.contacts({ ...reste, external_reference: externalReference });
  }

  /** Par email ou identifiant numérique. */
  getContact(identifier) {
    return this.client.contact(identifier);
  }

  /**
   * Crée un contact. `externalReference` : votre identifiant, unique par compte.
   * Avec `upsert: true`, l'email retrouve le contact en priorité, puis la
   * référence externe si aucun contact ne porte cet email.
   * @param {{email: string, externalReference?: string, attributes?: object, listIds?: number[], tags?: string[]}} contact
   */
  createContact(contact, { upsert = false } = {}) {
    return this.client.creerContact(versApi(contact), upsert);
  }

  /** `externalReference: null` efface la référence ; absente, elle n'est pas touchée. */
  updateContact(identifier, changes) {
    return this.client.modifierContact(identifier, versApi(changes));
  }

  auditLogs(filters) {
    return this.client.journal(filters);
  }
}

// Le SDK parle camelCase, l'API attend `external_reference`.
function versApi({ externalReference, ...reste } = {}) {
  return externalReference === undefined ? reste : { ...reste, external_reference: externalReference };
}

export default VaEmail;
export { ClientVaEmail, ErreurVaEmail };
