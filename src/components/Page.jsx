import AppHeader from './AppHeader'

export default function Page({ children }) {
  return (
    <div className="app-page">
      <AppHeader />
      <main className="app-main">{children}</main>
    </div>
  )
}
