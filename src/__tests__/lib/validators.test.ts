import { describe, it, expect } from 'vitest'
import { signupSchema, loginSchema, resetPasswordSchema } from '@/lib/validators/auth'
import { profileSchema } from '@/lib/validators/profile'
import { addClientSchema } from '@/lib/validators/client'
import { acceptInvitationSchema } from '@/lib/validators/invitation'

describe('signupSchema', () => {
  it('accepts valid data', () => {
    const result = signupSchema.safeParse({
      name: 'John',
      email: 'john@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    })
    expect(result.success).toBe(true)
  })

  it('rejects short name', () => {
    const result = signupSchema.safeParse({
      name: 'J',
      email: 'john@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    })
    expect(result.success).toBe(false)
  })

  it('rejects invalid email', () => {
    const result = signupSchema.safeParse({
      name: 'John',
      email: 'not-an-email',
      password: 'password123',
      confirmPassword: 'password123',
    })
    expect(result.success).toBe(false)
  })

  it('rejects short password', () => {
    const result = signupSchema.safeParse({
      name: 'John',
      email: 'john@example.com',
      password: '1234567',
      confirmPassword: '1234567',
    })
    expect(result.success).toBe(false)
  })

  it('rejects mismatched passwords', () => {
    const result = signupSchema.safeParse({
      name: 'John',
      email: 'john@example.com',
      password: 'password123',
      confirmPassword: 'password456',
    })
    expect(result.success).toBe(false)
  })
})

describe('loginSchema', () => {
  it('accepts valid data', () => {
    const result = loginSchema.safeParse({
      email: 'john@example.com',
      password: 'password123',
    })
    expect(result.success).toBe(true)
  })

  it('rejects empty email', () => {
    const result = loginSchema.safeParse({ email: '', password: 'pass' })
    expect(result.success).toBe(false)
  })
})

describe('resetPasswordSchema', () => {
  it('accepts valid data', () => {
    const result = resetPasswordSchema.safeParse({
      password: 'newpassword1',
      confirmPassword: 'newpassword1',
    })
    expect(result.success).toBe(true)
  })

  it('rejects mismatched passwords', () => {
    const result = resetPasswordSchema.safeParse({
      password: 'newpassword1',
      confirmPassword: 'different',
    })
    expect(result.success).toBe(false)
  })
})

describe('profileSchema', () => {
  it('accepts valid data', () => {
    const result = profileSchema.safeParse({ name: 'John', email: 'a@b.com' })
    expect(result.success).toBe(true)
  })

  it('rejects short name', () => {
    const result = profileSchema.safeParse({ name: 'J', email: 'a@b.com' })
    expect(result.success).toBe(false)
  })
})

describe('addClientSchema', () => {
  it('accepts valid data', () => {
    const result = addClientSchema.safeParse({ name: 'Alice', email: 'alice@test.com' })
    expect(result.success).toBe(true)
  })

  it('rejects too long name', () => {
    const result = addClientSchema.safeParse({ name: 'A'.repeat(101), email: 'a@b.com' })
    expect(result.success).toBe(false)
  })
})

describe('acceptInvitationSchema', () => {
  it('accepts valid data', () => {
    const result = acceptInvitationSchema.safeParse({
      name: 'Bob',
      password: 'password123',
      confirmPassword: 'password123',
    })
    expect(result.success).toBe(true)
  })

  it('rejects mismatched passwords', () => {
    const result = acceptInvitationSchema.safeParse({
      name: 'Bob',
      password: 'password123',
      confirmPassword: 'different',
    })
    expect(result.success).toBe(false)
  })
})
