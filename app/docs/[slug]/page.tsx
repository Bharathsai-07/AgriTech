import fs from 'fs/promises'
import path from 'path'
import Link from 'next/link'
import { notFound } from 'next/navigation'

const DOC_FILES: Record<string, string> = {
  'get-clerk-keys': 'GET_CLERK_KEYS.md',
  'clerk-setup-summary': 'CLERK_SETUP_SUMMARY.md',
  'clerk-migration': 'CLERK_MIGRATION.md',
  'quick-start': 'QUICK_START.md',
}

type Props = {
  params: Promise<{ slug: string }>
}

export default async function DocsPage({ params }: Props) {
  const { slug } = await params
  const docFile = DOC_FILES[slug]

  if (!docFile) {
    notFound()
  }

  const docPath = path.join(process.cwd(), docFile)

  let content = ''
  try {
    content = await fs.readFile(docPath, 'utf8')
  } catch {
    notFound()
  }

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">{docFile}</h1>
          <Link
            href="/setup-required"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Back to setup page
          </Link>
        </div>

        <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <pre className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-800 font-mono">
            {content}
          </pre>
        </article>
      </div>
    </main>
  )
}
