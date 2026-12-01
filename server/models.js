import mongoose from 'mongoose'
import { services, statuses } from '../shared/inquiries.js'

const inquirySchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 100 },
  email: { type: String, required: true, maxlength: 254 },
  phone: { type: String, maxlength: 30 },
  service: { type: String, required: true, enum: services.map(service => service.id) },
  budget: { type: String, maxlength: 80 },
  details: { type: String, required: true, minlength: 10, maxlength: 3000 },
  status: { type: String, enum: statuses, default: 'new' }
}, { timestamps: true })

export const Inquiry = mongoose.model('Inquiry', inquirySchema)
export const Admin = mongoose.model('Admin', new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true, unique: true },
  passwordHash: { type: String, required: true }
}))
