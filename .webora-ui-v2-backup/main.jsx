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
      <div><a href={'mailto:' + email}>{email}</a><a href={instagram}>Instagram ↗</a><Link to="/admin">Admin</Link></div>
    </div></footer>
  </>
}

function Intro({ title, children }) {
  return <section className="wrap intro"><h1>{title}</h1><p>{children}</p></section>
}

function ContactLink({ service, children }) {
  return <Link className="text-link" to={'/contact?service=' + service}> {children} <span aria-hidden="true">↗</span></Link>
}

function Home() {
  return <>
    <section className="wrap hero">
      <div className="hero-copy">
        <p className="eyebrow"><span /> WEB DEVELOPMENT STUDIO</p>
        <h1>Good ideas<br />deserve <em>good</em><br />websites<span>.</span></h1>
        <p>Webora Studio builds websites for small businesses, independent creators, and students bringing their final-year projects to life.</p>
        <div className="actions"><Link className="button" to="/contact">Get a Quote ↗</Link><Link className="button secondary" to="/projects">View Projects <span aria-hidden="true">→</span></Link></div>
      </div>
      <div className="hero-art" aria-hidden="true"><div className="art-grid" /><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="brand-window"><div className="art-bar"><i /><i /><i /><b>WEBORA / STUDIO</b></div><div className="brand-screen"><img src={brandLogo} alt="" width="1100" height="550" /><p>DESIGN · DEVELOP · LAUNCH</p><div className="brand-screen-lines"><i /><i /></div></div></div><div className="art-caption">YOUR IDEA, OUR TECHNOLOGY</div></div>
    </section>
    <section className="wrap section">
      <div className="section-heading"><h2>What we build</h2><Link className="text-link" to="/services">Explore services ↗</Link></div>
      <div className="grid home-grid">{[services[0], services[1], services[4]].map(service => <article className="card" key={service.id}><h3>{service.name}</h3><p>{service.description}</p><ContactLink service={service.id}>Get a quote</ContactLink></article>)}</div>
    </section>
    <section className="wrap brand-cta"><div><p className="eyebrow">YOUR NEXT DIGITAL STEP</p><h2>Ready to bring your idea online?</h2><p>Tell us what you need. We’ll help turn it into a website.</p></div><Link className="button" to="/contact">Start your project ↗</Link></section>
  </>
}

function About() {
  return <>
    <Intro title="About Webora Studio">We build websites for people who want to put their work, their business, or their ideas online.</Intro>
    <section className="wrap section split">
      <div><h2>Who we work with</h2><p>We help small businesses make it easier for customers to find them, individuals put together portfolios, and students build final-year websites they can confidently explain and demonstrate.</p><Link className="button" to="/contact">Tell us about your project ↗</Link></div>
      <div><h2>From idea to launch</h2><ol className="steps">
        <li><strong>Define the project</strong><p>We discuss your goals, audience, content, and the features your site needs.</p></li>
        <li><strong>Design and build</strong><p>We agree on the layout, build the pages, and incorporate your feedback.</p></li>
        <li><strong>Review and launch</strong><p>We check the experience across screen sizes and walk you through the finished site.</p></li>
      </ol></div>
    </section>
  </>
}

function Services() {
  return <>
    <Intro title="Website services">Choose a service to start an inquiry, or get in touch to discuss a project that spans several.</Intro>
    <section className="wrap section grid service-grid" aria-label="Available services">
      {services.map(service => <article className="card" key={service.id}><h2>{service.name}</h2><p>{service.description}</p><ContactLink service={service.id}>Inquire about this service</ContactLink></article>)}
    </section>
  </>
}

const projects = [
  { name: 'Local café website', category: 'Business', description: 'A café concept with a menu, opening hours, and a location page.', graphic: 'Café' },
  { name: 'Designer portfolio', category: 'Portfolio', description: 'A personal portfolio concept with a project gallery and case studies.', graphic: 'Studio' },
  { name: 'Campus event portal', category: 'Student', description: 'A final-year project concept for discovering and registering for college events.', graphic: 'Campus' }
]
function Projects() {
  const [category, setCategory] = useState('All')
  return <>
    <Intro title="Projects">Explore demo concepts for business, portfolio, and final-year project websites.</Intro>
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
    <Intro title="Tell us about your project">Share what you have in mind and we’ll get back to you by email.</Intro>
    <section className="wrap section split contact">
      <div><h2>Get in touch</h2><p><a href={'mailto:' + email}>{email}</a></p><p><a href={instagram}>Follow Webora Studio on Instagram ↗</a></p></div>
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
