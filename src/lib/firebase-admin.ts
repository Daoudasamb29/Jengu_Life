import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import exampleFirebaseConfig from '../../firebase-applet-config.example.json';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localConfigPath = path.resolve(__dirname, '../../firebase-applet-config.json');

function readLocalProjectId(): string {
  try {
    const raw = JSON.parse(fs.readFileSync(localConfigPath, 'utf8')) as {
      projectId?: unknown;
    };
    return typeof raw.projectId === 'string' ? raw.projectId : '';
  } catch {
    return '';
  }
}

const projectId =
  process.env['VITE_FIREBASE_PROJECT_ID']?.trim() ||
  process.env['FIREBASE_PROJECT_ID']?.trim() ||
  readLocalProjectId() ||
  exampleFirebaseConfig.projectId;

const adminApp = getApps().length
  ? getApp()
  : initializeApp(projectId ? { projectId } : {});

export const adminAuth = getAuth(adminApp);
