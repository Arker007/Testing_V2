import { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react'
import { api, API_ENDPOINTS } from '../api'

// eslint-disable-next-line react-refresh/only-export-components
export const SiteContext = createContext({})
// eslint-disable-next-line react-refresh/only-export-components
export const SiteUIContext = createContext({})

// eslint-disable-next-line react-refresh/only-export-components
export function useSite() {
    return useContext(SiteContext)
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSiteUI() {
    const ui = useContext(SiteUIContext)
    const site = useContext(SiteContext)
    return ui?.setMobileMenuOpen !== undefined ? ui : site
}

export function SiteProvider({ children }) {
    const [company, setCompany] = useState(() => {
        try {
            const cached = typeof window !== 'undefined' ? sessionStorage.getItem('ve_site_company') : null
            return cached ? JSON.parse(cached) : {}
        } catch {
            return {}
        }
    })
    const [cms, setCms] = useState(() => {
        try {
            const cached = typeof window !== 'undefined' ? sessionStorage.getItem('ve_site_cms') : null
            return cached ? JSON.parse(cached) : {}
        } catch {
            return {}
        }
    })
    const [ready, setReady] = useState(() => {
        try {
            return typeof window !== 'undefined' && !!(sessionStorage.getItem('ve_site_company') && sessionStorage.getItem('ve_site_cms'))
        } catch {
            return false
        }
    })
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    useEffect(() => {
        const pf = typeof window !== 'undefined' ? window.__prefetch : null
        const pfCompany = pf?.company
        const pfContent = pf?.content
        if (pf?.company) delete pf.company
        if (pf?.content) delete pf.content

        const companyPromise = pfCompany
            ? Promise.resolve(pfCompany)
                .then((res) => (res && typeof res === 'object' ? res : api.get(API_ENDPOINTS.COMPANY)))
                .catch(() => api.get(API_ENDPOINTS.COMPANY).catch(() => ({})))
            : api.get(API_ENDPOINTS.COMPANY).catch(() => ({}))

        const contentPromise = pfContent
            ? Promise.resolve(pfContent)
                .then((res) => (res && typeof res === 'object' ? res : api.get(API_ENDPOINTS.CONTENT)))
                .catch(() => api.get(API_ENDPOINTS.CONTENT).catch(() => ({})))
            : api.get(API_ENDPOINTS.CONTENT).catch(() => ({}))

        Promise.all([companyPromise, contentPromise]).then(([co, cm]) => {
            const resolvedCompany = co || {}
            setCompany(resolvedCompany)
            const flat = {}
            Object.entries(cm || {}).forEach(([k, v]) => {
                flat[k] = typeof v === 'object' && v !== null ? (v.value ?? v) : v
            })
            setCms(flat)
            try {
                if (typeof window !== 'undefined') {
                    sessionStorage.setItem('ve_site_company', JSON.stringify(resolvedCompany))
                    sessionStorage.setItem('ve_site_cms', JSON.stringify(flat))
                }
            } catch {
                // Ignore storage quota or disabled storage in sandboxed environments
            }
        }).finally(() => setReady(true))
    }, [])

    // Helper: get CMS value with fallback
    const c = useCallback((key, fallback = '') => cms[key] || fallback, [cms])
    // Helper: get company value with fallback
    const co = useCallback((key, fallback = '') => company[key] || fallback, [company])
    // Trigger inquiry modal cleanly via custom event
    const openInquiryModal = useCallback((detail = {}) => {
        if (typeof window === 'undefined') return
        const product = detail?.product
            || (detail?.productName ? { name: detail.productName, category: detail.category, source: detail.source } : undefined)
        window.dispatchEvent(new CustomEvent('open-inquiry-modal', { detail: { ...detail, product } }))
    }, [])

    const uiValue = useMemo(() => ({
        mobileMenuOpen,
        setMobileMenuOpen,
        openInquiryModal,
    }), [mobileMenuOpen, openInquiryModal])

    const value = useMemo(() => ({
        company,
        cms,
        c,
        co,
        ready,
        openInquiryModal,
    }), [company, cms, c, co, ready, openInquiryModal])

    return (
        <SiteUIContext.Provider value={uiValue}>
            <SiteContext.Provider value={value}>
                {children}
            </SiteContext.Provider>
        </SiteUIContext.Provider>
    )
}

