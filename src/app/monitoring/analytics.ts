import { ENV } from '@/shared/config'

// Plausible (privacy friendly, no cookies). Off until VITE_ANALYTICS_DOMAIN is set; the script origin is then allowed in CSP.
export const initAnalytics = () => {
  if (!ENV.analyticsDomain) {
    return
  }

  const script = document.createElement('script')

  script.defer = true
  script.dataset.domain = ENV.analyticsDomain
  script.src = ENV.analyticsSrc
  document.head.append(script)
}
