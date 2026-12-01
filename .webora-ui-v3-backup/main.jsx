import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useSearchParams } from 'react-router-dom'
import { services, validateInquiry } from '../../shared/inquiries.js'
import { Admin } from './Admin.jsx'
import { api } from './api.js'
import './style.css'
import brandLogo from './assets/webora-logo.webp'

const email = 'weborastudio27@gmail.com'
const instagram = 'https://www.instagram.com/webora.studio75/'
const links = [['/', 'Home'], ['/about', 'About'], ['/services', 'Services'], ['/projects', 'Projects'], ['/contact', 'Contact']]

function Layout({ children }) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setOpen(false)
    document.body.classList.toggle('webora-public', pathname !== '/admin')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', pathname === '/admin' ? '#f7f5ef' : '#0a0b14')
    window.scrollTo(0, 0)
    const title = links.find(([path]) => path === pathname)?.[1]
    document.title = pathname === '/' ? 'Webora Studio — Your idea, our technology' : (title || (pathname === '/admin' ? 'Admin' : 'Page not found')) + ' | Webora Studio'
  }, [pathname])

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="site-header"><div className="wrap header-inner">
      <Link to="/" className="wordmark brand-logo" aria-label="Webora Studio home"><img src={brandLogo} alt="Webora Studio" width="1100" height="550" /></Link>
      <button className="menu-toggle" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="site-nav" aria-label="Main navigation" className={open ? 'open' : ''}>
        {links.map(([path, label]) => <NavLink key={path} to={path} end={path === '/'} onClick={() => setOpen(false)}>{label}</NavLink>)}
      </nav>
      <Link to="/contact" className="button header-cta">Get a Quote <span aria-hidden="true">↗</span></Link>
    </div></header>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer><div className="wrap footer-inner">
      <div><Link to="/" className="wordmark brand-logo" aria-label="Webora Studio home"><img src={brandLogo} alt="Webora Studio" width="1100" height="550" /></Link><p>Your idea, our technology</p></div>
      {pathname !== '/admin' && <div className="agency-footer-links"><small>EXPLORE</small><Link to="/about">About</Link><Link to="/services">Services</Link><Link to="/projects">Projects</Link><Link to="/contact">Contact</Link></div>}<div className="agency-footer-contact"><a href={'mailto:' + email}>{email}</a><a href={instagram}>Instagram ↗</a><Link to="/admin">Admin</Link></div>
    </div></footer>
  </>
}

function Intro({ title, children }) {
  return <section className="wrap intro"><h1>{title}</h1><p>{children}</p></section>
}

function ContactLink({ service, children }) {
  return <Link className="text-link" to={'/contact?service=' + service}> {children} <span aria-hidden="true">↗</span></Link>
}

