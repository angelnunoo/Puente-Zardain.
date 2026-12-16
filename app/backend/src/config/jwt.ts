/** Sin valor por defecto: la aplicación no arranca si falta el secreto. */
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET es obligatorio y debe tener al menos 32 caracteres');
  }
  if (/change[-_ ]?(me|in)|replace-in|your-secret|secret-key/i.test(secret)) {
    throw new Error('JWT_SECRET sigue teniendo un valor de ejemplo');
  }
  return secret;
}
