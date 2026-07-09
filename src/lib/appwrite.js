import { Client, Account, Databases, ID } from 'appwrite';

let endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1';
let projectId = import.meta.env.VITE_APPWRITE_PROJECT_ID || 'placeholder-project-id';
export const databaseId = import.meta.env.VITE_APPWRITE_DATABASE_ID || 'gpa-calc-db';
export const prefCollectionId = import.meta.env.VITE_APPWRITE_PREF_COLLECTION_ID || 'user-preferences';
export const gradesCollectionId = import.meta.env.VITE_APPWRITE_GRADES_COLLECTION_ID || 'user-grades';
export const overridesCollectionId = import.meta.env.VITE_APPWRITE_OVERRIDES_COLLECTION_ID || 'course-overrides';
export const userDataCollectionId = import.meta.env.VITE_APPWRITE_USER_DATA_COLLECTION_ID || 'user-data-v2';

// Appwrite istemcisini başlat
export const client = new Client();

if (projectId !== 'placeholder-project-id') {
  client.setEndpoint(endpoint).setProject(projectId);
}

// Servisleri dışa aktar
export const account = new Account(client);
export const databases = new Databases(client);

// Appwrite'ın projeye düzgün bağlanıp bağlanmadığını kontrol et
export const isAppwriteConfigured = projectId !== 'placeholder-project-id' && endpoint !== '';

// Yardımcı ID fonksiyonu (NoSQL document ID'leri için)
export { ID };