const trustPoints = [
  ['01','Clear scope','Know what pages, features and deliverables are included before the build.'],
  ['02','Review together','See the design and share feedback before launch.'],
  ['03','Built for real users','Mobile-friendly layouts, readable content and clear contact options.']
]
const processSteps = [
  ['Discover','Tell us your business goals, audience and requirements.'],
  ['Design','Review a visual direction and agree on the project scope.'],
  ['Develop','Build the agreed pages and features, with feedback along the way.'],
  ['Launch','Review the finished site and discuss hosting, handover and future updates.']
]
const faqs = [
  ['How much does a website cost?', 'Pricing depends on the pages, features and integrations you need. Share your requirements so we can discuss a suitable quote before starting.'],
  ['Will my website work on mobile?', 'Responsive layouts are part of our approach. We review the experience on different screen sizes before launch.'],
  ['Can I review the website before launch?', 'Yes. We discuss the design direction and incorporate agreed feedback before the final handover.'],
  ['Do you offer hosting or future updates?', 'Tell us what you need. Hosting, domain setup, maintenance and ongoing changes can be discussed as part of your project scope.']
]
function AgencyHeading({ label, title, children }) {
  return <div className="agency-heading"><p className="eyebrow">{label}</p><h2>{title}</h2>{children && <p>{children}</p>}</div>
}
function AgencyProof() {
  return <section className="wrap agency-proof" aria-label="Our approach">{trustPoints.map(([n,title,description]) => <div key={n}><span className="proof-index" aria-hidden="true">{n}</span><div><h3>{title}</h3><p>{description}</p></div></div>)}</section>
}
function AgencyProcess() {
  return <section className="wrap agency-section"><AgencyHeading label="THE PROCESS" title="From first conversation to launch.">A straightforward process, with clarity at every stage.</AgencyHeading><div className="agency-process">{processSteps.map(([title,description],i) => <article key={title}><span className="process-number">0{i+1}</span><h3>{title}</h3><p>{description}</p></article>)}</div></section>
}
function AgencyFAQ() {
  return <section className="wrap agency-section agency-faq"><AgencyHeading label="GOOD TO KNOW" title="Questions before we start?">Here are a few things clients often want to know before building a website.</AgencyHeading><div className="faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></section>
}
function AgencyCTA() {
  return <section className="wrap agency-cta"><div><p className="eyebrow">LET'S BUILD SOMETHING</p><h2>Your next chapter starts online.</h2><p>Tell us what you have in mind. Let's discuss the right website for your goals.</p></div><Link className="button" to="/contact">Discuss your project <span aria-hidden="true">↗</span></Link></section>
}
function AgencyFeatured() {
  return <section className="wrap agency-section"><div className="agency-section-top"><AgencyHeading label="SELECTED WORK" title="Ideas made real.">See a website project and explore our design concepts.</AgencyHeading><Link className="text-link" to="/projects">Explore projects ↗</Link></div><article className="featured-work"><div className="work-preview" aria-hidden="true"><div className="work-browser"><div className="work-bar"><i/><i/><i/><span>gayatrigold.com</span></div><div className="work-screen"><div className="work-kicker">GAYATRI GOLD</div><strong>Gold &amp; Silver<br/>Rate Display</strong><div className="work-rate"><span>24 CT</span><span>22 CT</span><span>999 SILVER</span></div><small>PROJECT CONCEPT PREVIEW</small></div></div></div><div className="work-description"><p className="eyebrow">JEWELLERY · WEB APPLICATION</p><h3>Gayatri Gold</h3><p>A jewellery website project featuring a gold and silver rate display. A practical example of bringing business information online.</p><a className="button secondary" href="https://gayatrigold.com" target="_blank" rel="noopener noreferrer">Visit website ↗</a></div></article></section>
}
function Home() {
  return <>
    <section className="wrap hero agency-hero">
      <div className="hero-copy"><p className="agency-pill"><span/> INDEPENDENT WEB DEVELOPMENT STUDIO</p><h1>Make your business <em>impossible to ignore.</em></h1><p>We build modern websites and web applications that help businesses show their work, earn customer confidence and turn visits into inquiries.</p><div className="actions"><Link className="button" to="/contact">Start a project <span aria-hidden="true">↗</span></Link><Link className="button secondary" to="/projects">Explore our work <span aria-hidden="true">→</span></Link></div><p className="hero-note">Business websites · Portfolios · Student projects</p></div>
      <div className="agency-visual" aria-hidden="true"><div className="visual-grid"/><div className="visual-glow"/><div className="visual-browser"><div className="visual-toolbar"><i/><i/><i/><span>webora / studio</span><b>✳</b></div><div className="visual-main"><img src={brandLogo} alt="" width="1100" height="550"/><div className="visual-line"/><div className="visual-line short"/><div className="visual-mini"><span>DESIGN</span><span>BUILD</span><span>LAUNCH</span></div></div></div><div className="floating-chip chip-top"><span>✦</span> Built for your brand</div><div className="floating-chip chip-bottom"><span>↗</span> Designed for every screen</div><div className="visual-caption">WEBORA STUDIO / DIGITAL EXPERIENCES</div></div>
    </section>
    <AgencyProof/>
    <section className="wrap agency-section"><div className="agency-section-top"><AgencyHeading label="WHAT WE DO" title="The right website for your next step.">From a first online presence to a custom project, start with what your audience actually needs.</AgencyHeading><Link className="text-link" to="/services">All services ↗</Link></div><div className="grid home-grid agency-services">{[services[0],services[1],services[4]].filter(Boolean).map((service,i)=><article className="card" key={service.id}><span className="service-symbol" aria-hidden="true">{['◫','◇','⌘'][i]}</span><h3>{service.name}</h3><p>{service.description}</p><ContactLink service={service.id}>Discuss this service</ContactLink></article>)}</div></section>
    <AgencyFeatured/><AgencyProcess/><AgencyFAQ/><AgencyCTA/>
  </>
}
function About() {
  return <><Intro title="Good websites start with good conversations.">Webora Studio helps businesses, creators and students bring their ideas online with thoughtful design and practical development.</Intro><AgencyProof/><section className="wrap agency-section split"><div><AgencyHeading label="WHO WE WORK WITH" title="Your goals shape the build."/><p>We help small businesses make it easier for customers to find them, individuals present their work, and students build final-year websites they can explain and demonstrate.</p><Link className="button" to="/contact">Tell us about your project ↗</Link></div><div className="card agency-about-card"><p className="eyebrow">OUR APPROACH</p><h2>Simple, useful, intentional.</h2><p>We start with your requirements instead of adding features you don't need. We discuss scope, review the design, and focus on a website that serves your audience.</p></div></section><AgencyProcess/><AgencyCTA/></>
}
function Services() {
  return <><Intro title="Web solutions built around your goals.">Choose the service that fits your project, or tell us what you need so we can discuss the right approach.</Intro><section className="wrap agency-section grid service-grid agency-services" aria-label="Available services">{services.map((service,i)=><article className="card" key={service.id}><span className="service-symbol" aria-hidden="true">{['◫','◇','⌘','✳','↗'][i%5]}</span><h2>{service.name}</h2><p>{service.description}</p><ContactLink service={service.id}>Inquire about this service</ContactLink></article>)}</section><AgencyProcess/><AgencyFAQ/><AgencyCTA/></>
}

