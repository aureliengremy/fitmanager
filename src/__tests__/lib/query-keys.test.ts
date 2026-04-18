import { describe, it, expect } from 'vitest'
import { queryKeys } from '@/lib/query-keys'

describe('queryKeys', () => {
  describe('clients', () => {
    it('generates correct base key', () => {
      expect(queryKeys.clients.all).toEqual(['clients'])
    })
    it('generates list keys with coachId', () => {
      expect(queryKeys.clients.list('coach-1')).toEqual(['clients', 'list', 'coach-1'])
    })
    it('generates detail key', () => {
      expect(queryKeys.clients.detail('c-1')).toEqual(['clients', 'detail', 'c-1'])
    })
    it('generates history key', () => {
      expect(queryKeys.clients.history('c-1')).toEqual(['clients', 'history', 'c-1'])
    })
  })

  describe('programs', () => {
    it('generates list keys with coachId', () => {
      expect(queryKeys.programs.list('coach-1')).toEqual(['programs', 'list', 'coach-1'])
    })
    it('generates assigned key', () => {
      expect(queryKeys.programs.assigned('c-1')).toEqual(['programs', 'assigned', 'c-1'])
    })
  })

  describe('sessions', () => {
    it('generates byProgram key', () => {
      expect(queryKeys.sessions.byProgram('p-1')).toEqual(['sessions', 'program', 'p-1'])
    })
    it('generates today key', () => {
      expect(queryKeys.sessions.today('c-1')).toEqual(['sessions', 'today', 'c-1'])
    })
  })

  describe('exercises', () => {
    it('generates search key', () => {
      expect(queryKeys.exercises.search('push')).toEqual(['exercises', 'search', 'push'])
    })
    it('generates byMuscle key', () => {
      expect(queryKeys.exercises.byMuscle('chest')).toEqual(['exercises', 'muscle', 'chest'])
    })
  })

  describe('performance', () => {
    it('generates byClient key', () => {
      expect(queryKeys.performance.byClient('c-1')).toEqual(['performance', 'client', 'c-1'])
    })
  })

  describe('myProfile / myProgram', () => {
    it('generates myProfile key', () => {
      expect(queryKeys.myProfile('u-1')).toEqual(['myProfile', 'u-1'])
    })
    it('generates myProgram key', () => {
      expect(queryKeys.myProgram('p-1')).toEqual(['myProgram', 'p-1'])
    })
  })
})
