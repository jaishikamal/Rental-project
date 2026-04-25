import { useEffect } from 'react'
import useUiStore from '@/store/uiStore'

export default function usePageTitle(title) {
  const setPageTitle = useUiStore((s) => s.setPageTitle)

  useEffect(() => {
    if (title) {
      document.title = `${title} — Rental PMS`
      setPageTitle(title)
    }
    return () => {
      document.title = 'Rental PMS'
      setPageTitle('')
    }
  }, [title, setPageTitle])
}
