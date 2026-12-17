import { test, expect } from '@playwright/test'
import { writeFileSync } from 'node:fs'
test('first gesture, surf, waterfall, birds and saved mute', async ({
  page: p,
}) => {
  await p.addInitScript(() => {
    localStorage.setItem(
      'island-v1',
      JSON.stringify({ music: 0, effects: 0, quality: 0 }),
    )
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (...args) {
      if (args[0] === this.context.destination && !window.probe) {
        const ctx = this.context,
          probe = ctx.createScriptProcessor(2048, 1, 1)
        window.probe = { ctx, blocks: [], sampleRate: ctx.sampleRate }
        probe.onaudioprocess = (e) => {
          if (window.probe.blocks.length < 130)
            window.probe.blocks.push(e.inputBuffer.getChannelData(0).slice())
        }
        connect.call(this, probe)
        connect.call(probe, ctx.destination)
      }
      return connect.apply(this, args)
    }
  })
  for (const [url, name] of [
    ['/island?debug', 'surf'],
    ['/innovation', 'falls'],
  ]) {
    await p.goto(url)
    await p
      .locator(name === 'surf' ? '#world[data-view]' : '#art[data-ready=true]')
      .waitFor()
    await p.keyboard.press('Shift')
    await p.waitForFunction(() => window.probe?.blocks.length > 80)
    const { samples, rate } = await p.evaluate(() => {
      const samples = window.probe.blocks.flatMap((b) => Array.from(b))
      return {
        samples: samples
          .filter((_, i) => i % 3 === 0)
          .map((x) => Math.round(32767 * x)),
        rate: window.probe.sampleRate / 3,
      }
    })
    const rms =
      Math.sqrt(samples.reduce((s, x) => s + x * x, 0) / samples.length) / 32767
    console.log(name, rms)
    expect(rms).toBeGreaterThan(0.008)
    expect(Math.max(...samples.map(Math.abs))).toBeLessThan(32767)
    const wav = Buffer.alloc(44 + samples.length * 2)
    wav.write('RIFF')
    wav.writeUInt32LE(wav.length - 8, 4)
    wav.write('WAVEfmt ', 8)
    wav.writeUInt32LE(16, 16)
    wav.writeUInt16LE(1, 20)
    wav.writeUInt16LE(1, 22)
    wav.writeUInt32LE(rate, 24)
    wav.writeUInt32LE(rate * 2, 28)
    wav.writeUInt16LE(2, 32)
    wav.writeUInt16LE(16, 34)
    wav.write('data', 36)
    wav.writeUInt32LE(wav.length - 44, 40)
    samples.forEach((v, i) => wav.writeInt16LE(v, 44 + 2 * i))
    writeFileSync('test-results/' + name + '.wav', wav)
  }
  await p.locator('[data-ambience]').click()
  await p.reload()
  await p.keyboard.press('Shift')
  await expect(p.locator('[data-ambience]')).toHaveText('Sound off')
  await p.locator('[data-ambience]').click()
  await p.waitForFunction(() => window.probe.ctx.state === 'running')
})
