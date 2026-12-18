import React from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";

export default function QuoteButton({
  to = "/contact?quote=1",
  onClick,
  text = "Get a Free Quote",
  className = "",
  style = {},
  type = "link", // "link", "button", "a"
  href,
  disabled = false,
}) {
  const isInteractive = !disabled;
  const interactiveMotionClass = isInteractive
    ? "transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
    : "";
  const combinedClasses = `swipe-btn magic-shimmer-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] ${
    !isInteractive ? "opacity-50 cursor-not-allowed pointer-events-none" : ""
  } ${interactiveMotionClass} ${className}`.trim();

  const content = (
    <>
      <span className="btn-text">{text}</span>
      <span className="btn-icon-bubble">
        <Icon icon="hugeicons:arrow-right-01" className="btn-arrow-icon w-4 h-4" />
      </span>
    </>
  );

  if (type === "button") {
    return (
      <button
        type="button"
        disabled={disabled}
        aria-disabled={disabled}
        onClick={isInteractive ? onClick : undefined}
        className={combinedClasses}
        style={style}
      >
        {content}
      </button>
    );
  }

  if (type === "a" || href) {
    return (
      <a
        href={isInteractive ? href || to : "#"}
        onClick={isInteractive ? onClick : (e) => e.preventDefault()}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        className={combinedClasses}
        style={style}
      >
        {content}
      </a>
    );
  }

  const isFullWidth = className.includes("w-full");

  return (
    <div
      className={`${isFullWidth ? "w-full block" : "inline-block"} ${interactiveMotionClass}`.trim()}
    >
      <Link
        to={isInteractive ? to : "#"}
        onClick={isInteractive ? onClick : (e) => e.preventDefault()}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        className={combinedClasses}
        style={style}
      >
        {content}
      </Link>
    </div>
  );
}
