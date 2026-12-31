import { afterEach, describe, expect, it } from 'vitest'
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'
import {
  changedFiles,
  ownWrite,
  projectPrints,
  stopWatchingProject,
  watchProjectFiles,
  writesProject
} from '../project/watchProject'

const dirs: string[] = []
const project = (): string => {
  const d = mkdtempSync(join(tmpdir(), 'stella-watch-'))
  dirs.push(d)
  mkdirSync(join(d, 'templates'))
  mkdirSync(join(d, 'docs'))
  writeFileSync(join(d, 'stella.json'), '{}')
  writeFileSync(join(d, 'templates/card.json'), '{}')
  return d
}
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))
/** Scrive con una data nuova: sui dischi con date al secondo due scritture vicine sembrano una */
const write = (file: string, text: string, at: number): void => {
  writeFileSync(file, text)
  utimesSync(file, at, at)
}

afterEach(() => {
  stopWatchingProject()
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true })
})

describe('project files changed outside the app', () => {
  it('reads the prints of the project files and tells what changed', async () => {
    const d = project()
    writeFileSync(join(d, 'templates/.hidden'), 'x')
    writeFileSync(join(d, 'templates/card.json.tmp'), 'x')
    const before = await projectPrints(d)
    expect([...before.keys()].sort()).toEqual(['stella.json', 'templates/card.json'])
    write(join(d, 'templates/card.json'), '{"a":1}', 2_000_000_000)
    writeFileSync(join(d, 'docs/Rules.md'), '# Rules')
    rmSync(join(d, 'stella.json'))
    const after = await projectPrints(d)
    expect(changedFiles(before, after)).toEqual([
      'docs/Rules.md',
      'stella.json',
      'templates/card.json'
    ])
  })

  it('reports a change made by someone else, not one made by the app', async () => {
    const d = project()
    const seen: string[][] = []
    await watchProjectFiles(d, (files) => seen.push(files))
    await ownWrite(() => write(join(d, 'templates/card.json'), '{"mine":true}', 2_000_000_100))
    await wait(3600)
    expect(seen).toEqual([])
    write(join(d, 'templates/card.json'), '{"theirs":true}', 2_000_000_200)
    await wait(2200)
    expect(seen).toEqual([['templates/card.json']])
  }, 15000)

  it('knows the commands that write from their channel', () => {
    for (const c of [
      'template:save',
      'note:delete',
      'export:save-profiles',
      'images:move',
      'project:zip-extract'
    ])
      expect(writesProject(c)).toBe(true)
    for (const c of [
      'project:load',
      'backup:list',
      'backup:create',
      'recovery:write',
      'playtest:write',
      'export:run',
      'trash:read',
      'app:version'
    ])
      expect(writesProject(c)).toBe(false)
  })
})
