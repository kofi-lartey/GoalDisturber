import mainPageBg from '../assets/MianPageBg2.jpg.jpg'

export default function PublicPageShell({ children, className = '' }) {
  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat p-3 sm:p-4 lg:p-6"
      style={{ backgroundImage: `url(${mainPageBg})` }}
    >
      <div className={`mx-auto flex w-full max-w-[1440px] flex-col overflow-hidden rounded-2xl bg-light-surface shadow-[0_24px_60px_-20px_rgba(36,33,69,0.25)] ${className}`}>
        {children}
      </div>
    </div>
  )
}
