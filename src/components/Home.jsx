import Navbar from './Navbar'
import Hero from './Hero'
import GoalWall from './GoalWall'
import Testimonial from './Testimonial'
import Platforms from './Platforms'
import Footer from './Footer'
import PublicPageShell from './PublicPageShell'

export default function Home() {
  return (
    <PublicPageShell>
      <div className="flex flex-col items-center gap-6 px-5 pb-7 pt-5 lg:px-6">
        <Navbar route="home" />
        <Hero />
        <GoalWall />
      </div>

      <section
        aria-label="Social proof and testimonial"
        className="flex flex-col items-center gap-6 border-t border-hairline bg-light-surface px-5 py-7 text-center lg:px-6"
      >
        <Testimonial />
        <Platforms />
        <Footer />
      </section>
    </PublicPageShell>
  )
}