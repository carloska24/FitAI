export function resolveJwtSecret() {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured) {
    return configured;
  }
  if (process.env.NODE_ENV !== 'production') {
    // Keep legacy dev secret for local token compatibility.
    return 'super-secret-key-change-this';
  }
  throw new Error('JWT_SECRET is required in production environment.');
}
