import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    asChild?: boolean
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
    size?: "default" | "sm" | "lg" | "icon"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "button"

        // Map variants to CSS classes defined in index.css
        let variantClass = "action-btn" // Base class
        if (variant === "default") variantClass += " btn-primary"
        if (variant === "destructive") variantClass += " btn-danger"
        if (variant === "secondary") variantClass += " btn-secondary"
        // Add more mappings if usage requires them, currently mostly covered by App.tsx customization

        return (
            <Comp
                className={cn(variantClass, className)}
                ref={ref}
                {...props}
            />
        )
    }
)
Button.displayName = "Button"

export { Button }
