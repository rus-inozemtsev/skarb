/** Signed-in user. */
export interface Account {
  id: string;
  name: string | null;
  email: string | null;
  /** Language that the user chose in the account, or null. */
  language: string | null;
}

/** Account and vault of a signed-in visitor. */
export interface Session {
  account: Account;
  vault: Vault | null;
}

/** Vault as the server stores it. Its key is encrypted with the master password. */
export interface Vault {
  scheme: number;
  salt: string;
  wrappedKey: string;
  /** Hint of the master password. The server can read it. */
  hint: string | null;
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

/** Decrypted entry with its identifier and the ciphertext that it was made from. */
export interface Item extends Entry {
  id: string;
  data: string;
}

/** File as the server describes it. */
export interface EncryptedFile {
  id: string;
  itemId: string;
  info: string;
}

/** Decrypted name and size of a file. The size is in bytes. */
export interface FileInfo {
  name: string;
  size: number;
}

/** File of an entry. */
export interface AttachedFile extends FileInfo {
  id: string;
  itemId: string;
}

/** Entry in the copy of the vault on this device. */
export interface LocalItem extends EncryptedItem {
  /** Whether the account does not have this version yet. */
  isChanged: boolean;
  /** Whether the user has undone a deletion that the account can already have. */
  isRestored?: boolean;
}

/** File in the copy of the vault on this device. */
export interface LocalFile extends EncryptedFile {
  /** Whether the account does not have the file yet. */
  isNew: boolean;
}

/** Deleted entry with its files. The account is told about it after a delay. */
export interface DeletedItem {
  item: LocalItem;
  files: LocalFile[];
  /** Time after which the deletion is sent, in milliseconds. */
  sendAfter: number;
}

/** Deleted file. The account is told about it after a delay. */
export interface DeletedFile {
  file: LocalFile;
  /** Time after which the deletion is sent, in milliseconds. */
  sendAfter: number;
}

/** Copy of the vault on this device. Its entries and files are encrypted. */
export interface Store {
  account: Account;
  vault: Vault;
  items: LocalItem[];
  deleted: DeletedItem[];
  files: LocalFile[];
  deletedFiles: DeletedFile[];
  /** Time of the last exchange with the account, in milliseconds. */
  syncedAt: number | null;
}
