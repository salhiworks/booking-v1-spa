import { useRef } from 'react'
import { Navbar } from '@/components/public/Navbar'
import { Hero } from '@/components/public/Hero'
import { Services } from '@/components/public/Services'
import { About } from '@/components/public/About'
import { Booking, BookingHandle } from '@/components/public/Booking'
import { Footer } from '@/components/public/Footer'
import { useSpaSettings } from '@/hooks/useSpaSettings'
import type { Service } from '@/types/database'

export default function Home() {
  const bookingRef = useRef<BookingHandle>(null)
  const { settings } = useSpaSettings()

  const handleBook = () => {
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSelectService = (service: Service) => {
    bookingRef.current?.selectService(service)
  }

  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar />
      <main>
        <Hero onBook={handleBook} />
        <Services onSelect={handleSelectService} />
        <About />
        <Booking ref={bookingRef} />
      </main>
      <Footer settings={settings} />
    </div>
  )
}
