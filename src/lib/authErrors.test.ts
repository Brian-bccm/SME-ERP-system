import { describe, expect, it } from 'vitest'
import { friendlyAuthError } from './authErrors'

describe('friendlyAuthError', () => {
  it('explains Supabase email rate limits clearly', () => {
    expect(friendlyAuthError('email rate limit exceeded')).toContain('temporarily rate-limited')
  })

  it('explains unconfirmed email sign-in failures', () => {
    expect(friendlyAuthError('Email not confirmed')).toContain('confirm your email')
  })

  it('keeps unknown auth errors visible', () => {
    expect(friendlyAuthError('Something unexpected')).toBe('Something unexpected')
  })
})
