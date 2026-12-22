import { authHeader } from "@/config/authHeader";

/**
 * L'instance axios force 'application/json' : axios convertirait alors le FormData
 * en JSON et le fichier serait perdu. On repasse donc en multipart pour ces envois.
 */
export function headersMultipart() {
    return { ...authHeader(), 'Content-Type': 'multipart/form-data' };
}

/** Extrait le premier message d'erreur renvoyé par Laravel, sinon le message par défaut. */
export function messageErreurApi(error: any, defaut: string): string {
    const data = error?.response?.data;
    const errors = data?.errors;
    if (errors && typeof errors === 'object') {
        const premier = Object.values(errors).flat()[0];
        if (typeof premier === 'string') return premier;
    }
    return typeof data?.message === 'string' && data.message !== 'validation error' ? data.message : defaut;
}
