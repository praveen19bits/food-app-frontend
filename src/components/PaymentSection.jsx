import { useRef, useState } from 'react'
import { usePolling } from '../hooks/usePolling'
import { describeError } from '../services/api'
import { roundService } from '../services/roundService'
import { formatMoney } from '../utils/format'

const CURRENCIES = ['INR', 'EUR', 'GBP', 'JPY', 'USD']

// crypto.randomUUID only exists on https pages and localhost.
function newKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
}

export default function PaymentSection({ roundId }) {
  const { data: payments, update } = usePolling(() => roundService.payments(roundId), null)
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState(null)
  const [paid, setPaid] = useState(null)
  // The same key for every attempt at one payment, so that a retry is not charged
  // again (UC-039). A different amount is a different payment.
  const key = useRef(null)

  function change(setter) {
    return (event) => {
      key.current = null
      setPaid(null)
      setter(event.target.value)
    }
  }

  async function pay(event) {
    event.preventDefault()
    key.current ??= newKey()
    setPaying(true)
    setError(null)
    setPaid(null)
    try {
      const payment = await roundService.pay(roundId, { amount: Number(amount), currency }, key.current)
      key.current = null
      setPaid(payment)
      setAmount('')
      update((all) => [payment, ...(all ?? []).filter((other) => other.id !== payment.id)])
    } catch (err) {
      console.error('Failed to pay', err)
      setError(
        err instanceof TypeError
          ? 'We didn’t get an answer. Try again: you won’t be charged twice.'
          : describeError(err)
      )
    } finally {
      setPaying(false)
    }
  }

  return (
    <section aria-labelledby="payment-title" className="card border-0 shadow-sm">
      <div className="card-body">
        <h2 id="payment-title" className="h5 mb-1">
          Pay for your lunch
        </h2>
        <p className="small text-muted">Simulated: no real money moves.</p>

        {paid && (
          <div className="alert alert-success py-2" role="status">
            Paid {formatMoney(paid.amount, paid.currency)}
          </div>
        )}
        {error && (
          <div className="alert alert-danger py-2" role="alert">
            {error}
          </div>
        )}

        <form className="d-flex flex-wrap gap-2" onSubmit={pay}>
          <input
            type="number"
            className="form-control payment-amount"
            aria-label="Amount"
            placeholder="Amount"
            min="0.01"
            step="0.01"
            required
            value={amount}
            onChange={change(setAmount)}
          />
          <select
            className="form-select payment-currency"
            aria-label="Currency"
            value={currency}
            onChange={change(setCurrency)}
          >
            {CURRENCIES.map((code) => (
              <option key={code}>{code}</option>
            ))}
          </select>
          <button type="submit" className="btn btn-auth-primary" disabled={paying}>
            {paying ? 'Paying…' : 'Pay'}
          </button>
        </form>

        {payments?.length > 0 && (
          <>
            <h3 className="h6 mt-3 mb-1">Your payments</h3>
            <ul className="list-unstyled small mb-0">
              {payments.map((payment) => (
                <li key={payment.id} className="d-flex justify-content-between">
                  <span>{new Date(payment.paidAt).toLocaleString()}</span>
                  <span className="fw-semibold">{formatMoney(payment.amount, payment.currency)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}
