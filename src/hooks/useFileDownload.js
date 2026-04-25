import { useCallback } from 'react'

/**
 * Triggers a browser file download from a Blob object.
 *
 * Usage:
 *   const { download } = useFileDownload()
 *   download(blob, 'report.pdf')
 */
export function useFileDownload() {
  const download = useCallback((blob, filename) => {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, [])

  return { download }
}
