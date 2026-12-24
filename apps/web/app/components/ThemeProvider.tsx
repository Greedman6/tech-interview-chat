import { createContext, useContext, useEffect, useRef, useState } from "react"

type Theme = "dark" | "light" | "system"

type ThemeProviderProps = {
    children: React.ReactNode
    defaultTheme?: Theme
    storageKey?: string
}

type ThemeProviderState = {
    theme: Theme
    setTheme: (theme: Theme) => void
}

const initialState: ThemeProviderState = {
    theme: "system",
    setTheme: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

function isTheme(value: string | null): value is Theme {
    return value === "dark" || value === "light" || value === "system"
}

function applyTheme(theme: Theme) {
    const root = window.document.documentElement
    root.classList.remove("light", "dark")

    if (theme === "system") {
        const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
            .matches
            ? "dark"
            : "light"

        root.classList.add(systemTheme)
        return
    }

    root.classList.add(theme)
}

export function ThemeProvider({
    children,
    defaultTheme = "system",
    storageKey = "vite-ui-theme",
    ...props
}: ThemeProviderProps) {
    // Initialize with defaultTheme so SSR and initial client hydration match.
    const [theme, setThemeState] = useState<Theme>(defaultTheme)
    const hasLoadedRef = useRef(false)

    useEffect(() => {
        if (!hasLoadedRef.current) {
            hasLoadedRef.current = true
            try {
                const stored = window.localStorage.getItem(storageKey)
                if (isTheme(stored) && stored !== theme) {
                    setThemeState(stored)
                    applyTheme(stored)
                    return
                }
            } catch {
                // Ignore storage errors (e.g. blocked or unavailable storage).
            }
        }

        applyTheme(theme)
    }, [theme, storageKey])

    const value: ThemeProviderState = {
        theme,
        setTheme: (nextTheme: Theme) => {
            try {
                window.localStorage.setItem(storageKey, nextTheme)
            } catch {
                // Ignore storage errors.
            }
            setThemeState(nextTheme)
        },
    }

    return (
        <ThemeProviderContext.Provider {...props} value={value}>
            {children}
        </ThemeProviderContext.Provider>
    )
}

export const useTheme = () => {
    const context = useContext(ThemeProviderContext)

    if (context === undefined)
        throw new Error("useTheme must be used within a ThemeProvider")

    return context
}
