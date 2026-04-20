import CryptoJS from 'crypto-js'

const FIXED_SALT = 'DataVault_2024'
const DEFAULT_ITERATIONS = 10000

export function generateSalt(): string {
  const salt = CryptoJS.lib.WordArray.random(128 / 8)
  console.log('[Crypto] generateSalt raw:', salt)
  const result = salt.toString()
  console.log('[Crypto] generateSalt result:', result, 'length:', result.length)
  return result
}

export function generateVerifyHash(password: string, salt: string): string {
  console.log('[Crypto] generateVerifyHash called')
  const hash = CryptoJS.SHA256(password + FIXED_SALT + salt).toString()
  console.log('[Crypto] generateVerifyHash result length:', hash.length)
  return hash
}

export function deriveKey(
  password: string,
  salt: string,
  iterations: number = DEFAULT_ITERATIONS
): CryptoJS.lib.WordArray {
  console.log('[Crypto] deriveKey called with:', {
    passwordLength: password?.length,
    saltLength: salt?.length,
    saltValue: salt,
    iterations
  })

  const key = CryptoJS.PBKDF2(password, salt, {
    keySize: 256 / 32,
    iterations: iterations
  })

  console.log('[Crypto] deriveKey result:', {
    wordsLength: key.words?.length,
    sigBytes: key.sigBytes
  })

  if (!key.words || key.words.length === 0) {
    console.error('[Crypto] deriveKey: Invalid key - words is empty!')
    throw new Error('Failed to derive key: words is empty')
  }

  return key
}

export function encrypt(data: string, key: CryptoJS.lib.WordArray): string {
  console.log('[Crypto] encrypt called - using passphrase-based encryption')
  console.log('[Crypto] encrypt data:', {
    dataLength: data?.length,
    dataPreview: data?.substring(0, 20)
  })
  
  // 将 WordArray 转换为十六进制字符串作为密码
  const passphrase = key.toString(CryptoJS.enc.Hex)
  console.log('[Crypto] passphrase length:', passphrase.length)
  console.log('[Crypto] passphrase preview:', passphrase.substring(0, 20) + '...')
  
  try {
    const encrypted = CryptoJS.AES.encrypt(data, passphrase)
    const result = encrypted.toString()
    console.log('[Crypto] encrypt result length:', result.length)
    return result
  } catch (e) {
    console.error('[Crypto] encrypt error:', e)
    throw e
  }
}

export function decrypt(ciphertext: string, key: CryptoJS.lib.WordArray): string {
  console.log('[Crypto] decrypt called - using passphrase-based decryption')
  console.log('[Crypto] decrypt ciphertext length:', ciphertext?.length)
  
  const passphrase = key.toString(CryptoJS.enc.Hex)
  console.log('[Crypto] passphrase length:', passphrase.length)
  
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, passphrase)
    const result = bytes.toString(CryptoJS.enc.Utf8)
    console.log('[Crypto] decrypt result length:', result?.length)
    return result
  } catch (e) {
    console.error('[Crypto] decrypt error:', e)
    throw e
  }
}

export function verifyPassword(
  password: string,
  salt: string,
  verifyHash: string
): boolean {
  console.log('[Crypto] verifyPassword called')
  const hash = generateVerifyHash(password, salt)
  const result = hash === verifyHash
  console.log('[Crypto] verifyPassword result:', result)
  return result
}
