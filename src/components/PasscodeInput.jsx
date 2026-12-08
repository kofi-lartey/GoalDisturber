import { useRef } from 'react'

export default function PasscodeInput({
  value = '',
  onChange,
  length = 6,
  autoComplete = 'one-time-code',
  ariaLabel = 'Passcode',
}) {
  const refs = useRef([])
  const digits = Array.from({ length }, (_, index) => value[index] ?? '')

  function commit(next) {
    onChange(next.replace(/\D/g, '').slice(0, length))
  }

  function distribute(start, raw) {
    const arr = digits.slice()
    let index = start
    for (const char of raw) {
      if (index >= length) break
      arr[index] = char
      index += 1
    }
    commit(arr.join(''))
    refs.current[Math.min(index, length - 1)]?.focus()
  }

  function handleChange(index, event) {
    const raw = event.target.value.replace(/\D/g, '')
    if (!raw) {
      const arr = digits.slice()
      arr[index] = ''
      commit(arr.join(''))
      return
    }
    if (raw.length > 1) {
      distribute(index, raw)
      return
    }
    const arr = digits.slice()
    arr[index] = raw
    commit(arr.join(''))
    if (index < length - 1) refs.current[index + 1]?.focus()
  }

  function handleKeyDown(index, event) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowLeft' && index > 0) {
      refs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowRight' && index < length - 1) {
      refs.current[index + 1]?.focus()
    }
  }

  function handlePaste(event) {
    event.preventDefault()
    const raw = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (raw) distribute(0, raw)
  }

  return (
    <div className="flex justify-between gap-2" onPaste={handlePaste}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            refs.current[index] = element
          }}
          value={digit}
          onChange={(event) => handleChange(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onFocus={(event) => event.target.select()}
          inputMode="numeric"
          autoComplete={index === 0 ? autoComplete : 'off'}
          maxLength={1}
          aria-label={`${ariaLabel} digit ${index + 1}`}
          className="w-full rounded-md border border-hairline bg-light-surface py-2.5 text-center font-mono text-2xl text-charcoal shadow-sm outline-none transition-colors duration-[120ms] focus:border-electric-indigo"
        />
      ))}
    </div>
  )
}