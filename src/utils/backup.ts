export async function exportData(data: string, filename: string): Promise<void> {
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export async function importData(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const text = await file.text()
        resolve(text)
      } else {
        resolve(null)
      }
    }
    input.click()
  })
}

export async function getStorageUsage(): Promise<{ used: number; limit: number }> {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    const estimate = await navigator.storage.estimate()
    return {
      used: estimate.usage || 0,
      limit: estimate.quota || 500 * 1024 * 1024
    }
  }
  return { used: 0, limit: 500 * 1024 * 1024 }
}
