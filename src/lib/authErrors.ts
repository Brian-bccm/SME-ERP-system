export function friendlyAuthError(message: string) {
  const normalized = message.toLowerCase()

  if (normalized.includes('email rate limit')) {
    return 'Supabase has temporarily rate-limited signup emails for this address. Wait a few minutes, then try again or sign in if the account already exists.'
  }

  if (normalized.includes('email not confirmed')) {
    return 'Please confirm your email before signing in. Check your inbox for the Supabase confirmation email.'
  }

  if (normalized.includes('invalid login credentials')) {
    return 'The email or password is incorrect.'
  }

  if (normalized.includes('user already registered') || normalized.includes('already been registered')) {
    return 'This email is already registered. Use Sign in instead.'
  }

  return message || 'Authentication failed'
}
