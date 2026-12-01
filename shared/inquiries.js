export const services = [
  { id: 'business', name: 'Business websites', description: 'Give customers a clear place to discover your services, find your location, and get in touch.' },
  { id: 'portfolio', name: 'Portfolio websites', description: 'Showcase your best work with a personal site built around the projects and skills you want to share.' },
  { id: 'commerce', name: 'E-commerce websites', description: 'Help customers browse your products and place orders with a focused storefront.' },
  { id: 'redesign', name: 'Website redesigns', description: 'Refresh your site’s look, organize its content, and improve the experience on smaller screens.' },
  { id: 'student', name: 'Final-year project guidance', description: 'Plan, build, and understand your final-year project website with practical development guidance.' },
  { id: 'software', name: 'Custom software', description: 'Build dashboards, inventory workflows and business management tools around your requirements.' },
  { id: 'automation', name: 'Business automation', description: 'Reduce repetitive work with scheduled tasks, messaging workflows, Excel and email automation.' },
  { id: 'analytics', name: 'Data & analytics', description: 'Organize business data, compare records and create dashboards or automated reports.' },
  { id: 'integrations', name: 'API & integrations', description: 'Connect approved third-party APIs and systems, including payment or data integrations where suitable.' }
]
export const statuses = ['new', 'contacted', 'closed']

export function validateInquiry(input) {
  const values = Object.fromEntries(
    ['name', 'email', 'phone', 'service', 'budget', 'details'].map(key => [
      key, typeof input?.[key] === 'string' ? input[key].trim() : ''
    ])
  )
  const errors = {}
  if (!values.name || values.name.length > 100) errors.name = 'Enter a name up to 100 characters.'
  if (values.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Enter a valid email address.'
  if (values.phone && (!/^[+\d(). -]{7,30}$/.test(values.phone) || values.phone.replace(/\D/g, '').length < 7)) errors.phone = 'Enter a valid phone number.'
  if (!services.some(service => service.id === values.service)) errors.service = 'Choose a service.'
  if (values.budget.length > 80) errors.budget = 'Keep your budget to 80 characters or fewer.'
  if (values.details.length < 10 || values.details.length > 3000) errors.details = 'Enter 10 to 3,000 characters about your project.'
  return { values, errors }
}
