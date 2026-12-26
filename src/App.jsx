import { useCallback, useMemo, useRef, useState } from 'react'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import QuickFinder from './components/QuickFinder.jsx'
import Packages from './components/Packages.jsx'
import WhyUs from './components/WhyUs.jsx'
import PrivateBand from './components/PrivateBand.jsx'
import Stories from './components/Stories.jsx'
import Enquiry from './components/Enquiry.jsx'
import Footer from './components/Footer.jsx'
import FloatingActions from './components/FloatingActions.jsx'
import PackageModal from './components/PackageModal.jsx'
import { packages } from './data/packages.js'

function scrollToId(id, behavior = 'smooth') {
  document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' })
}

export default function App() {
  const [modalId, setModalId] = useState(null)
  const [category, setCategory] = useState('all')
  const [finder, setFinder] = useState(null)
  const [formSeed, setFormSeed] = useState(null)
  const focusTimer = useRef(null)

  const modalPkg = useMemo(() => packages.find((p) => p.id === modalId) || null, [modalId])

  const visible = useMemo(() => {
    if (finder && finder.destinationId) {
      return packages.filter((p) => p.id === finder.destinationId)
    }
    if (category === 'all') return packages
    return packages.filter((p) => p.tags.includes(category))
  }, [category, finder])

  const openModal = useCallback((pkg) => setModalId(pkg.id), [])
  const closeModal = useCallback(() => setModalId(null), [])

  // Quick finder → filter the grid and pre-fill the enquiry form.
  function handleFinderSearch(query) {
    setCategory('all')
    setFinder(query)
    setFormSeed({ nonce: Date.now(), source: 'finder', ...query })
    window.requestAnimationFrame(() => scrollToId('packages'))
  }

  function clearFinder() {
    setFinder(null)
  }

  function selectCategory(id) {
    setCategory(id)
    if (finder) setFinder(null)
  }

  // Card "Enquire" → pre-fill the destination and scroll to the form.
  function handleEnquire(pkg) {
    window.clearTimeout(focusTimer.current)
    setFormSeed({ nonce: Date.now(), source: 'card', destinationId: pkg.id })
    window.setTimeout(() => scrollToId('enquiry'), 60)
    focusTimer.current = window.setTimeout(() => {
      document.getElementById('f-name')?.focus({ preventScroll: true })
    }, 700)
  }

  // Modal "Request this package" → close, pre-fill and jump to the form.
  function handleRequestPackage(pkg) {
    window.clearTimeout(focusTimer.current)
    setModalId(null)
    setFormSeed({ nonce: Date.now(), source: 'package', destinationId: pkg.id })
    window.setTimeout(() => scrollToId('enquiry'), 120)
    focusTimer.current = window.setTimeout(() => {
      document.getElementById('f-name')?.focus({ preventScroll: true })
    }, 800)
  }

  // Dark band "Start a private itinerary" → "Somewhere else" in the form.
  function handlePrivate() {
    window.clearTimeout(focusTimer.current)
    setFormSeed({ nonce: Date.now(), source: 'private', destinationId: 'other' })
    window.setTimeout(() => scrollToId('enquiry'), 60)
  }

  function handleQuickEnquiry() {
    scrollToId('enquiry')
    focusTimer.current = window.setTimeout(() => {
      document.getElementById('f-name')?.focus({ preventScroll: true })
    }, 650)
  }

  function handleOpenFromFooter(id) {
    setModalId(id)
  }

  return (
    <div id="app">
      <a
        href="#packages"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-[2px] focus:bg-ink focus:px-4 focus:py-3 focus:text-[13px] focus:text-paper"
      >
        Skip to packages
      </a>

      <Header />
      <main>
        <Hero />
        <QuickFinder packages={packages} onSearch={handleFinderSearch} />
        <Packages
          packages={packages}
          visible={visible}
          category={category}
          onCategory={selectCategory}
          finder={finder}
          onClearFinder={clearFinder}
          onOpen={openModal}
          onEnquire={handleEnquire}
        />
        <WhyUs />
        <PrivateBand onPrivate={handlePrivate} />
        <Stories />
        <Enquiry formSeed={formSeed} />
      </main>
      <Footer onOpenPackage={handleOpenFromFooter} />

      <FloatingActions onQuickEnquiry={handleQuickEnquiry} />

      <PackageModal pkg={modalPkg} onClose={closeModal} onRequest={handleRequestPackage} />
    </div>
  )
}
