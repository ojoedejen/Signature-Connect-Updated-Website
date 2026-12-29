import { randomBytes, scryptSync } from 'node:crypto'
import { stdin, stdout } from 'node:process'

if (!stdin.isTTY) throw Error('Run interactively in a terminal')
stdout.write('New staff password (12–256 characters, hidden): ')
stdin.setRawMode(true)
stdin.setEncoding('utf8')
let password = ''
stdin.on('data', (chunk) => {
  for (const char of chunk) {
    if (char === '\u0003') process.exit(1)
    if (char === '\r' || char === '\n') {
      stdin.setRawMode(false)
      stdin.pause()
      if (password.length < 12 || password.length > 256) throw Error('Use 12–256 characters')
      const salt = randomBytes(16).toString('hex')
      console.log('\nSTAFF_PASSWORD_HASH=' + salt + ':' + scryptSync(password, salt, 64).toString('hex'))
      return
    }
    if (char === '\b' || char === '\u007f') password = password.slice(0, -1)
    else password += char
  }
})
