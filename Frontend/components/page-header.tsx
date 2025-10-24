import type { ReactNode } from "react"
import { Breadcrumb } from "./breadcrumb"

interface PageHeaderProps {
  title: string
  description?: string
  breadcrumbItems?: Array<{ label: string; href?: string }>
  action?: ReactNode
}

export function PageHeader({ title, description, breadcrumbItems, action }: PageHeaderProps) {
  return (
    <div className="mb-6">
      {breadcrumbItems && <Breadcrumb items={breadcrumbItems} />}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
          {description && <p className="mt-1 text-gray-500">{description}</p>}
        </div>
        {action && <div className="mt-4 md:mt-0">{action}</div>}
      </div>
    </div>
  )
}
