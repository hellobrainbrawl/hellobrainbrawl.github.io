// The home page's moving parts: the 20-second round of Color Census in the hero,
// the skill filter over the games, and the solo section's phone. No library, no
// cookies, nothing stored and nothing sent anywhere.
(() => {
  'use strict'

  // ---------------------------------------------------------- The round

  const demo = document.getElementById('demo')
  if (demo) {
    const $ = (name) => demo.querySelector(`[data-${name}]`)
    const grid = $('grid')
    const card = $('card')
    const start = $('start')
    const share = $('share')
    const answers = [...demo.querySelectorAll('.answers button')]
    const COLORS = ['#3b82f6', '#ef4444', '#22c55e', '#facc15']
    const ROUND_MS = 20000
    const WRONG_COSTS_MS = 1000

    let winner = 0
    let right = 0
    let board = 1
    let streak = 0
    let endsAt = 0
    let frame = 0
    let playing = false
    let locked = false

    // A board with one clear winner. It grows from 4 × 4 to 6 × 6, and the
    // winner's lead shrinks, so the round gets harder as you go.
    const deal = () => {
      const side = board < 4 ? 4 : board < 9 ? 5 : 6
      const cells = side * side
      const lead = board < 4 ? 3 : board < 9 ? 2 : 1
      const next = Math.floor(Math.random() * 4)
      winner = next
      const counts = [0, 0, 0, 0]
      for (let i = 0; i < cells; i++) counts[Math.floor(Math.random() * 4)]++
      // Hand squares over until the winner leads every other color by `lead`.
      for (;;) {
        const rival = [0, 1, 2, 3].filter((c) => c !== winner).sort((a, b) => counts[b] - counts[a])[0]
        if (counts[winner] - counts[rival] >= lead) break
        counts[rival]--
        counts[winner]++
      }
      const squares = counts.flatMap((n, c) => Array(n).fill(c))
      for (let i = squares.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[squares[i], squares[j]] = [squares[j], squares[i]]
      }
      grid.style.setProperty('--side', side)
      grid.replaceChildren(
        ...squares.map((c) => {
          const cell = document.createElement('i')
          cell.style.background = COLORS[c]
          return cell
        }),
      )
    }

    const show = () => {
      $('right').textContent = right
      $('board').textContent = board
      $('streak').textContent = streak
    }

    const tick = () => {
      const left = Math.max(0, endsAt - performance.now())
      $('bar').style.transform = `scaleX(${left / ROUND_MS})`
      $('time').textContent = `${Math.ceil(left / 1000)}s`
      if (left <= 0) finish()
      else frame = requestAnimationFrame(tick)
    }

    const finish = () => {
      playing = false
      cancelAnimationFrame(frame)
      answers.forEach((b) => (b.disabled = true))
      const answered = board - 1
      $('card-title').textContent = right === 1 ? '1 right' : `${right} right`
      $('card-text').textContent =
        right === 0
          ? 'Everyone starts somewhere. One more try?'
          : right === answered
            ? `Not one mistake in ${answered} ${answered === 1 ? 'board' : 'boards'}. Now see if a friend can beat it.`
            : `Out of ${answered} boards. Now see if a friend can beat it.`
      start.textContent = 'Play again'
      share.hidden = right === 0
      share.textContent = 'Send it to a friend'
      card.hidden = false
      start.focus({ preventScroll: true })
    }

    const begin = () => {
      if (playing) return
      playing = true
      locked = true
      right = 0
      streak = 0
      board = 1
      show()
      $('bar').style.transform = 'scaleX(1)'
      $('time').textContent = '20s'
      card.hidden = true
      grid.replaceChildren()
      demo.dataset.ready = 'Ready?'
      setTimeout(() => (demo.dataset.ready = 'Go!'), 700)
      setTimeout(() => {
        delete demo.dataset.ready
        deal()
        answers.forEach((b) => (b.disabled = false))
        locked = false
        endsAt = performance.now() + ROUND_MS
        frame = requestAnimationFrame(tick)
      }, 1250)
    }

    const answer = (button) => {
      if (!playing || locked) return
      const ok = Number(button.dataset.color) === winner
      if (ok) {
        right++
        streak++
      } else {
        streak = 0
        endsAt -= WRONG_COSTS_MS
      }
      board++
      grid.dataset.mark = ok ? 'yes' : 'no'
      button.dataset.mark = ok ? 'yes' : 'no'
      locked = true
      setTimeout(
        () => {
          delete grid.dataset.mark
          delete button.dataset.mark
          if (!playing) return
          show()
          deal()
          locked = false
        },
        ok ? 90 : 260,
      )
    }

    // pointerdown, not click: a finger that slides a little still counts.
    answers.forEach((b) => {
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault()
        answer(b)
      })
      // A click with no pointer behind it: the keyboard or a screen reader.
      b.addEventListener('click', (e) => {
        if (e.detail === 0) answer(b)
      })
    })

    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    start.addEventListener('click', begin)
    document.querySelectorAll('[data-play]').forEach((a) =>
      a.addEventListener('click', (e) => {
        e.preventDefault()
        // From far down the page, only go there: the clock shouldn't start
        // before the board is on the screen.
        const near = Math.abs(demo.getBoundingClientRect().top) < innerHeight
        demo.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' })
        if (near) begin()
        else start.focus({ preventScroll: true })
      }),
    )

    share.addEventListener('click', async () => {
      const message = `I got ${right} right in 20 seconds on Brain Brawl. Can you beat that?`
      const url = 'https://brainbrawl.app/'
      try {
        if (navigator.share) {
          await navigator.share({ text: message, url })
          return
        }
        await navigator.clipboard.writeText(`${message} ${url}`)
        share.textContent = 'Copied. Paste it in the chat.'
      } catch (e) {
        // Closing the share sheet isn't a problem to report.
        if (e.name !== 'AbortError') share.textContent = 'Couldn’t copy. Take a screenshot!'
      }
    })

    // The board behind the first card.
    board = 5
    deal()
    board = 1
  }

  // ---------------------------------------------------------- Games by skill

  const chips = [...document.querySelectorAll('.chips button')]
  const tiles = [...document.querySelectorAll('.game-list li')]
  chips.forEach((chip) =>
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)))
      const skill = chip.dataset.skill
      tiles.forEach((t) => t.toggleAttribute('data-dim', !!skill && !t.dataset.skills.split(' ').includes(skill)))
    }),
  )

  // ---------------------------------------------------------- Solo phone

  const tabs = [...document.querySelectorAll('.tabs [role="tab"]')]
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab
      t.setAttribute('aria-selected', String(on))
      t.tabIndex = on ? 0 : -1
      document.getElementById(t.getAttribute('aria-controls')).toggleAttribute('data-off', !on)
    })
    if (focus) tab.focus()
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab))
    tab.addEventListener('keydown', (e) => {
      const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]
      if (to === undefined) return
      e.preventDefault()
      select(tabs[(to + tabs.length) % tabs.length], true)
    })
  })
})()