const projects = [
  { name: 'Local café website', category: 'Business', description: 'A café concept with a menu, opening hours, and a location page.', graphic: 'Café' },
  { name: 'Designer portfolio', category: 'Portfolio', description: 'A personal portfolio concept with a project gallery and case studies.', graphic: 'Studio' },
  { name: 'Campus event portal', category: 'Student', description: 'A final-year project concept for discovering and registering for college events.', graphic: 'Campus' }
]
function Projects() {
  const [category, setCategory] = useState('All')
  return <>
    <Intro title="Work that brings ideas online.">Explore a real website project and clearly labeled demo concepts for business, portfolio, and student websites.</Intro>
    <AgencyFeatured/>
    <section className="wrap section" aria-label="Project gallery">
      <div className="filters" role="group" aria-label="Filter projects">
        {['All', ...new Set(projects.map(project => project.category))].map(label => <button key={label} aria-pressed={category === label} onClick={() => setCategory(label)}>{label}</button>)}
      </div>
      <div className="grid home-grid">
        {projects.filter(project => category === 'All' || project.category === category).map(project => <article className="project" key={project.name}>
          <div className="project-art" aria-hidden="true">{project.graphic}<span>.</span></div>
          <div className="card"><p className="eyebrow">Demo · {project.category}</p><h2>{project.name}</h2><p>{project.description}</p></div>
        </article>)}
      </div>
    </section>
  </>
}

