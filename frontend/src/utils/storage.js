const KEY = 'scope_projects'

export function getProjects() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

export function saveProject(project) {
  const all = getProjects()
  const index = all.findIndex((p) => p.id === project.id)
  if (index >= 0) {
    all[index] = project
  } else {
    all.unshift(project)
  }
  localStorage.setItem(KEY, JSON.stringify(all))
}

export function deleteProject(id) {
  const all = getProjects().filter((p) => p.id !== id)
  localStorage.setItem(KEY, JSON.stringify(all))
}

export function getProject(id) {
  return getProjects().find((p) => p.id === id)
}