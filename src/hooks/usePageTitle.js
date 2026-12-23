import { useEffect } from 'react'
import { STORE } from '../data/store'

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title
      ? `${title} | ${STORE.name}`
      : `${STORE.name} | Online Kapde Shopping`
  }, [title])
}