/** Name and email of the signed-in user. */
export interface Account {
  name: string | null;
  email: string | null;
}

/** Vault as the server stores it. Its key is encrypted with the master password. */
export interface Vault {
  scheme: number;
  salt: string;
  wrappedKey: string;
}

/** Entry as the server stores it. */
export interface EncryptedItem {
  id: string;
  data: string;
  revision: number;
}

/** Decrypted fields of an entry. */
export interface Entry {
  name: string;
  url: string;
  login: string;
  password: string;
  notes: string;
}

/** Decrypted entry with its identifier and revision. */
export interface Item extends Entry {
  id: string;
  revision: number;
}
