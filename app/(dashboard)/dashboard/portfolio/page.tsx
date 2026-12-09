import { PortfolioAdminPage } from '@/components/ui/dashboard/portfolio/portfolio-admin-page'
import { getPortfolioPage, getPortfolioServiceOptions } from '@/features/portfolio/queries'
import { parsePortfolioPage } from '@/features/portfolio/utils'

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const params = await searchParams
  const [data, services] = await Promise.all([
    getPortfolioPage(parsePortfolioPage(params.page), false),
    getPortfolioServiceOptions(),
  ])
  return <PortfolioAdminPage {...data} services={services} />
}
