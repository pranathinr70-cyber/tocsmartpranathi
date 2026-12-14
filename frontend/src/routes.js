export const ROUTES = [
  { id: 'home', path: '/', label: 'Home' },
  { id: 'automata', path: '/solver', label: 'Solver' },
  { id: 'diagram', path: '/challenge', label: 'Challenge' },
  { id: 'quiz', path: '/quiz', label: 'Quiz' },
  { id: 'reverse', path: '/reverse-lab', label: 'Reverse Lab' },
  { id: 'progress', path: '/progress', label: 'Progress' },
]

const ID_TO_PATH = Object.fromEntries(ROUTES.map((r) => [r.id, r.path]))
const PATH_TO_ID = Object.fromEntries(ROUTES.map((r) => [r.path, r.id]))

export function getRoutePath(pageIdOrPath) {
  if (!pageIdOrPath) return '/'
  if (pageIdOrPath.startsWith('/')) return pageIdOrPath
  return ID_TO_PATH[pageIdOrPath] || '/'
}

export function getPageIdFromPath(pathname) {
  return PATH_TO_ID[pathname] || 'home'
}