const fields = [
  ['name', 'Name', 'text', 'name', 100], ['email', 'Email', 'email', 'email', 254],
  ['phone', 'Phone (optional)', 'tel', 'tel', 30], ['service', 'Service', 'select'],
  ['budget', 'Budget (optional)', 'text', 'off', 80], ['details', 'Project details', 'textarea', 'off', 3000]
]

function Contact() {
  const [params] = useSearchParams()
  const service = services.find(item => item.id === params.get('service'))?.id ?? ''
  return <ContactForm key={service} service={service} />
}

function ContactForm({ service }) {
  const [values, setValues] = useState({ name: '', email: '', phone: '', service, budget: '', details: '' })
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState({})
  const [pending, setPending] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const validated = validateInquiry(values)
    setErrors(validated.errors)
    if (Object.keys(validated.errors).length) {
      setFeedback({ error: 'Check the highlighted fields.' })
      document.getElementById(Object.keys(validated.errors)[0])?.focus()
      return
    }
    setPending(true)
    setFeedback({})
    try {
      const result = await api('/inquiries', 'POST', validated.values)
      setFeedback({ success: result.message })
      setValues({ name: '', email: '', phone: '', service, budget: '', details: '' })
    } catch (error) {
      setErrors(error.fields ?? {})
      setFeedback({ error: error.message })
    } finally {
      setPending(false)
    }
  }

  return <>
    <Intro title="Tell us what you want to build.">Share your idea and requirements. We’ll discuss the scope and get back to you by email.</Intro>
    <section className="wrap section split contact">
      <div className="agency-contact-info"><p className="eyebrow">START A CONVERSATION</p><h2>Get in touch</h2><p>Not sure where to begin? Tell us your business, what you want the website to do, and any ideas you already have.</p><div className="contact-method"><small>EMAIL</small><a href={'mailto:' + email}>{email}</a></div><div className="contact-method"><small>INSTAGRAM</small><a href={instagram}>Follow Webora Studio ↗</a></div><div className="contact-next"><h3>What happens next?</h3><p>We review your inquiry, clarify your requirements and discuss a suitable project scope and quote.</p></div></div>
      <form className="card form-grid" aria-label="Project inquiry" onSubmit={submit} noValidate>
        {fields.map(([id, label, type, autoComplete, maxLength]) => {
          const props = { id, name: id, value: values[id], required: !['phone', 'budget'].includes(id), onChange: event => {
            setValues({ ...values, [id]: event.target.value })
            if (errors[id]) setErrors(previous => { const next = { ...previous }; delete next[id]; return next })
          }, 'aria-invalid': Boolean(errors[id]), 'aria-describedby': errors[id] ? id + '-error' : undefined }
          return <div className={type === 'textarea' ? 'wide' : ''} key={id}>
            <label htmlFor={id}>{label}</label>
            {type === 'select' ? <select {...props}><option value="">Choose a service</option>{services.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
              : type === 'textarea' ? <textarea {...props} rows="5" maxLength={maxLength} />
                : <input {...props} type={type} autoComplete={autoComplete} maxLength={maxLength} />}
            {errors[id] && <p className="error" id={id + '-error'}>{errors[id]}</p>}
          </div>
        })}
        <div className="wide"><button className="button" disabled={pending} type="submit">{pending ? 'Sending…' : 'Send inquiry ↗'}</button></div>
        {feedback.error && <p className="error wide" role="alert">{feedback.error}</p>}
        <div className="wide success" role="status">{feedback.success}</div>
      </form>
    </section>
  </>
}

function App() {
  return <Layout><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/about" element={<About />} />
    <Route path="/services" element={<Services />} />
    <Route path="/projects" element={<Projects />} />
    <Route path="/contact" element={<Contact />} />
    <Route path="/admin" element={<Admin />} />
    <Route path="*" element={<Intro title="Page not found"><Link to="/">Return home</Link></Intro>} />
  </Routes></Layout>
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>)
