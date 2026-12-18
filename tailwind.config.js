const c = (n) => `rgb(var(--c-${n}) / <alpha-value>)`;
export default {
  content: ['./index.html','./src/**/*.{ts,tsx}'],
  theme: { extend: {
    fontFamily: { head: ['Saira Extra Condensed','sans-serif'], body: ['Inter','sans-serif'], mono: ['JetBrains Mono','monospace'] },
    colors: { navy: c('bg'), slate1: c('card'), slate2: c('sec'), line: c('line'), cyan1: c('accent'), emerald1: c('ok'), amber1: c('warn'), crimson: c('err'), ink: c('ink'), muted: c('muted'), badge: c('badge'), badgetxt: c('badgetxt'), badgeline: c('badgeline') }
  } },
  plugins: []
}
