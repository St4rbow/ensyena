/* Refresh docs/screenshots from the running dev server.

     npm run dev                        # both servers up, signed in once
     PLAYWRIGHT=<path to playwright> node scripts/screenshots.mjs [name-regex]

   Playwright is not a dependency of this repo — point PLAYWRIGHT at an
   installed copy (`npx playwright` leaves one in its cache under ~/.npm/_npx).
   STATE is a Playwright storageState holding a signed-in session cookie; export
   one from a logged-in browser and keep it out of git.

   Headless system Chrome on purpose. Captures taken through a windowed browser
   on a fractional-scale display come out at 80% of the layout — the window
   scale multiplies the emulated one and the right edge of every page is lost.
   Headless has no window scale, so CSS pixels and device pixels line up. */
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright')

const HERE = new URL('..', import.meta.url).pathname
const OUT = HERE + 'docs/screenshots'
const APP = 'http://localhost:5173'
const STATE = process.env.STATE ?? HERE + '.playwright-mcp/state.json'
const DSF = 1.25
const DESKTOP = { width: 1524, height: 1000 }
const MOBILE = { width: 390, height: 844 }

const browser = await chromium.launch({
  headless: true,
  executablePath: '/usr/bin/google-chrome',
  args: ['--force-color-profile=srgb', '--font-render-hinting=none'],
})

// One name (or a regex) as argv[2] refreshes just that shot.
const only = process.argv[2] ? new RegExp(process.argv[2]) : null
const log = []

const settle = async (p, ms = 1800) => {
  await p.waitForLoadState('networkidle').catch(() => {})
  await p.evaluate(() => document.fonts.ready).catch(() => {})
  await p.waitForTimeout(ms)
}

async function shot(name, { viewport = DESKTOP, signedIn = true, fullPage = true, act }) {
  if (only && !only.test(name)) return
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: DSF,
    storageState: signedIn ? STATE : undefined,
    colorScheme: 'light',
  })
  const p = await ctx.newPage()
  try {
    await act(p)
    const buf = await p.screenshot({ path: `${OUT}/${name}.png`, fullPage, scale: 'device' })
    log.push(`${name} ${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`)
  } catch (e) {
    log.push(`${name} FAILED ${e.message.split('\n')[0]}`)
  }
  await ctx.close()
}

// --- signed out ---------------------------------------------------------
await shot('boot-splash', {
  signedIn: false,
  fullPage: false,
  act: async (p) => {
    await p.goto(APP + '/', { waitUntil: 'commit' })
    // The rule draws from 0.45s to 1.55s; catch it nearly complete, before
    // the splash lifts at MIN_SPLASH_MS 1.6s.
    await p.waitForTimeout(1350)
  },
})

await shot('login', {
  signedIn: false,
  act: async (p) => {
    await p.goto(APP + '/login')
    await settle(p)
  },
})

await shot('forgot-password', {
  signedIn: false,
  act: async (p) => {
    await p.goto(APP + '/forgot-password')
    await settle(p)
  },
})

await shot('login-mobile', {
  signedIn: false,
  viewport: MOBILE,
  fullPage: false,
  act: async (p) => {
    await p.goto(APP + '/login')
    await settle(p)
  },
})

// --- signed in ----------------------------------------------------------
await shot('dashboard-light', {
  act: async (p) => {
    await p.goto(APP + '/')
    await settle(p, 2400)
  },
})

await shot('dashboard-dark', {
  act: async (p) => {
    await p.goto(APP + '/')
    await settle(p, 2400)
    await p.getByRole('button', { name: 'Switch to dark mode' }).click()
    await p.waitForTimeout(700)
  },
})

await shot('reports', {
  act: async (p) => {
    await p.goto(APP + '/reports')
    await settle(p, 2600)
  },
})

await shot('profile', {
  act: async (p) => {
    await p.goto(APP + '/profile')
    await settle(p)
  },
})

await shot('transactions-toolbar', {
  act: async (p) => {
    await p.goto(APP + '/transactions')
    await settle(p)
  },
})

await shot('transactions-modal', {
  fullPage: false,
  act: async (p) => {
    await p.goto(APP + '/transactions?new=1')
    await settle(p)
  },
})

await shot('import-dialog', {
  fullPage: false,
  act: async (p) => {
    await p.goto(APP + '/transactions')
    await settle(p)
    await p.getByRole('button', { name: 'Import', exact: true }).click()
    await p.waitForTimeout(700)
  },
})

await shot('delete-account', {
  fullPage: false,
  act: async (p) => {
    await p.goto(APP + '/profile')
    await settle(p)
    await p.getByRole('button', { name: 'Delete account', exact: true }).click()
    await p.waitForTimeout(700)
  },
})

await shot('dashboard-usd', {
  fullPage: false,
  act: async (p) => {
    await p.goto(APP + '/')
    await settle(p, 2400)
    await p.getByRole('button', { name: 'USD', exact: true }).click()
    await p.waitForTimeout(900)
  },
})

await shot('sidebar-scrolled', {
  viewport: { width: 1400, height: 700 },
  fullPage: false,
  act: async (p) => {
    await p.goto(APP + '/transactions')
    await settle(p)
    await p.evaluate(() => window.scrollTo(0, 420))
    await p.waitForTimeout(600)
  },
})

/* A tall viewport rather than fullPage: the bottom nav is position:fixed, and
   a full-page capture strands it in the middle of the image. */
await shot('dashboard-mobile', {
  viewport: { width: MOBILE.width, height: 1500 },
  fullPage: false,
  act: async (p) => {
    await p.goto(APP + '/')
    await settle(p, 2400)
  },
})

await browser.close()
console.log(log.join('\n'))
