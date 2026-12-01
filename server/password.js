import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const derive = promisify(scrypt)

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const hash = await derive(password, salt, 64)
  return [salt, hash.toString('hex')].join(':')
}

export async function checkPassword(password, stored) {
  // Use the same derivation cost even when the account does not exist.
  const [salt, hash] = (stored ?? '0'.repeat(32) + ':' + '0'.repeat(128)).split(':')
  const actual = await derive(password, salt, 64)
  return Boolean(stored) && timingSafeEqual(actual, Buffer.from(hash, 'hex'))
}
