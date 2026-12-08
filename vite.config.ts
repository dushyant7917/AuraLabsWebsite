import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Each app under this site has its own PostHog project key: POSTHOG_API_KEY_<APP>. Whatever is exposed
  // below ends up readable in the browser, and only a project key (phc_) is public by design, so refuse
  // to build with any other, such as a secret personal key (phx_).
  const posthogKeys = loadEnv(mode, process.cwd(), 'POSTHOG_API_KEY_')
  for (const [name, value] of Object.entries(posthogKeys)) {
    if (value && !value.startsWith('phc_')) {
      throw new Error(`${name} must be a PostHog project API key (phc_...)`)
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    envPrefix: ['VITE_', 'POSTHOG_API_KEY_'],
  }
})
