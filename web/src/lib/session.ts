const KEY = 'biztrip.token'
let memory: string | null = null

export const session = {
  get(): string | null {
    try {
      return localStorage.getItem(KEY)
    } catch {
      return memory
    }
  },
  set(token: string) {
    memory = token
    try {
      localStorage.setItem(KEY, token)
    } catch {}
  },
  clear() {
    memory = null
    try {
      localStorage.removeItem(KEY)
    } catch {}
  },
}
