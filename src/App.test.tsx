import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import i18n from './i18n'
import App from './App'
import { LANGUAGE_KEY, SETTINGS_KEY } from './lib/storage'

describe('application controls', () => {
  afterEach(() => cleanup())

  beforeEach(async () => {
    localStorage.clear()
    await i18n.changeLanguage('en')
    document.documentElement.lang = 'en'
  })

  it('renders the simulator directly and switches intersection topology', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByRole('img', { name: /4-way intersection signal simulation/i })).toBeVisible()
    await user.click(screen.getByRole('button', { name: '5-way' }))
    expect(screen.getByRole('img', { name: /5-way intersection signal simulation/i })).toBeVisible()
    expect(JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}').intersectionKind).toBe('five-way')
  })

  it('switches to Chinese and persists the explicit language', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '简体中文' }))
    expect(screen.getByText('当前相位')).toBeVisible()
    expect(document.documentElement.lang).toBe('zh-CN')
    expect(localStorage.getItem(LANGUAGE_KEY)).toBe('zh-CN')
    expect(document.title).toBe('路口信号实验室')
  })

  it('supports pause, countdown modes, timing limits, and reset', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Pause simulation' }))
    expect(screen.getByText('Paused')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Always' }))
    expect(screen.getByRole('button', { name: 'Always' })).toHaveAttribute('aria-pressed', 'true')

    const allRed = screen.getByRole('spinbutton', { name: 'All-red interval' })
    await user.clear(allRed)
    await user.type(allRed, '99')
    expect(allRed).toHaveValue(5)
    await user.click(screen.getByRole('button', { name: 'Restore defaults' }))
    expect(allRed).toHaveValue(1)
  })
})
