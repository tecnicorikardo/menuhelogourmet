import { Client, Databases, Storage } from "https://cdn.jsdelivr.net/npm/appwrite@16.0.2/dist/esm/sdk.js";

const client = new Client()
  .setEndpoint('https://fra.cloud.appwrite.io/v1')
  .setProject('helo');

export const databases = new Databases(client);
export const storage = new Storage(client);
export const DB_ID = 'menu';
export const BUCKET_ID = '69b6ca130025eec483e1';
