import { lazy, Suspense, useEffect, useState } from 'react'
import SectionCard from '../components/SectionCard'
const DeleteAccountModal = lazy(() => import('../components/DeleteAccountModal'))
import ChangePassword from '../components/ChangePassword'
import { useClearProfileDetails, useProfile, useUpdateProfile } from '../hooks/useProfile'
import { ApiError } from '../lib/api'
import { formatDate } from '../lib/format'
import type { Profile, ProfileInput } from '../lib/types'

const inputClass =
  'w-full rounded-md border border-line bg-ground px-3 py-2 text-sm text-ink placeholder:text-soft'
const labelClass = 'mb-1 block text-xs font-medium text-soft'

const EMPTY: ProfileInput = {
  name: '',
  email: '',
  phone: '',
  occupation: '',
  location: '',
  birthDate: '',
  bio: '',
}

function toForm(profile: Profile): ProfileInput {
  return {
    name: profile.name,
    email: profile.email,
    phone: profile.phone ?? '',
    occupation: profile.occupation ?? '',
    location: profile.location ?? '',
    birthDate: profile.birthDate?.slice(0, 10) ?? '',
    bio: profile.bio ?? '',
  }
}

function ClearDetails({ onCleared }: { onCleared: () => void }) {
  const clear = useClearProfileDetails()
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    if (!confirming) return
    const timer = setTimeout(() => setConfirming(false), 4000)
    return () => clearTimeout(timer)
  }, [confirming])

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="max-w-md text-sm text-soft">
        Clearing removes your phone, occupation, location, date of birth, and bio. Your
        name, email, and every transaction stay where they are.
      </p>
      {confirming ? (
        <button
          type="button"
          disabled={clear.isPending}
          onClick={() => clear.mutate(undefined, { onSuccess: onCleared })}
          className="rounded-md border border-danger px-3 py-2 text-sm font-medium text-danger transition-colors hover:bg-tint disabled:opacity-50"
        >
          Clear details?
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="rounded-md border border-line px-3 py-2 text-sm text-soft transition-colors hover:text-ink"
        >
          Clear details
        </button>
      )}
    </div>
  )
}

export default function ProfilePage() {
  const { data: profile, isPending } = useProfile()
  const update = useUpdateProfile()

  const [form, setForm] = useState<ProfileInput>(EMPTY)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Follow the server copy: on load, after a save, and after clearing.
  useEffect(() => {
    if (profile) setForm(toForm(profile))
  }, [profile])

  const field = (key: keyof ProfileInput) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setSaved(false)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    update.mutate(form, {
      onSuccess: () => setSaved(true),
      onError: (err) =>
        setError(
          err instanceof ApiError ? err.message : 'Could not save your profile. Try again.',
        ),
    })
  }

  if (isPending) {
    return <div className="h-72 animate-pulse rounded-lg bg-tint" />
  }

  return (
    <div className="space-y-6">
      <SectionCard title="Who you are">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-name" className={labelClass}>
                Name
              </label>
              <input
                id="p-name"
                required
                maxLength={60}
                value={form.name}
                onChange={field('name')}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="p-email" className={labelClass}>
                Email
              </label>
              <input
                id="p-email"
                type="email"
                required
                value={form.email}
                onChange={field('email')}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="p-phone" className={labelClass}>
                Phone
              </label>
              <input
                id="p-phone"
                type="tel"
                maxLength={30}
                value={form.phone}
                onChange={field('phone')}
                className={inputClass}
                placeholder="+62 812 3456 7890"
              />
            </div>
            <div>
              <label htmlFor="p-birth" className={labelClass}>
                Date of birth
              </label>
              <input
                id="p-birth"
                type="date"
                value={form.birthDate}
                onChange={field('birthDate')}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="p-occupation" className={labelClass}>
                Occupation
              </label>
              <input
                id="p-occupation"
                maxLength={60}
                value={form.occupation}
                onChange={field('occupation')}
                className={inputClass}
                placeholder="Product designer"
              />
            </div>
            <div>
              <label htmlFor="p-location" className={labelClass}>
                Location
              </label>
              <input
                id="p-location"
                maxLength={60}
                value={form.location}
                onChange={field('location')}
                className={inputClass}
                placeholder="Bandung"
              />
            </div>
          </div>

          <div>
            <label htmlFor="p-bio" className={labelClass}>
              About you <span className="font-normal">(optional)</span>
            </label>
            <input
              id="p-bio"
              maxLength={300}
              value={form.bio}
              onChange={field('bio')}
              className={inputClass}
              placeholder="A line about how you handle money"
            />
          </div>

          <p className="text-xs text-soft">Leave a field empty to remove it.</p>

          {error && <p className="text-sm font-medium text-danger">{error}</p>}

          <div className="flex items-center justify-end gap-3">
            {saved && !update.isPending && (
              <span className="text-sm text-income">Profile saved</span>
            )}
            <button
              type="submit"
              disabled={update.isPending}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              Save changes
            </button>
          </div>
        </form>
      </SectionCard>

      <SectionCard title="Password">
        <ChangePassword />
      </SectionCard>

      <SectionCard title="Account">
        <dl className="mb-5 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-soft">Member since</dt>
            <dd className="font-mono">{profile ? formatDate(profile.createdAt) : '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-soft">Signed in as</dt>
            <dd className="truncate font-mono">{profile?.email}</dd>
          </div>
        </dl>
        <div className="border-t border-line pt-5">
          <ClearDetails onCleared={() => setSaved(false)} />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-danger/40 pt-5">
          <p className="max-w-md text-sm text-soft">
            Deleting your account erases it along with every category and transaction you
            have recorded. There is no undo.
          </p>
          <button
            type="button"
            onClick={() => setDeleting(true)}
            className="rounded-md border border-danger px-3 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger hover:text-card"
          >
            Delete account
          </button>
        </div>
      </SectionCard>

      {deleting ? (
        <Suspense fallback={null}>
          <DeleteAccountModal onClose={() => setDeleting(false)} />
        </Suspense>
      ) : null}
    </div>
  )
}
