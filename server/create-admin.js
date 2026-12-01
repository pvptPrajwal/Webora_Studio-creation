import mongoose from 'mongoose'
import { Admin } from './models.js'
import { hashPassword } from './password.js'

const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
const email = ADMIN_EMAIL?.trim().toLowerCase()
if (!MONGODB_URI || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email ?? '') || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12 || ADMIN_PASSWORD.length > 128) {
  console.error('Set MONGODB_URI, a valid ADMIN_EMAIL, and ADMIN_PASSWORD (12–128 characters).')
  process.exit(1)
}

try {
  await mongoose.connect(MONGODB_URI)
  await Admin.init()
  await Admin.create({ email, passwordHash: await hashPassword(ADMIN_PASSWORD) })
  console.log('Admin created. Remove ADMIN_PASSWORD from the environment before starting the app.')
} catch (error) {
  console.error(error.code === 11000 ? 'An admin with this email already exists.' : 'Could not create the admin. Check the database connection.')
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
