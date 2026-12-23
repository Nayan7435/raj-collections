import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error(error)
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="px-4 py-24 text-center">
          <p className="text-xl font-semibold text-brand">Kuch gadbad ho gayi.</p>
          <p className="mt-2 text-stone-600">Page dobara kholne ki koshish karo.</p>
          <a
            href="/"
            className="mt-6 inline-block rounded-full bg-brand px-8 py-3 font-medium text-white"
          >
            Home par jao
          </a>
        </div>
      )
    }
    return this.props.children
  }
}