import Head from 'next/head'
import Link from 'next/link'
import Header from '@components/Header'
import Footer from '@components/Footer'

export default function Home() {
  return (
    <div className="container">
      <Head>
        <title>Next.js Starter!</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main>
        <Header title="Welcome to my app!" />
        <p className="description">
          Get started by editing <code>pages/index.js</code>
        </p>
        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <Link href="/bucket-manager">
            <a style={{
              padding: '1rem 2rem',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '8px',
              fontWeight: 'bold',
              display: 'inline-block',
              transition: 'transform 0.2s ease'
            }}>
              Oracle Cloud Bucket Manager
            </a>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  )
}
