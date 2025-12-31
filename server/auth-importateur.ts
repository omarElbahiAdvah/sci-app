import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import * as db from "./db";

const JWT_SECRET = process.env.JWT_SECRET || "sci-importateur-secret-key";
const SALT_ROUNDS = 10;

export interface ImportateurToken {
  id: number;
  ice: string;
  raisonSociale: string;
  type: "importateur";
}

/**
 * Hacher un mot de passe
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Vérifier un mot de passe
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Générer un token JWT pour un importateur
 */
export function generateImportateurToken(importateur: { id: number; ice: string; raisonSociale: string }): string {
  const payload: ImportateurToken = {
    id: importateur.id,
    ice: importateur.ice,
    raisonSociale: importateur.raisonSociale,
    type: "importateur",
  };
  
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

/**
 * Vérifier et décoder un token JWT importateur
 */
export function verifyImportateurToken(token: string): ImportateurToken | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as ImportateurToken;
    if (decoded.type !== "importateur") {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Authentifier un importateur avec ICE et mot de passe
 */
export async function authenticateImportateur(ice: string, password: string): Promise<{
  success: boolean;
  token?: string;
  importateur?: { id: number; ice: string; raisonSociale: string; email: string | null };
  error?: string;
}> {
  // Récupérer l'importateur par ICE
  const importateur = await db.getImportateurByICE(ice);
  
  if (!importateur) {
    return { success: false, error: "ICE ou mot de passe incorrect" };
  }
  
  if (!importateur.actif) {
    return { success: false, error: "Compte désactivé. Contactez l'administration." };
  }
  
  // Vérifier le mot de passe
  const isValid = await verifyPassword(password, importateur.passwordHash);
  
  if (!isValid) {
    return { success: false, error: "ICE ou mot de passe incorrect" };
  }
  
  // Mettre à jour la date de dernière connexion
  await db.updateImportateurLastLogin(importateur.id);
  
  // Générer le token
  const token = generateImportateurToken({
    id: importateur.id,
    ice: importateur.ice,
    raisonSociale: importateur.raisonSociale,
  });
  
  return {
    success: true,
    token,
    importateur: {
      id: importateur.id,
      ice: importateur.ice,
      raisonSociale: importateur.raisonSociale,
      email: importateur.email,
    },
  };
}

/**
 * Créer un nouveau compte importateur
 */
export async function registerImportateur(data: {
  ice: string;
  raisonSociale: string;
  email?: string;
  telephone?: string;
  adresse?: string;
  password: string;
}): Promise<{ success: boolean; id?: number; error?: string }> {
  // Vérifier si l'ICE existe déjà
  const existing = await db.getImportateurByICE(data.ice);
  if (existing) {
    return { success: false, error: "Un compte avec cet ICE existe déjà" };
  }
  
  // Hacher le mot de passe
  const passwordHash = await hashPassword(data.password);
  
  // Créer l'importateur
  const id = await db.createImportateur({
    ice: data.ice,
    raisonSociale: data.raisonSociale,
    email: data.email || null,
    telephone: data.telephone || null,
    adresse: data.adresse || null,
    passwordHash,
  });
  
  return { success: true, id };
}
