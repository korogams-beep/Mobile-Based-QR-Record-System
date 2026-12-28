import { useForm } from '@inertiajs/react'
import Input from '../../Components/ui/Input'
import Button from '../../Components/ui/Button'

export default function ChangePassword() {
  const { data, setData, post, processing, errors } = useForm({
    password:              '',
    password_confirmation: '',
  })

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4">
      <form
        onSubmit={(e) => { e.preventDefault(); post('/password') }}
        className="w-full max-w-sm bg-white rounded-2xl border border-brand-200 shadow-sm p-6 flex flex-col gap-4"
      >
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-bold text-ink">Choose a new password</h1>
          <p className="text-sm text-ink-2">Your account requires a password change before you can continue.</p>
        </div>

        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          value={data.password}
          onChange={(e) => setData('password', e.target.value)}
          error={errors.password}
        />

        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={data.password_confirmation}
          onChange={(e) => setData('password_confirmation', e.target.value)}
          error={errors.password_confirmation}
        />

        <Button type="submit" size="lg" disabled={processing}>
          {processing ? 'Saving…' : 'Save Password'}
        </Button>
      </form>
    </div>
  )
}
